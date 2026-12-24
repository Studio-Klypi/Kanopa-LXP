import {
  BadRequestException,
  ConflictException,
  ForbiddenException,
  GoneException,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { DatabaseService } from '../common/database/database.service';
import { SessionService } from '../common/services/session/session.service';
import { CreateUserDto } from './dto/create-user.dto';
import { MailService } from '../common/services/mail/mail.service';
import {
  AssetPurpose,
  Prisma,
  Session,
  User,
  VerificationPurpose,
} from '@prisma/client';
import { VerificationTokenService } from '../common/services/verification-token/verification-token.service';
import {
  ApiResponse,
  DateUtils,
  DefaultDuration,
  StringUtils,
} from '@kanopa/types';
import { USER_INCLUDES } from '../common/constants/auth/user.constants';
import { Cron } from '@nestjs/schedule';
import { VerifyUserDto } from './dto/verify-user.dto';
import argon2 from 'argon2';
import { UserEntity } from '../common/entities/auth/user.entity';
import { DeviceService } from '../common/services/device/device.service';
import { LoginDto } from './dto/login.dto';
import { LogoutDto } from './dto/logout.dto';
import { RequestResetTokenDto } from './dto/request-reset-token.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { ConfigService } from '@nestjs/config';
import { UpdateAccountDto } from './dto/update-account.dto';
import { UpdateAvatarDto } from './dto/update-avatar.dto';
import { UpdateThemeDto } from './dto/update-theme.dto';
import { UpdateLangDto } from './dto/update-lang.dto';
import { UpdateTimezoneDto } from './dto/update-timezone.dto';
import { UpdateNotificationsDto } from './dto/update-notifications.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { DeviceEntity } from '../common/entities/auth/device.entity';

@Injectable()
export class AuthService {
  private readonly logger = new Logger(AuthService.name);

  constructor(
    private readonly db: DatabaseService,
    private readonly sessionService: SessionService,
    private readonly deviceService: DeviceService,
    private readonly mailService: MailService,
    private readonly tokenService: VerificationTokenService,
    private readonly config: ConfigService,
  ) {}

  private async emailExists(email: string): Promise<boolean> {
    return !!(await this.db.user.findFirst({
      where: {
        email,
        deletedAt: null,
      },
    }));
  }
  private async userExists(id: string): Promise<boolean> {
    return !!(await this.db.user.findUnique({
      where: { id, deletedAt: null },
    }));
  }
  private async generateVerificationUrl(user: User, ip?: string) {
    const token = await this.tokenService.generate(
      user.id,
      VerificationPurpose.signup,
      ip,
    );
    this.logger.debug(`Verification token generated: ${token}`);
    return StringUtils.replace(
      this.config.get<string>('VERIFY_ACCOUNT_URL_TEMPLATE')!,
      {
        token,
      },
    );
  }
  private async generateResetPasswordUrl(user: User, ip?: string) {
    const token = await this.tokenService.generate(
      user.id,
      VerificationPurpose.passwordReset,
      ip,
    );
    this.logger.debug(`Reset password token generated: ${token}`);
    return StringUtils.replace(
      this.config.get<string>('RESET_PASSWORD_URL_TEMPLATE')!,
      {
        token,
      },
    );
  }
  private async createUser(dto: CreateUserDto, req: Request) {
    const { lang, timezone, invitationCode, ...data } = dto;

    if (invitationCode)
      this.logger.debug(`Invitation code detected: ${invitationCode}`);

    try {
      const user = await this.db.user.create({
        data: {
          ...data,
          linkedPreferences: {
            create: {
              lang,
              timezone,
            },
          },
        },
        include: {
          ...USER_INCLUDES,
        },
      });

      const verificationUrl = await this.generateVerificationUrl(user, req.ip);
      const device = await this.deviceService.describe(
        req,
        user.linkedPreferences?.timezone,
      );

      await this.mailService.send({
        to: user.email,
        template: 'account-created',
        context: {
          firstName: user.firstName,
          expiresInMinutes: DefaultDuration.Hour / 60,
          verificationUrl,
          ...device,
        },
      });
    } catch (e) {
      if (
        e instanceof Prisma.PrismaClientKnownRequestError &&
        e.code === 'P2002'
      )
        throw new BadRequestException(
          'Unable to create user. (invalid credentials)',
        );
      this.logger.error(e);
      throw new InternalServerErrorException(
        'Unable to create user. (internal error)',
      );
    }
  }
  private async notifyUser(
    user: Prisma.UserGetPayload<{ include: typeof USER_INCLUDES }>,
    dto: CreateUserDto,
    req: Request,
  ) {
    if (!user.emailVerifiedAt) {
      await this.tokenService.clear(user.id, VerificationPurpose.signup);
      const verificationUrl = await this.generateVerificationUrl(user, req.ip);
      const device = await this.deviceService.describe(
        req,
        user.linkedPreferences?.timezone,
      );

      const updated = await this.db.user.update({
        where: {
          id: user.id,
        },
        data: {
          firstName: dto.firstName,
          lastName: dto.lastName,
        },
      });

      if (dto.invitationCode)
        this.logger.debug(`Invitation code detected: ${dto.invitationCode}`);

      return this.mailService.send({
        to: updated.email,
        template: 'signup-attempt-unverified',
        context: {
          firstName: updated.firstName,
          expiresInMinutes: DefaultDuration.Hour / 60,
          verificationUrl,
          ...device,
        },
      });
    }

    return this.mailService.send({
      to: user.email,
      template: 'account-already-exists',
      context: {
        firstName: user.firstName,
        loginUrl: StringUtils.replace(
          this.config.get<string>('LOGIN_URL_TEMPLATE')!,
          { email: user.email },
        ),
      },
    });
  }

  async signup(dto: CreateUserDto, req: Request) {
    if (!(await this.emailExists(dto.email)))
      return await this.createUser(dto, req);

    const user = await this.db.user.findFirst({
      where: {
        email: dto.email,
        deletedAt: null,
      },
      include: {
        ...USER_INCLUDES,
      },
    });
    if (!user) return await this.createUser(dto, req);
    return await this.notifyUser(user, dto, req);
  }

  async verify(dto: VerifyUserDto, req: Request, res: Response) {
    const token = await this.tokenService.validate(
      dto.token,
      VerificationPurpose.signup,
    );
    await this.tokenService.consume(token.id, token.userId, token.purpose);

    try {
      const user = await this.db.user.update({
        where: {
          id: token.userId,
          emailVerifiedAt: null,
        },
        data: {
          ...(dto.firstName && { firstName: dto.firstName }),
          ...(dto.lastName && { lastName: dto.lastName }),
          emailVerifiedAt: new Date(),
          linkedPassword: {
            create: {
              passwordHash: await argon2.hash(dto.password),
            },
          },
        },
        include: {
          ...USER_INCLUDES,
        },
      });

      await this.deviceService.resolve(user.id, req);
      const deviceInfo = await this.deviceService.describe(
        req,
        user.linkedPreferences?.timezone,
      );
      await this.sessionService.register(user.id, req, res);

      await this.mailService.send({
        to: user.email,
        template: 'email-verified',
        context: {
          firstName: user.firstName,
          ...deviceInfo,
        },
      });

      return new ApiResponse(new UserEntity(user));
    } catch (e) {
      this.logger.error(e);
      throw new InternalServerErrorException(
        'Unable to verify account. (internal error)',
      );
    }
  }

  async login(dto: LoginDto, req: Request, res: Response) {
    if (!(await this.emailExists(dto.email)))
      throw new BadRequestException('Invalid credentials.');

    try {
      const user = await this.db.user.findFirst({
        where: {
          email: dto.email,
          deletedAt: null,
          emailVerifiedAt: {
            not: null,
          },
        },
        include: {
          ...USER_INCLUDES,
          linkedPassword: true,
        },
      });
      if (!user || !user.linkedPassword)
        throw new BadRequestException('Invalid credentials.');
      if (
        !(await argon2.verify(user.linkedPassword.passwordHash, dto.password))
      )
        throw new BadRequestException('Invalid credentials.');

      await this.sessionService.register(user.id, req, res);

      return new ApiResponse(new UserEntity(user));
    } catch (e) {
      if (e instanceof BadRequestException) throw e;

      this.logger.error(e);
      throw new InternalServerErrorException(
        'Unable to login. (internal error)',
      );
    }
  }

  async logout(session: Session, dto: LogoutDto, res: Response) {
    try {
      if (dto.all) await this.sessionService.revokeForUser(session.userId, res);
      else await this.sessionService.revoke(session.userId, session.id, res);
    } catch (e) {
      this.logger.error(e);
      throw new InternalServerErrorException(
        'Unable to logout. (internal error)',
      );
    }
  }

  async requestResetToken(dto: RequestResetTokenDto, req: Request) {
    const user = await this.db.user.findFirst({
      where: {
        email: dto.email,
        deletedAt: null,
      },
      include: {
        ...USER_INCLUDES,
      },
    });
    if (!user) return;

    try {
      await this.tokenService.clear(user.id, VerificationPurpose.passwordReset);

      const resetUrl = await this.generateResetPasswordUrl(user, req.ip);
      const deviceInfo = await this.deviceService.describe(
        req,
        user.linkedPreferences?.timezone,
      );

      await this.mailService.send({
        to: user.email,
        template: 'password-reset',
        context: {
          firstName: user.firstName,
          expiresInMinutes: DefaultDuration.Hour / 60,
          resetUrl,
          ...deviceInfo,
        },
      });
    } catch (e) {
      this.logger.error(e);
      throw new InternalServerErrorException(
        'Unable to generate a token. (internal error)',
      );
    }
  }

  async resetPassword(dto: ResetPasswordDto, req: Request, res: Response) {
    const token = await this.tokenService.validate(
      dto.token,
      VerificationPurpose.passwordReset,
    );

    try {
      const user = await this.db.user.update({
        where: {
          id: token.userId,
        },
        data: {
          linkedPassword: {
            update: {
              passwordHash: await argon2.hash(dto.password),
            },
          },
        },
        include: {
          ...USER_INCLUDES,
        },
      });
      await this.tokenService.consume(token.id, token.userId, token.purpose);

      if (dto.logout) await this.sessionService.revokeForUser(user.id, res);

      const deviceInfo = await this.deviceService.describe(
        req,
        user.linkedPreferences?.timezone,
      );

      await this.mailService.send({
        to: user.email,
        template: 'password-changed',
        context: {
          firstName: user.firstName,
          loginUrl: StringUtils.replace(
            this.config.get<string>('LOGIN_URL_TEMPLATE')!,
            {
              email: user.email,
            },
          ),
          ...deviceInfo,
        },
      });
    } catch (e) {
      this.logger.error(e);
      throw new InternalServerErrorException(
        'Unable to reset password. (internal error)',
      );
    }
  }

  async inspectToken(input: string, purpose?: VerificationPurpose) {
    if (!purpose) throw new BadRequestException('Purpose should be provided.');

    try {
      const { record } = await this.tokenService.validate(input, purpose);
      if (purpose && record.purpose !== purpose)
        return {
          valid: false,
          reason: 'invalid',
        };

      return {
        valid: true,
        purpose: record.purpose,
        email: record.newEmail || record.relUser.email,
        ...(record.purpose === VerificationPurpose.signup && {
          firstName: record.relUser.firstName,
          lastName: record.relUser.lastName,
        }),
      };
    } catch (e) {
      if (e instanceof BadRequestException || e instanceof NotFoundException)
        return {
          valid: false,
          reason: 'invalid',
        };
      if (e instanceof GoneException)
        return {
          valid: false,
          reason: 'expired',
        };
      if (e instanceof ConflictException)
        return {
          valid: false,
          reason: 'used',
        };

      this.logger.error(e);
      throw new InternalServerErrorException(
        'Unable to inspect. (internal error)',
      );
    }
  }

  async saveAccountDetails(userId: string, dto: UpdateAccountDto) {
    if (!(await this.userExists(userId)))
      throw new NotFoundException('User not found.');

    try {
      const { preferences, ...data } = dto;

      const user = await this.db.user.update({
        where: {
          id: userId,
          deletedAt: null,
        },
        data: {
          ...data,
          linkedPreferences: {
            update: {
              data: {
                ...preferences,
              },
            },
          },
        },
        include: {
          ...USER_INCLUDES,
        },
      });

      return new ApiResponse(new UserEntity(user));
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError) {
        if (e.code === 'P2025') throw new NotFoundException('User not found.');
        if (e.code === 'P2002')
          throw new ConflictException('Email already exists.');
      }

      this.logger.error(e);
      throw new InternalServerErrorException(
        'Unable to save account details. (internal error)',
      );
    }
  }

  async updateAvatar(userId: string, dto: UpdateAvatarDto) {
    if (!(await this.userExists(userId)))
      throw new NotFoundException('User not found.');

    if (dto.avatarAssetId) {
      const asset = await this.db.asset.findFirst({
        where: {
          id: dto.avatarAssetId,
          uploadedById: userId,
          purpose: AssetPurpose.userAvatar,
          deletedAt: null,
        },
      });
      if (!asset) throw new ForbiddenException('Invalid avatar asset.');
    }

    try {
      const user = await this.db.user.update({
        where: {
          id: userId,
          deletedAt: null,
        },
        data: {
          avatarAssetId: dto.avatarAssetId ?? null,
        },
        include: {
          ...USER_INCLUDES,
        },
      });

      return new ApiResponse(new UserEntity(user));
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError) {
        if (e.code === 'P2025') throw new NotFoundException('User not found.');
      }

      this.logger.error(e);
      throw new InternalServerErrorException(
        'Unable to update avatar. (internal error)',
      );
    }
  }

  async updateTheme(userId: string, dto: UpdateThemeDto) {
    if (!(await this.userExists(userId)))
      throw new NotFoundException('User not found.');

    try {
      const user = await this.db.user.update({
        where: {
          id: userId,
          deletedAt: null,
        },
        data: {
          linkedPreferences: {
            update: {
              theme: dto.theme,
            },
          },
        },
        include: {
          ...USER_INCLUDES,
        },
      });

      return new ApiResponse(new UserEntity(user));
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError) {
        if (e.code === 'P2025') throw new NotFoundException('User not found.');
      }

      this.logger.error(e);
      throw new InternalServerErrorException(
        'Unable to update theme. (internal error)',
      );
    }
  }

  async updateLanguage(userId: string, dto: UpdateLangDto) {
    if (!(await this.userExists(userId)))
      throw new NotFoundException('User not found.');

    try {
      const user = await this.db.user.update({
        where: {
          id: userId,
          deletedAt: null,
        },
        data: {
          linkedPreferences: {
            update: {
              lang: dto.lang,
            },
          },
        },
        include: {
          ...USER_INCLUDES,
        },
      });

      return new ApiResponse(new UserEntity(user));
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError) {
        if (e.code === 'P2025') throw new NotFoundException('User not found.');
      }

      this.logger.error(e);
      throw new InternalServerErrorException(
        'Unable to update theme. (internal error)',
      );
    }
  }

  async updateNotifications(userId: string, dto: UpdateNotificationsDto) {
    if (!(await this.userExists(userId)))
      throw new NotFoundException('User not found.');

    try {
      const user = await this.db.user.update({
        where: {
          id: userId,
          deletedAt: null,
        },
        data: {
          linkedPreferences: {
            update: {
              ...dto,
            },
          },
        },
        include: {
          ...USER_INCLUDES,
        },
      });

      return new ApiResponse(new UserEntity(user));
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError) {
        if (e.code === 'P2025') throw new NotFoundException('User not found.');
      }

      this.logger.error(e);
      throw new InternalServerErrorException(
        'Unable to save notifications. (internal error)',
      );
    }
  }

  async updateTimezone(userId: string, dto: UpdateTimezoneDto) {
    if (!(await this.userExists(userId)))
      throw new NotFoundException('User not found.');

    try {
      const user = await this.db.user.update({
        where: {
          id: userId,
          deletedAt: null,
        },
        data: {
          linkedPreferences: {
            update: {
              ...dto,
            },
          },
        },
        include: {
          ...USER_INCLUDES,
        },
      });

      return new ApiResponse(new UserEntity(user));
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError) {
        if (e.code === 'P2025') throw new NotFoundException('User not found.');
      }

      this.logger.error(e);
      throw new InternalServerErrorException(
        'Unable to save timezone. (internal error)',
      );
    }
  }

  async changePassword(
    userId: string,
    sessionId: string,
    dto: ChangePasswordDto,
  ) {
    if (!(await this.userExists(userId)))
      throw new NotFoundException('User not found.');

    if (dto.current === dto.new)
      throw new BadRequestException(
        "Password couldn't be the same as the current one.",
      );

    try {
      const userPassword = await this.db.userPassword.findUniqueOrThrow({
        where: {
          userId,
        },
      });
      if (!(await argon2.verify(userPassword.passwordHash, dto.current)))
        throw new ForbiddenException('Current password is incorrect.');

      const user = await this.db.user.update({
        where: {
          id: userId,
          deletedAt: null,
        },
        data: {
          linkedPassword: {
            update: {
              passwordHash: await argon2.hash(dto.new),
            },
          },
        },
        include: {
          ...USER_INCLUDES,
        },
      });

      if (dto.logout)
        await this.sessionService.revokeForUserExcept(userId, sessionId);
      await this.mailService.send({
        to: user.email,
        template: 'password-changed',
        context: {
          firstName: user.firstName,
        },
      });

      return new ApiResponse(new UserEntity(user));
    } catch (e) {
      if (e instanceof InternalServerErrorException) throw e;
      if (e instanceof Prisma.PrismaClientKnownRequestError) {
        if (e.code === 'P2025')
          throw new NotFoundException('User has no password authentication.');
      }

      this.logger.error(e);
      throw new InternalServerErrorException(
        'Unable to change password. (internal error)',
      );
    }
  }

  async recoverUserDevices(userId: string, deviceId: string) {
    const devices = await this.deviceService.listForUser(userId);
    return new ApiResponse(
      devices.map((device) => new DeviceEntity(device, deviceId)),
    );
  }

  async disconnectDevice(userId: string, deviceId: string) {
    await this.deviceService.disconnect(userId, deviceId);
  }

  async disconnectAllDevices(userId: string, deviceId: string) {
    await this.deviceService.disconnectForUserExcept(userId, deviceId);
  }

  async forgetDevice(userId: string, deviceId: string) {
    await this.deviceService.forget(userId, deviceId);
  }

  @Cron('*/15 * * * *')
  async pruneUnverifiedUsers() {
    const targetDate = DateUtils.expires(new Date(), -DefaultDuration.Hour);
    const result = await this.db.user.deleteMany({
      where: {
        emailVerifiedAt: null,
        createdAt: {
          lte: targetDate,
        },
      },
    });
    if (result.count > 0)
      this.logger.log(`${result.count} unverified user(s) deleted.`);
  }
}
