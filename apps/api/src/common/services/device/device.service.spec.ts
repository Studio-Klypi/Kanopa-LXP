import { NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import type { Request, Response } from 'express';
import { DeviceOs, DevicePlatform, Prisma } from '@prisma/client';
import { CryptoUtils } from '@kanopa/types';
import { DeviceService } from './device.service';
import { DatabaseService } from '../../database/database.service';
import { DEVICE_FINGERPRINT_KEY } from '../../constants/auth/device.constants';

const UA = {
  macChrome:
    'Mozilla/5.0 (Macintosh; Intel Mac OS X 10_15_7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  iphoneSafari:
    'Mozilla/5.0 (iPhone; CPU iPhone OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
  ipadSafari:
    'Mozilla/5.0 (iPad; CPU OS 17_0 like Mac OS X) AppleWebKit/605.1.15 (KHTML, like Gecko) Version/17.0 Mobile/15E148 Safari/604.1',
  androidChrome:
    'Mozilla/5.0 (Linux; Android 13; Pixel 7) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Mobile Safari/537.36',
  windowsEdge:
    'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36 Edg/120.0.0.0',
  chromeOs:
    'Mozilla/5.0 (X11; CrOS x86_64 14541.0.0) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/120.0.0.0 Safari/537.36',
  ubuntuFirefox: 'Mozilla/5.0 (X11; Ubuntu; Linux x86_64; rv:109.0) Gecko/20100101 Firefox/119.0',
};

function buildRequest(overrides: Partial<Request> = {}): Request {
  return {
    headers: { 'user-agent': UA.macChrome },
    ip: '203.0.113.42',
    ...overrides,
  } as unknown as Request;
}

describe('DeviceService', () => {
  let service: DeviceService;
  let db: {
    device: {
      create: jest.Mock;
      update: jest.Mock;
      findMany: jest.Mock;
      findUnique: jest.Mock;
      delete: jest.Mock;
    };
  };

  beforeEach(async () => {
    db = {
      device: {
        create: jest.fn(),
        update: jest.fn(),
        findMany: jest.fn(),
        findUnique: jest.fn(),
        delete: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [DeviceService, { provide: DatabaseService, useValue: db }],
    }).compile();

    service = module.get<DeviceService>(DeviceService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('parse', () => {
    it('extracts browser, platform, os and a stable key hash from a desktop UA', async () => {
      const result = await service.parse(buildRequest());

      expect(result.browser).toBe('Chrome');
      expect(result.platform).toBe(DevicePlatform.desktop);
      expect(result.osName).toBe('macOS');
      expect(result.agent).toBe(UA.macChrome);
      expect(result.keyHash).toBe(await CryptoUtils.hash(UA.macChrome));
    });

    // ua-parser-js v2 reports "macOS" (not the legacy "Mac OS" string), so this
    // branch of mapOs() never matches and silently falls through to "other".
    it('maps macOS user agents to DeviceOs.other (ua-parser-js v2 naming mismatch)', async () => {
      const result = await service.parse(buildRequest());
      expect(result.os).toBe(DeviceOs.other);
    });

    it.each([
      [UA.iphoneSafari, DevicePlatform.mobile, DeviceOs.iOs],
      [UA.ipadSafari, DevicePlatform.tablet, DeviceOs.iOs],
      [UA.androidChrome, DevicePlatform.mobile, DeviceOs.android],
      [UA.windowsEdge, DevicePlatform.desktop, DeviceOs.windows],
      [UA.chromeOs, DevicePlatform.desktop, DeviceOs.chromeOs],
      [UA.ubuntuFirefox, DevicePlatform.desktop, DeviceOs.linux],
    ])('maps "%s" to platform %s and os %s', async (ua, platform, os) => {
      const result = await service.parse(
        buildRequest({ headers: { 'user-agent': ua } }),
      );
      expect(result.platform).toBe(platform);
      expect(result.os).toBe(os);
    });

    it('falls back to "unknown" when the user-agent header is missing', async () => {
      const result = await service.parse(buildRequest({ headers: {} }));

      expect(result.agent).toBe('unknown');
      expect(result.platform).toBe(DevicePlatform.desktop);
      expect(result.os).toBe(DeviceOs.other);
    });
  });

  describe('describe', () => {
    it('returns browser, os, formatted date and ip for a known device', async () => {
      const result = await service.describe(buildRequest(), 'Europe/Paris');

      expect(result.browser).toBe('Chrome');
      expect(result.os).toBe('macOS');
      expect(result.ip).toBe('203.0.113.42');
      expect(typeof result.date).toBe('string');
      expect(result.date.length).toBeGreaterThan(0);
    });

    it('falls back to "inconnu" and "-" when browser/os/ip are unavailable', async () => {
      const result = await service.describe(
        buildRequest({ headers: {}, ip: undefined }),
      );

      expect(result.browser).toBe('inconnu');
      expect(result.os).toBe('inconnu');
      expect(result.ip).toBe('-');
    });

    it('uses the default timezone when none is provided', async () => {
      const spy = jest.spyOn(Date.prototype, 'toLocaleString');

      await service.describe(buildRequest());

      expect(spy).toHaveBeenCalledWith(
        'fr-FR',
        expect.objectContaining({ timeZone: 'Europe/Paris' }),
      );
      spy.mockRestore();
    });
  });

  describe('setFingerprint', () => {
    const device = { keyHash: 'hash-abc' } as any;

    afterEach(() => {
      delete process.env.ENVIRONMENT;
    });

    it('sets an insecure, domain-less cookie in development', () => {
      process.env.ENVIRONMENT = 'development';
      const res = { cookie: jest.fn() } as unknown as Response;

      service.setFingerprint(device, res);

      expect(res.cookie).toHaveBeenCalledWith(
        DEVICE_FINGERPRINT_KEY,
        'hash-abc',
        {
          secure: false,
          httpOnly: true,
          path: '/',
        },
      );
    });

    it('sets a secure, scoped cookie outside development', () => {
      process.env.ENVIRONMENT = 'production';
      const res = { cookie: jest.fn() } as unknown as Response;

      service.setFingerprint(device, res);

      expect(res.cookie).toHaveBeenCalledWith(
        DEVICE_FINGERPRINT_KEY,
        'hash-abc',
        {
          secure: true,
          httpOnly: true,
          path: '/',
          domain: '.kanopa.app',
        },
      );
    });
  });

  describe('resolve', () => {
    it('creates a new device on first sight', async () => {
      const created = { id: 'device-1' };
      db.device.create.mockResolvedValue(created);

      const result = await service.resolve('user-1', buildRequest());

      expect(db.device.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ userId: 'user-1' }),
        }),
      );
      expect(result).toEqual({ device: created, isNew: true });
    });

    it('updates lastSeenAt and reports isNew=false on a unique constraint conflict', async () => {
      const conflict = new Prisma.PrismaClientKnownRequestError('conflict', {
        code: 'P2002',
        clientVersion: '0.0.0',
      });
      db.device.create.mockRejectedValue(conflict);
      const updated = { id: 'device-1' };
      db.device.update.mockResolvedValue(updated);

      const result = await service.resolve('user-1', buildRequest());

      expect(db.device.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {
            userId_keyHash: { userId: 'user-1', keyHash: expect.any(String) },
          },
          data: expect.objectContaining({ lastSeenAt: expect.any(Date) }),
        }),
      );
      expect(result).toEqual({ device: updated, isNew: false });
    });

    it('rethrows unrelated Prisma errors', async () => {
      const other = new Prisma.PrismaClientKnownRequestError('nope', {
        code: 'P2025',
        clientVersion: '0.0.0',
      });
      db.device.create.mockRejectedValue(other);

      await expect(service.resolve('user-1', buildRequest())).rejects.toBe(
        other,
      );
    });

    it('rethrows non-Prisma errors', async () => {
      const err = new Error('boom');
      db.device.create.mockRejectedValue(err);

      await expect(service.resolve('user-1', buildRequest())).rejects.toBe(
        err,
      );
    });
  });

  describe('listForUser', () => {
    it('queries devices scoped to the given user', async () => {
      db.device.findMany.mockResolvedValue([]);

      await service.listForUser('user-1');

      expect(db.device.findMany).toHaveBeenCalledWith(
        expect.objectContaining({ where: { userId: 'user-1' } }),
      );
    });
  });

  describe('forget', () => {
    it('throws NotFoundException when the device does not belong to the user', async () => {
      db.device.findUnique.mockResolvedValue(null);

      await expect(service.forget('user-1', 'device-1')).rejects.toThrow(
        NotFoundException,
      );
      expect(db.device.delete).not.toHaveBeenCalled();
    });

    it('deletes the device when it belongs to the user', async () => {
      db.device.findUnique.mockResolvedValue({ id: 'device-1' });

      await service.forget('user-1', 'device-1');

      expect(db.device.delete).toHaveBeenCalledWith({
        where: { id: 'device-1', userId: 'user-1' },
      });
    });
  });
});
