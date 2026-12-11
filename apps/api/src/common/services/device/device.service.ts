import { Injectable, NotFoundException } from '@nestjs/common';
import { UAParser } from 'ua-parser-js';
import type { CookieOptions, Request, Response } from 'express';
import { Device, DeviceOs, DevicePlatform, Prisma } from '@prisma/client';
import { DatabaseService } from '../../database/database.service';
import { CryptoUtils } from '@kanopa/types';
import {
  DEFAULT_TIMEZONE,
  DEVICE_FINGERPRINT_KEY,
  DEVICE_INCLUDES,
} from '../../constants/auth/device.constants';

@Injectable()
export class DeviceService {
  constructor(private readonly db: DatabaseService) {}

  private cookieOptions(): CookieOptions {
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
  private async hashKey(input: string) {
    return CryptoUtils.hash(input);
  }
  private mapPlatform(platform?: string): DevicePlatform {
    switch (platform) {
      case 'tablet':
        return DevicePlatform.tablet;
      case 'mobile':
        return DevicePlatform.mobile;
      default:
        return DevicePlatform.desktop;
    }
  }
  private mapOs(os?: string): DeviceOs {
    switch (os) {
      case 'Mac OS':
        return DeviceOs.macOs;
      case 'iOS':
        return DeviceOs.iOs;
      case 'Android':
        return DeviceOs.android;
      case 'Windows':
        return DeviceOs.windows;
      case 'Chrome OS':
        return DeviceOs.chromeOs;
      case 'Linux':
      case 'Ubuntu':
      case 'Fedora':
        return DeviceOs.linux;
      default:
        return DeviceOs.other;
    }
  }

  async parse(req: Request) {
    const userAgent = req.headers['user-agent'] ?? 'unknown';
    const ua = new UAParser(userAgent);
    const osName = ua.getOS().name;

    return {
      keyHash: await this.hashKey(userAgent),
      agent: userAgent,
      browser: ua.getBrowser().name,
      platform: this.mapPlatform(ua.getDevice().type),
      os: this.mapOs(osName),
      osName,
    };
  }

  setFingerprint(device: Device, res: Response) {
    res.cookie(DEVICE_FINGERPRINT_KEY, device.keyHash, {
      ...this.cookieOptions(),
      httpOnly: true,
    });
  }

  async describe(req: Request, timezone: string = DEFAULT_TIMEZONE) {
    const { browser, osName } = await this.parse(req);

    return {
      browser: browser ?? 'inconnu',
      os: osName ?? 'inconnu',
      date: new Date().toLocaleString('fr-FR', {
        dateStyle: 'short',
        timeStyle: 'short',
        timeZone: timezone,
      }),
      ip: req.ip ?? '-',
    };
  }

  async resolve(userId: string, req: Request) {
    const { keyHash, agent, browser, platform, os } = await this.parse(req);

    try {
      const device = await this.db.device.create({
        data: {
          userId,
          keyHash,
          agent,
          browser,
          platform,
          os,
        },
        include: {
          ...DEVICE_INCLUDES,
        },
      });

      return { device, isNew: true };
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError) {
        switch (e.code) {
          case 'P2002': {
            const device = await this.db.device.update({
              where: {
                userId_keyHash: {
                  userId,
                  keyHash,
                },
              },
              data: {
                lastSeenAt: new Date(),
              },
              include: {
                ...DEVICE_INCLUDES,
              },
            });
            return { device, isNew: false };
          }
        }
      }

      throw e;
    }
  }
  async listForUser(userId: string) {
    return this.db.device.findMany({
      where: {
        userId,
      },
      include: {
        ...DEVICE_INCLUDES,
      },
    });
  }
  async forget(userId: string, deviceId: string) {
    const device = await this.db.device.findUnique({
      where: {
        id: deviceId,
        userId,
      },
    });
    if (!device) throw new NotFoundException('Device not found.');
    await this.db.device.delete({
      where: {
        id: deviceId,
        userId,
      },
    });
  }
  async disconnect(userId: string, deviceId: string) {
    const now = new Date();

    await this.db.session.updateMany({
      where: {
        userId,
        deviceId,
        expiresAt: {
          gt: now,
        },
        revokedAt: null,
      },
      data: {
        revokedAt: now,
      },
    });
  }
  async disconnectForUserExcept(userId: string, deviceId: string) {
    const now = new Date();

    await this.db.session.updateMany({
      where: {
        userId,
        deviceId: {
          not: deviceId,
        },
        expiresAt: {
          gt: now,
        },
        revokedAt: null,
      },
      data: {
        revokedAt: now,
      },
    });
  }
}
