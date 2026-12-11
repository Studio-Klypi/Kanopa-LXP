import {
  BadRequestException,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { ConfigService } from '@nestjs/config';
import type { Request, Response } from 'express';
import { Prisma, Session, VerificationPurpose } from '@prisma/client';
import { AuthService } from './auth.service';
import { DatabaseService } from '../common/database/database.service';
import { SessionService } from '../common/services/session/session.service';
import { DeviceService } from '../common/services/device/device.service';
import { MailService } from '../common/services/mail/mail.service';
import { VerificationTokenService } from '../common/services/verification-token/verification-token.service';

jest.mock('argon2', () => ({
  hash: jest.fn(),
  verify: jest.fn(),
}));

import argon2 from 'argon2';

const hashMock = argon2.hash as jest.Mock;
const verifyMock = argon2.verify as jest.Mock;

const URL_TEMPLATES: Record<string, string> = {
  VERIFY_ACCOUNT_URL_TEMPLATE: 'https://kanopa.app/verify/{token}',
  RESET_PASSWORD_URL_TEMPLATE: 'https://kanopa.app/reset-password/{token}',
  LOGIN_URL_TEMPLATE: 'https://kanopa.app/login?email={email}',
};

function buildUser(overrides: Record<string, unknown> = {}) {
  return {
    id: 'user-1',
    email: 'user@example.com',
    firstName: 'Loïc',
    lastName: 'Maes',
    emailVerifiedAt: new Date('2026-01-01T00:00:00.000Z'),
    linkedPreferences: { timezone: 'Europe/Paris' },
    ...overrides,
  };
}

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

const DEVICE_INFO = {
  browser: 'Chrome',
  os: 'macOS',
  date: '01/12/2026',
  ip: '203.0.113.42',
};

describe('AuthService', () => {
  let service: AuthService;
  let db: {
    user: {
      findFirst: jest.Mock;
      create: jest.Mock;
      update: jest.Mock;
      deleteMany: jest.Mock;
    };
  };
  let sessionService: {
    register: jest.Mock;
    revoke: jest.Mock;
    revokeForUser: jest.Mock;
  };
  let deviceService: { describe: jest.Mock; resolve: jest.Mock };
  let mailService: { send: jest.Mock };
  let tokenService: {
    generate: jest.Mock;
    validate: jest.Mock;
    consume: jest.Mock;
    clear: jest.Mock;
  };

  beforeEach(async () => {
    jest.clearAllMocks();

    db = {
      user: {
        findFirst: jest.fn(),
        create: jest.fn(),
        update: jest.fn(),
        deleteMany: jest.fn(),
      },
    };
    sessionService = {
      register: jest.fn(),
      revoke: jest.fn(),
      revokeForUser: jest.fn(),
    };
    deviceService = {
      describe: jest.fn().mockResolvedValue(DEVICE_INFO),
      resolve: jest.fn(),
    };
    mailService = { send: jest.fn() };
    tokenService = {
      generate: jest.fn().mockResolvedValue('generated-token'),
      validate: jest.fn(),
      consume: jest.fn(),
      clear: jest.fn(),
    };

    hashMock.mockResolvedValue('hashed-password');
    verifyMock.mockResolvedValue(true);

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: DatabaseService, useValue: db },
        { provide: SessionService, useValue: sessionService },
        { provide: DeviceService, useValue: deviceService },
        { provide: MailService, useValue: mailService },
        { provide: VerificationTokenService, useValue: tokenService },
        {
          provide: ConfigService,
          useValue: { get: jest.fn((key: string) => URL_TEMPLATES[key]) },
        },
      ],
    }).compile();

    service = module.get<AuthService>(AuthService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('signup', () => {
    const dto = {
      firstName: 'Loïc',
      lastName: 'Maes',
      email: 'user@example.com',
      lang: undefined,
      timezone: undefined,
      invitationCode: undefined,
    };

    it('creates the user and sends an account-created mail when the email is unknown', async () => {
      db.user.findFirst.mockResolvedValueOnce(null);
      db.user.create.mockResolvedValue(buildUser());

      await service.signup(dto as any, buildRequest());

      expect(db.user.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({ email: 'user@example.com' }),
        }),
      );
      expect(mailService.send).toHaveBeenCalledWith({
        to: 'user@example.com',
        template: 'account-created',
        context: expect.objectContaining({
          firstName: 'Loïc',
          expiresInMinutes: 60,
          verificationUrl: 'https://kanopa.app/verify/generated-token',
          ...DEVICE_INFO,
        }),
      });
    });

    it('throws BadRequestException when the user creation hits a unique constraint', async () => {
      db.user.findFirst.mockResolvedValueOnce(null);
      db.user.create.mockRejectedValue(
        new Prisma.PrismaClientKnownRequestError('conflict', {
          code: 'P2002',
          clientVersion: '0.0.0',
        }),
      );

      await expect(service.signup(dto as any, buildRequest())).rejects.toThrow(
        BadRequestException,
      );
    });

    it('wraps unexpected creation errors in an InternalServerErrorException', async () => {
      db.user.findFirst.mockResolvedValueOnce(null);
      db.user.create.mockRejectedValue(new Error('db down'));

      await expect(service.signup(dto as any, buildRequest())).rejects.toThrow(
        InternalServerErrorException,
      );
    });

    it('re-sends the verification mail for an unverified existing account', async () => {
      const existing = buildUser({ emailVerifiedAt: null });
      db.user.findFirst.mockResolvedValueOnce(existing).mockResolvedValueOnce(existing);
      db.user.update.mockResolvedValue(existing);

      await service.signup(dto as any, buildRequest());

      expect(tokenService.clear).toHaveBeenCalledWith(
        'user-1',
        VerificationPurpose.signup,
      );
      expect(db.user.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 'user-1' },
          data: { firstName: 'Loïc', lastName: 'Maes' },
        }),
      );
      expect(mailService.send).toHaveBeenCalledWith({
        to: 'user@example.com',
        template: 'signup-attempt-unverified',
        context: expect.objectContaining({
          verificationUrl: 'https://kanopa.app/verify/generated-token',
          ...DEVICE_INFO,
        }),
      });
    });

    it('sends an account-already-exists mail for a verified existing account', async () => {
      const existing = buildUser();
      db.user.findFirst.mockResolvedValueOnce(existing).mockResolvedValueOnce(existing);

      await service.signup(dto as any, buildRequest());

      expect(mailService.send).toHaveBeenCalledWith({
        to: 'user@example.com',
        template: 'account-already-exists',
        context: {
          firstName: 'Loïc',
          loginUrl: 'https://kanopa.app/login?email=user@example.com',
        },
      });
      expect(db.user.update).not.toHaveBeenCalled();
    });

    it('falls back to account creation when the user vanishes between checks', async () => {
      db.user.findFirst.mockResolvedValueOnce(buildUser()).mockResolvedValueOnce(null);
      db.user.create.mockResolvedValue(buildUser());

      await service.signup(dto as any, buildRequest());

      expect(db.user.create).toHaveBeenCalled();
    });
  });

  describe('verify', () => {
    const dto = { token: 'user-1.token-1.secret', password: 'Str0ng!Pass' };

    it('verifies the account, opens a session and sends a confirmation mail', async () => {
      tokenService.validate.mockResolvedValue({
        id: 'token-1',
        userId: 'user-1',
        purpose: VerificationPurpose.signup,
      });
      const verified = buildUser();
      db.user.update.mockResolvedValue(verified);

      const req = buildRequest();
      const res = buildResponse();
      const result = await service.verify(dto as any, req, res);

      expect(tokenService.consume).toHaveBeenCalledWith(
        'token-1',
        'user-1',
        VerificationPurpose.signup,
      );
      expect(hashMock).toHaveBeenCalledWith('Str0ng!Pass');
      expect(deviceService.resolve).toHaveBeenCalledWith('user-1', req);
      expect(sessionService.register).toHaveBeenCalledWith('user-1', req, res);
      expect(mailService.send).toHaveBeenCalledWith({
        to: 'user@example.com',
        template: 'email-verified',
        context: expect.objectContaining({ firstName: 'Loïc', ...DEVICE_INFO }),
      });
      expect((result as any).data.id).toBe('user-1');
    });

    it('propagates token validation failures without wrapping them', async () => {
      tokenService.validate.mockRejectedValue(new NotFoundException('Token not found.'));

      await expect(
        service.verify(dto as any, buildRequest(), buildResponse()),
      ).rejects.toThrow(NotFoundException);
      expect(db.user.update).not.toHaveBeenCalled();
    });

    it('wraps unexpected update errors in an InternalServerErrorException', async () => {
      tokenService.validate.mockResolvedValue({
        id: 'token-1',
        userId: 'user-1',
        purpose: VerificationPurpose.signup,
      });
      db.user.update.mockRejectedValue(new Error('db down'));

      await expect(
        service.verify(dto as any, buildRequest(), buildResponse()),
      ).rejects.toThrow(InternalServerErrorException);
    });
  });

  describe('login', () => {
    const dto = { email: 'user@example.com', password: 'Str0ng!Pass' };

    it('throws BadRequestException when the email is unknown', async () => {
      db.user.findFirst.mockResolvedValueOnce(null);

      await expect(
        service.login(dto as any, buildRequest(), buildResponse()),
      ).rejects.toThrow(BadRequestException);
    });

    it('throws BadRequestException when the account has no password set', async () => {
      db.user.findFirst
        .mockResolvedValueOnce(buildUser())
        .mockResolvedValueOnce(buildUser({ linkedPassword: null }));

      await expect(
        service.login(dto as any, buildRequest(), buildResponse()),
      ).rejects.toThrow(BadRequestException);
    });

    it('throws BadRequestException on a wrong password', async () => {
      const user = buildUser({ linkedPassword: { passwordHash: 'hashed' } });
      db.user.findFirst.mockResolvedValueOnce(user).mockResolvedValueOnce(user);
      verifyMock.mockResolvedValue(false);

      await expect(
        service.login(dto as any, buildRequest(), buildResponse()),
      ).rejects.toThrow(BadRequestException);
      expect(sessionService.register).not.toHaveBeenCalled();
    });

    it('registers a session and returns the user on success', async () => {
      const user = buildUser({ linkedPassword: { passwordHash: 'hashed' } });
      db.user.findFirst.mockResolvedValueOnce(user).mockResolvedValueOnce(user);

      const req = buildRequest();
      const res = buildResponse();
      const result = await service.login(dto as any, req, res);

      expect(verifyMock).toHaveBeenCalledWith('hashed', 'Str0ng!Pass');
      expect(sessionService.register).toHaveBeenCalledWith('user-1', req, res);
      expect((result as any).data.id).toBe('user-1');
    });

    it('wraps unexpected errors in an InternalServerErrorException', async () => {
      const user = buildUser({ linkedPassword: { passwordHash: 'hashed' } });
      db.user.findFirst.mockResolvedValueOnce(user).mockResolvedValueOnce(user);
      sessionService.register.mockRejectedValue(new Error('db down'));

      await expect(
        service.login(dto as any, buildRequest(), buildResponse()),
      ).rejects.toThrow(InternalServerErrorException);
    });
  });

  describe('logout', () => {
    const session = { id: 'session-1', userId: 'user-1' } as Session;

    it('revokes every session when "all" is requested', async () => {
      const res = buildResponse();
      await service.logout(session, { all: true } as any, res);

      expect(sessionService.revokeForUser).toHaveBeenCalledWith('user-1', res);
      expect(sessionService.revoke).not.toHaveBeenCalled();
    });

    it('revokes only the current session by default', async () => {
      const res = buildResponse();
      await service.logout(session, { all: false } as any, res);

      expect(sessionService.revoke).toHaveBeenCalledWith(
        'user-1',
        'session-1',
        res,
      );
      expect(sessionService.revokeForUser).not.toHaveBeenCalled();
    });

    it('wraps unexpected errors in an InternalServerErrorException', async () => {
      sessionService.revoke.mockRejectedValue(new Error('db down'));

      await expect(
        service.logout(session, { all: false } as any, buildResponse()),
      ).rejects.toThrow(InternalServerErrorException);
    });
  });

  describe('requestResetToken', () => {
    it('does nothing when the email is unknown', async () => {
      db.user.findFirst.mockResolvedValueOnce(null);

      await service.requestResetToken(
        { email: 'nobody@example.com' } as any,
        buildRequest(),
      );

      expect(mailService.send).not.toHaveBeenCalled();
      expect(tokenService.generate).not.toHaveBeenCalled();
    });

    it('sends a password-reset mail with the reset link and device info', async () => {
      db.user.findFirst.mockResolvedValueOnce(buildUser());

      await service.requestResetToken(
        { email: 'user@example.com' } as any,
        buildRequest(),
      );

      expect(tokenService.generate).toHaveBeenCalledWith(
        'user-1',
        VerificationPurpose.passwordReset,
        '203.0.113.42',
      );
      expect(mailService.send).toHaveBeenCalledWith({
        to: 'user@example.com',
        template: 'password-reset',
        context: expect.objectContaining({
          firstName: 'Loïc',
          expiresInMinutes: 60,
          resetUrl: 'https://kanopa.app/reset-password/generated-token',
          ...DEVICE_INFO,
        }),
      });
    });

    it('wraps unexpected errors in an InternalServerErrorException', async () => {
      db.user.findFirst.mockResolvedValueOnce(buildUser());
      mailService.send.mockRejectedValue(new Error('smtp down'));

      await expect(
        service.requestResetToken(
          { email: 'user@example.com' } as any,
          buildRequest(),
        ),
      ).rejects.toThrow(InternalServerErrorException);
    });
  });

  describe('resetPassword', () => {
    const dto = { token: 'user-1.token-1.secret', password: 'NewStr0ng!Pass' };

    it('propagates token validation failures without wrapping them', async () => {
      tokenService.validate.mockRejectedValue(new NotFoundException('Token not found.'));

      await expect(
        service.resetPassword(dto as any, buildRequest()),
      ).rejects.toThrow(NotFoundException);
      expect(db.user.update).not.toHaveBeenCalled();
    });

    it('updates the password, consumes the token and sends a confirmation mail', async () => {
      tokenService.validate.mockResolvedValue({
        id: 'token-1',
        userId: 'user-1',
        purpose: VerificationPurpose.passwordReset,
      });
      db.user.update.mockResolvedValue(buildUser());

      await service.resetPassword(dto as any, buildRequest());

      expect(hashMock).toHaveBeenCalledWith('NewStr0ng!Pass');
      expect(db.user.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: { id: 'user-1' },
          data: {
            linkedPassword: { update: { passwordHash: 'hashed-password' } },
          },
        }),
      );
      expect(tokenService.consume).toHaveBeenCalledWith(
        'token-1',
        'user-1',
        VerificationPurpose.passwordReset,
      );
      expect(mailService.send).toHaveBeenCalledWith({
        to: 'user@example.com',
        template: 'password-changed',
        context: expect.objectContaining({
          firstName: 'Loïc',
          loginUrl: 'https://kanopa.app/login?email=user@example.com',
          ...DEVICE_INFO,
        }),
      });
    });

    it('wraps unexpected errors in an InternalServerErrorException', async () => {
      tokenService.validate.mockResolvedValue({
        id: 'token-1',
        userId: 'user-1',
        purpose: VerificationPurpose.passwordReset,
      });
      db.user.update.mockRejectedValue(new Error('db down'));

      await expect(
        service.resetPassword(dto as any, buildRequest()),
      ).rejects.toThrow(InternalServerErrorException);
    });
  });

  describe('pruneUnverifiedUsers', () => {
    it('deletes stale unverified users', async () => {
      db.user.deleteMany.mockResolvedValue({ count: 2 });

      await service.pruneUnverifiedUsers();

      expect(db.user.deleteMany).toHaveBeenCalledWith({
        where: {
          emailVerifiedAt: null,
          createdAt: { lte: expect.any(Date) },
        },
      });
    });

    it('does not throw when nothing needed pruning', async () => {
      db.user.deleteMany.mockResolvedValue({ count: 0 });
      await expect(service.pruneUnverifiedUsers()).resolves.toBeUndefined();
    });
  });
});
