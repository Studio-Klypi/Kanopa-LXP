import {
  BadRequestException,
  InternalServerErrorException,
  NotFoundException,
} from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { Prisma, VerificationPurpose } from '@prisma/client';
import { CryptoUtils, DateUtils } from '@kanopa/types';
import { VerificationTokenService } from './verification-token.service';
import { DatabaseService } from '../../database/database.service';

describe('VerificationTokenService', () => {
  let service: VerificationTokenService;
  let db: {
    user: { findUnique: jest.Mock };
    verificationToken: {
      create: jest.Mock;
      findUnique: jest.Mock;
      update: jest.Mock;
      deleteMany: jest.Mock;
    };
  };

  beforeEach(async () => {
    db = {
      user: { findUnique: jest.fn() },
      verificationToken: {
        create: jest.fn(),
        findUnique: jest.fn(),
        update: jest.fn(),
        deleteMany: jest.fn(),
      },
    };

    const module: TestingModule = await Test.createTestingModule({
      providers: [
        VerificationTokenService,
        { provide: DatabaseService, useValue: db },
      ],
    }).compile();

    service = module.get<VerificationTokenService>(VerificationTokenService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  describe('generate', () => {
    it('throws NotFoundException when the user does not exist', async () => {
      db.user.findUnique.mockResolvedValue(null);

      await expect(
        service.generate('user-1', VerificationPurpose.signup),
      ).rejects.toThrow(NotFoundException);
      expect(db.verificationToken.create).not.toHaveBeenCalled();
    });

    it('creates a hashed token and returns the composite public token', async () => {
      db.user.findUnique.mockResolvedValue({ id: 'user-1' });
      db.verificationToken.create.mockResolvedValue({ id: 'token-1' });

      const result = await service.generate(
        'user-1',
        VerificationPurpose.signup,
        '203.0.113.42',
      );

      expect(db.verificationToken.create).toHaveBeenCalledWith(
        expect.objectContaining({
          data: expect.objectContaining({
            userId: 'user-1',
            purpose: VerificationPurpose.signup,
            requestedIp: '203.0.113.42',
            tokenHash: expect.any(String),
          }),
        }),
      );

      const [userId, tokenId, token] = result.split('.');
      expect(userId).toBe('user-1');
      expect(tokenId).toBe('token-1');
      expect(token).toHaveLength(32);

      const { tokenHash } = db.verificationToken.create.mock.calls[0][0].data;
      expect(tokenHash).toBe(await CryptoUtils.hash(token));
    });

    it('wraps unexpected database errors in an InternalServerErrorException', async () => {
      db.user.findUnique.mockResolvedValue({ id: 'user-1' });
      db.verificationToken.create.mockRejectedValue(new Error('db down'));

      await expect(
        service.generate('user-1', VerificationPurpose.signup),
      ).rejects.toThrow(InternalServerErrorException);
    });
  });

  describe('validate', () => {
    it('throws BadRequestException when the input is malformed', async () => {
      await expect(
        service.validate('too-short', VerificationPurpose.signup),
      ).rejects.toThrow(BadRequestException);
    });

    it('throws NotFoundException when the token does not exist', async () => {
      db.verificationToken.findUnique.mockResolvedValue(null);

      await expect(
        service.validate('user-1.token-1.secret', VerificationPurpose.signup),
      ).rejects.toThrow(NotFoundException);
    });

    it('throws NotFoundException when the token has expired', async () => {
      db.verificationToken.findUnique.mockResolvedValue({
        id: 'token-1',
        userId: 'user-1',
        purpose: VerificationPurpose.signup,
        tokenHash: await CryptoUtils.hash('secret'),
        expiresAt: DateUtils.expires(new Date(), -60),
      });

      await expect(
        service.validate('user-1.token-1.secret', VerificationPurpose.signup),
      ).rejects.toThrow(NotFoundException);
    });

    it('throws NotFoundException when the secret does not match the stored hash', async () => {
      db.verificationToken.findUnique.mockResolvedValue({
        id: 'token-1',
        userId: 'user-1',
        purpose: VerificationPurpose.signup,
        tokenHash: await CryptoUtils.hash('a-different-secret'),
        expiresAt: DateUtils.expires(new Date(), 3600),
      });

      await expect(
        service.validate('user-1.token-1.secret', VerificationPurpose.signup),
      ).rejects.toThrow(NotFoundException);
    });

    it('returns the token identity when everything matches', async () => {
      db.verificationToken.findUnique.mockResolvedValue({
        id: 'token-1',
        userId: 'user-1',
        purpose: VerificationPurpose.signup,
        tokenHash: await CryptoUtils.hash('secret'),
        expiresAt: DateUtils.expires(new Date(), 3600),
      });

      const result = await service.validate(
        'user-1.token-1.secret',
        VerificationPurpose.signup,
      );

      expect(result).toEqual({
        id: 'token-1',
        userId: 'user-1',
        purpose: VerificationPurpose.signup,
      });
    });
  });

  describe('consume', () => {
    it('throws NotFoundException when the token is not usable', async () => {
      db.verificationToken.findUnique.mockResolvedValue(null);

      await expect(
        service.consume('token-1', 'user-1', VerificationPurpose.signup),
      ).rejects.toThrow(NotFoundException);
      expect(db.verificationToken.update).not.toHaveBeenCalled();
    });

    it('marks the token as used', async () => {
      db.verificationToken.findUnique.mockResolvedValue({ id: 'token-1' });

      await service.consume('token-1', 'user-1', VerificationPurpose.signup);

      expect(db.verificationToken.update).toHaveBeenCalledWith(
        expect.objectContaining({
          where: {
            id: 'token-1',
            userId: 'user-1',
            purpose: VerificationPurpose.signup,
          },
          data: { usedAt: expect.any(Date) },
        }),
      );
    });

    it('throws NotFoundException when the update races a prior consumption (P2025)', async () => {
      db.verificationToken.findUnique.mockResolvedValue({ id: 'token-1' });
      db.verificationToken.update.mockRejectedValue(
        new Prisma.PrismaClientKnownRequestError('not found', {
          code: 'P2025',
          clientVersion: '0.0.0',
        }),
      );

      await expect(
        service.consume('token-1', 'user-1', VerificationPurpose.signup),
      ).rejects.toThrow(NotFoundException);
    });

    it('wraps unexpected update errors in an InternalServerErrorException', async () => {
      db.verificationToken.findUnique.mockResolvedValue({ id: 'token-1' });
      db.verificationToken.update.mockRejectedValue(new Error('db down'));

      await expect(
        service.consume('token-1', 'user-1', VerificationPurpose.signup),
      ).rejects.toThrow(InternalServerErrorException);
    });
  });

  describe('clear', () => {
    it('deletes every token for the user and purpose', async () => {
      await service.clear('user-1', VerificationPurpose.signup);

      expect(db.verificationToken.deleteMany).toHaveBeenCalledWith({
        where: { userId: 'user-1', purpose: VerificationPurpose.signup },
      });
    });

    it('deletes every token for the user when no purpose is given', async () => {
      await service.clear('user-1');

      expect(db.verificationToken.deleteMany).toHaveBeenCalledWith({
        where: { userId: 'user-1', purpose: undefined },
      });
    });
  });
});
