import {
  Injectable,
  InternalServerErrorException,
  Logger,
  UnauthorizedException,
} from '@nestjs/common';
import { DatabaseService } from '../../database/database.service';
import { Cron } from '@nestjs/schedule';
import type { CookieOptions, Request, Response } from 'express';
import {
  CryptoUtils,
  DateUtils,
  DefaultDuration,
  StringUtils,
} from '@kanopa/types';
import { DeviceService } from '../device/device.service';
import { MailService } from '../mail/mail.service';
import { USER_INCLUDES } from '../../constants/auth/user.constants';
import { DEVICE_INCLUDES } from '../../constants/auth/device.constants';
import { AUTH_COOKIE_NAME } from '../../constants/auth/session';

@Injectable()
export class SessionService {
  private readonly logger = new Logger(SessionService.name);

  constructor(
    private readonly db: DatabaseService,
    private readonly deviceService: DeviceService,
    private readonly mailService: MailService,
  ) {}

  private sessionCookieOptions(): CookieOptions {
    const isDevelopment = process.env.ENVIRONMENT === 'development';

    let domain = '.kanopa.app';
    switch (process.env.ENVIRONMENT) {
      case 'development':
        domain = 'localhost';
        break;
      case 'staging':
        domain = '.staging.kanopa.app';
        break;
    }

    return {
      path: '/',
      domain,
      // *.localhost subdomains aren't same-site to each other (localhost
      // isn't on the public suffix list), so Lax blocks cross-subdomain
      // requests in dev. None works here because Chrome/Firefox treat
      // localhost as a secure context even over http.
      sameSite: isDevelopment ? 'none' : 'lax',
      secure: true,
    };
  }

  setSessionCookie(token: string, res: Response) {
    res.cookie(AUTH_COOKIE_NAME, token, {
      ...this.sessionCookieOptions(),
      httpOnly: true,
    });
  }
  clearSessionCookie(res: Response) {
    // clearCookie must be called with the same path/domain/sameSite/secure
    // attributes used in setSessionCookie, otherwise the browser treats it
    // as a different cookie and never actually removes the session one.
    res.clearCookie(AUTH_COOKIE_NAME, this.sessionCookieOptions());
  }

  async register(
    userId: string,
    req: Request,
    res: Response,
    keep: boolean = false,
  ) {
    const ip = req.ip;
    const agent = req.headers['user-agent'];

    try {
      const token = StringUtils.random({
        length: 32,
        numbers: true,
        lowerCase: true,
        upperCase: true,
      });
      const tokenHash = await CryptoUtils.hash(token);

      const { device, isNew } = await this.deviceService.resolve(userId, req);

      const createdAt = new Date();
      const expiresAt = DateUtils.expires(
        createdAt,
        keep ? DefaultDuration.Week : DefaultDuration.Day,
      );

      const session = await this.db.session.create({
        data: {
          tokenHash,
          userId,
          ip,
          agent,
          deviceId: device.id,
          createdAt,
          expiresAt,
        },
        include: {
          relUser: {
            include: {
              ...USER_INCLUDES,
            },
          },
        },
      });

      if (isNew) {
        const deviceInfo = await this.deviceService.describe(
          req,
          session.relUser?.linkedPreferences?.timezone,
        );

        this.deviceService.setFingerprint(device, res);

        await this.mailService.send({
          to: session.relUser.email,
          template: 'new-device-detected',
          context: {
            firstName: session.relUser.firstName,
            ...deviceInfo,
          },
        });
      }

      const publicToken = `${userId}.${session.id}.${token}`;
      this.setSessionCookie(publicToken, res);
    } catch (e) {
      this.logger.error(e);
      throw new InternalServerErrorException(
        'Unable to register session. (internal error)',
      );
    }
  }

  async validate(input: string) {
    const split = input.split('.');
    if (split.length < 3)
      throw new UnauthorizedException(
        'Should be authenticated. (invalid session)',
      );
    const [userId, sessionId, token] = split;

    try {
      const dbSession = await this.db.session.findUnique({
        where: {
          id: sessionId,
          userId: userId,
          revokedAt: null,
          expiresAt: {
            gt: new Date(),
          },
        },
        include: {
          relUser: {
            include: {
              ...USER_INCLUDES,
            },
          },
          relDevice: {
            include: {
              ...DEVICE_INCLUDES,
            },
          },
        },
      });
      if (!dbSession) return null;
      if (!(await CryptoUtils.compare(token, dbSession.tokenHash))) return null;

      const { relUser, relDevice, ...session } = dbSession;
      return { user: relUser, device: relDevice, session };
    } catch {
      return null;
    }
  }

  async revoke(userId: string, sessionId: string, res: Response) {
    const now = new Date();

    if (
      !(await this.db.session.findUnique({
        where: {
          id: sessionId,
          userId,
          expiresAt: {
            gt: now,
          },
          revokedAt: null,
        },
      }))
    )
      throw new UnauthorizedException(
        'Should be authenticated. (invalid session)',
      );

    try {
      await this.db.session.update({
        where: {
          id: sessionId,
          userId,
          expiresAt: {
            gt: now,
          },
          revokedAt: null,
        },
        data: {
          revokedAt: now,
        },
      });
      this.clearSessionCookie(res);
    } catch (e) {
      this.logger.error(e);
      throw new InternalServerErrorException(
        'Unable to revoke session. (internal error)',
      );
    }
  }

  async revokeForUser(userId: string, res: Response) {
    try {
      await this.db.session.updateMany({
        where: {
          userId,
        },
        data: {
          revokedAt: new Date(),
        },
      });
      this.clearSessionCookie(res);
    } catch (e) {
      this.logger.error(e);
    }
  }

  async revokeForUserExcept(userId: string, sessionId: string) {
    try {
      await this.db.session.updateMany({
        where: {
          userId,
          id: {
            not: sessionId,
          },
        },
        data: {
          revokedAt: new Date(),
        },
      });
    } catch (e) {
      this.logger.error(e);
      throw new InternalServerErrorException(
        'Unable to revoke sessions. (internal error)',
      );
    }
  }

  @Cron('0 0 * * *')
  async prune() {
    const result = await this.db.session.deleteMany({
      where: {
        OR: [
          {
            expiresAt: {
              lte: new Date(),
            },
          },
          {
            revokedAt: {
              not: null,
            },
          },
        ],
      },
    });
    if (result.count > 0)
      this.logger.log(`${result.count} expired or revoked session(s) deleted.`);
  }
}
