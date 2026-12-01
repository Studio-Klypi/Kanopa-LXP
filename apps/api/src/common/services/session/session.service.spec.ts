import { InternalServerErrorException, UnauthorizedException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import type { Request, Response } from 'express';
import { CryptoUtils } from '@kanopa/types';
import { SessionService } from './session.service';
import { DatabaseService } from '../../database/database.service';
import { DeviceService } from '../device/device.service';
import { MailService } from '../mail/mail.service';
import { AUTH_COOKIE_NAME } from '../../constants/auth/session';

function buildRequest(overrides: Partial<Request> = {}): Request {
  return {
    ip: '203.0.113.42',
    headers: { 'user-agent': 'Mozilla/5.0' },
    ...overrides,
  } as unknown as Request;
}

function buildResponse(): Response {
  return { cookie: jest.fn(), clearCookie: jest.fn() } as unknown as Response;
}

const relUser = {
  id: 'user-1',
  email: 'user@example.com',
  firstName: 'Loïc',
  linkedPreferences: { timezone: 'Europe/Paris' },
};

describe('SessionService', () => {
  let service: SessionService;
  let db: {
    session: {
      create: jest.Mock;
      findUnique: jest.Mock;
      update: jest.Mock;
      updateMany: jest.Mock;
      deleteMany: jest.Mock;
    };
  };
  let deviceService: {
    resolve: jest.Mock;
    describe: jest.Mock;
    setFingerprint: jest.Mock;
  };
  let mailService: { send: jest.Mock };

  beforeEach(async () => {
    db = {
      session: {
        create: jest.fn(),
        findUnique: jest.fn(),
        update: jest.fn(),
        updateMany: jest.fn(),
        deleteMany: jest.fn(),
      },
    };
    deviceService = {
      resolve: jest.fn(),
      describe: jest.fn(),
      setFingerprint: jest.fn(),
    };
    mailService = { send: jest.fn() };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        SessionService,
        { provide: DatabaseService, useValue: db },
        { provide: DeviceService, useValue: deviceService },
        { provide: MailService, useValue: mailService },
      ],
    }).compile();

    service = module.get<SessionService>(SessionService);
  });

  afterEach(() => {
    delete process.env.ENVIRONMENT;
    jest.restoreAllMocks();
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('setSessionCookie', () => {
    it('sets an insecure, domain-less cookie in development', () => {
      process.env.ENVIRONMENT = 'development';
      const res = buildResponse();

      service.setSessionCookie('token-value', res);

      expect(res.cookie).toHaveBeenCalledWith(AUTH_COOKIE_NAME, 'token-value', {
        path: '/',
        secure: false,
        httpOnly: true,
      });
    });

    it('sets a secure, scoped cookie outside development', () => {
      process.env.ENVIRONMENT = 'production';
      const res = buildResponse();

      service.setSessionCookie('token-value', res);

      expect(res.cookie).toHaveBeenCalledWith(AUTH_COOKIE_NAME, 'token-value', {
        path: '/',
        secure: true,
        httpOnly: true,
        domain: '.kanopa.app',
      });
    });
  });

  describe('clearSessionCookie', () => {
    it('clears the auth cookie', () => {
      const res = buildResponse();
      service.clearSessionCookie(res);
      expect(res.clearCookie).toHaveBeenCalledWith(AUTH_COOKIE_NAME);
    });
  });

  describe('register', () => {
    it('sends the new-device mail and sets the fingerprint when the device is new', async () => {
      deviceService.resolve.mockResolvedValue({
        device: { id: 'device-1' },
        isNew: true,
      });
      db.session.create.mockResolvedValue({ id: 'session-1', relUser });
      deviceService.describe.mockResolvedValue({
        browser: 'Chrome',
        os: 'macOS',
        date: '01/12/2026',
        ip: '203.0.113.42',
      });

      const req = buildRequest();
      const res = buildResponse();
      await service.register('user-1', req, res);

      expect(db.session.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            userId: 'user-1',
            deviceId: 'device-1',
            ip: '203.0.113.42',
          }),
        }),
      );
      expect(deviceService.setFingerprint).toHaveBeenCalledWith(
        { id: 'device-1' },
        res,
      );
      expect(mailService.send).toHaveBeenCalledWith({
        to: 'user@example.com',
        template: 'new-device-detected',
        context: {
          firstName: 'Loïc',
          browser: 'Chrome',
          os: 'macOS',
          date: '01/12/2026',
          ip: '203.0.113.42',
        },
      });
      expect(res.cookie).toHaveBeenCalledWith(
        AUTH_COOKIE_NAME,
        expect.stringMatching(/^user-1\.session-1\.[A-Za-z0-9]{32}$/),
        expect.any(Object),
      );
    });

    it('does not send a mail nor set the fingerprint for an already known device', async () => {
      deviceService.resolve.mockResolvedValue({
        device: { id: 'device-1' },
        isNew: false,
      });
      db.session.create.mockResolvedValue({ id: 'session-1', relUser });

      await service.register('user-1', buildRequest(), buildResponse());

      expect(deviceService.setFingerprint).not.toHaveBeenCalled();
      expect(mailService.send).not.toHaveBeenCalled();
      expect(deviceService.describe).not.toHaveBeenCalled();
    });

    it('extends the session lifetime to a week when "keep" is set', async () => {
      deviceService.resolve.mockResolvedValue({
        device: { id: 'device-1' },
        isNew: false,
      });
      db.session.create.mockResolvedValue({ id: 'session-1', relUser });

      await service.register('user-1', buildRequest(), buildResponse(), true);

      const { createdAt, expiresAt } = db.session.create.mock.calls[0][0].data;
      const diffInSeconds =
        (expiresAt.getTime() - createdAt.getTime()) / 1000;
      expect(diffInSeconds).toBe(7 * 24 * 60 * 60);
    });

    it('defaults the session lifetime to a day', async () => {
      deviceService.resolve.mockResolvedValue({
        device: { id: 'device-1' },
        isNew: false,
      });
      db.session.create.mockResolvedValue({ id: 'session-1', relUser });

      await service.register('user-1', buildRequest(), buildResponse());

      const { createdAt, expiresAt } = db.session.create.mock.calls[0][0].data;
      const diffInSeconds =
        (expiresAt.getTime() - createdAt.getTime()) / 1000;
      expect(diffInSeconds).toBe(24 * 60 * 60);
    });

    it('wraps unexpected errors in an InternalServerErrorException', async () => {
      deviceService.resolve.mockRejectedValue(new Error('db down'));

      await expect(
        service.register('user-1', buildRequest(), buildResponse()),
      ).rejects.toThrow(InternalServerErrorException);
    });
  });

  describe('validate', () => {
    it('throws UnauthorizedException when the token is malformed', async () => {
      await expect(service.validate('not-enough-parts')).rejects.toThrow(
        UnauthorizedException,
      );
    });

    it('returns null when the session does not exist', async () => {
      db.session.findUnique.mockResolvedValue(null);

      const result = await service.validate('user-1.session-1.secret');

      expect(result).toBeNull();
    });

    it('returns null when the token does not match the stored hash', async () => {
      db.session.findUnique.mockResolvedValue({
        id: 'session-1',
        tokenHash: await CryptoUtils.hash('a-different-secret'),
        relUser,
        relDevice: { id: 'device-1' },
      });

      const result = await service.validate('user-1.session-1.secret');

      expect(result).toBeNull();
    });

    it('returns the user, device and session when the token matches', async () => {
      const tokenHash = await CryptoUtils.hash('secret');
      db.session.findUnique.mockResolvedValue({
        id: 'session-1',
        tokenHash,
        relUser,
        relDevice: { id: 'device-1' },
      });

      const result = await service.validate('user-1.session-1.secret');

      expect(result).toEqual({
        user: relUser,
        device: { id: 'device-1' },
        session: { id: 'session-1', tokenHash },
      });
    });

    it('returns null when the database lookup throws', async () => {
      db.session.findUnique.mockRejectedValue(new Error('db down'));

      const result = await service.validate('user-1.session-1.secret');

      expect(result).toBeNull();
    });
  });

  describe('revoke', () => {
    it('throws UnauthorizedException when the session is not active', async () => {
      db.session.findUnique.mockResolvedValue(null);

      const res = buildResponse();
      await expect(
        service.revoke('user-1', 'session-1', res),
      ).rejects.toThrow(UnauthorizedException);
      expect(db.session.update).not.toHaveBeenCalled();
    });

    it('revokes the session and clears the cookie', async () => {
      db.session.findUnique.mockResolvedValue({ id: 'session-1' });

      const res = buildResponse();
      await service.revoke('user-1', 'session-1', res);

      expect(db.session.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: expect.objectContaining({ id: 'session-1', userId: 'user-1' }),
          data: { revokedAt: expect.any(Date) },
        }),
      );
      expect(res.clearCookie).toHaveBeenCalledWith(AUTH_COOKIE_NAME);
    });

    it('wraps update errors in an InternalServerErrorException', async () => {
      db.session.findUnique.mockResolvedValue({ id: 'session-1' });
      db.session.update.mockRejectedValue(new Error('db down'));

      await expect(
        service.revoke('user-1', 'session-1', buildResponse()),
      ).rejects.toThrow(InternalServerErrorException);
    });
  });

  describe('revokeForUser', () => {
    it('revokes every session for the user and clears the cookie', async () => {
      const res = buildResponse();
      await service.revokeForUser('user-1', res);

      expect(db.session.updateMany).toHaveBeenCalledWith({
        where: { userId: 'user-1' },
        data: { revokedAt: expect.any(Date) },
      });
      expect(res.clearCookie).toHaveBeenCalledWith(AUTH_COOKIE_NAME);
    });

    it('swallows database errors without throwing or clearing the cookie', async () => {
      db.session.updateMany.mockRejectedValue(new Error('db down'));
      const res = buildResponse();

      await expect(
        service.revokeForUser('user-1', res),
      ).resolves.toBeUndefined();
      expect(res.clearCookie).not.toHaveBeenCalled();
    });
  });

  describe('prune', () => {
    it('deletes expired or revoked sessions', async () => {
      db.session.deleteMany.mockResolvedValue({ count: 3 });

      await service.prune();

      expect(db.session.deleteMany).toHaveBeenCalledWith({
        where: {
          OR: [
            { expiresAt: { lte: expect.any(Date) } },
            { revokedAt: { not: null } },
          ],
        },
      });
    });

    it('does not throw when nothing needed pruning', async () => {
      db.session.deleteMany.mockResolvedValue({ count: 0 });
      await expect(service.prune()).resolves.toBeUndefined();
    });
  });
});
