import {
  BadRequestException,
  ConflictException,
  GoneException,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
} from '@nestjs/common';
import { Prisma, VerificationPurpose } from '@prisma/client';
import { DatabaseService } from '../../database/database.service';
import {
  CryptoUtils,
  DateUtils,
  DefaultDuration,
  StringUtils,
} from '@kanopa/types';

@Injectable()
export class VerificationTokenService {
  private readonly logger = new Logger(VerificationTokenService.name);

  constructor(private readonly db: DatabaseService) {}

  private async exists(
    id: string,
    userId: string,
    purpose: VerificationPurpose,
  ): Promise<boolean> {
    return !!(await this.db.verificationToken.findUnique({
      where: {
        id,
        userId,
        purpose,
        usedAt: null,
      },
    }));
  }

  async generate(userId: string, purpose: VerificationPurpose, ip?: string) {
    if (!(await this.db.user.findUnique({ where: { id: userId } })))
      throw new NotFoundException('User not found. (invalid ID)');

    try {
      const token = StringUtils.random({
        length: 32,
        numbers: true,
        lowerCase: true,
        upperCase: true,
      });
      const tokenHash = await CryptoUtils.hash(token);

      const createdAt = new Date();
      const expiresAt = DateUtils.expires(createdAt, DefaultDuration.Hour);

      const dbToken = await this.db.verificationToken.create({
        data: {
          userId,
          tokenHash,
          purpose,
          requestedIp: ip,
          createdAt,
          expiresAt,
        },
      });

      return `${userId}.${dbToken.id}.${token}`;
    } catch (e) {
      this.logger.error(e);
      throw new InternalServerErrorException(
        'Impossible to create verification token. (internal error)',
      );
    }
  }

  async validate(input: string, purpose?: VerificationPurpose) {
    const split = input.split('.');
    if (split.length < 3) throw new BadRequestException('Invalid token.');
    const [userId, tokenId, token] = split;

    const dbToken = await this.db.verificationToken.findUnique({
      where: {
        id: tokenId,
        userId,
        purpose,
      },
      include: {
        relUser: true,
      },
    });
    if (!dbToken || !(await CryptoUtils.compare(token, dbToken.tokenHash)))
      throw new NotFoundException('Token not found.');
    if (DateUtils.isAfter(new Date(), dbToken.expiresAt))
      throw new GoneException('Token expired.');
    if (dbToken.usedAt) throw new ConflictException('Token already used.');

    return {
      id: dbToken.id,
      userId: dbToken.userId,
      purpose: dbToken.purpose,
      record: dbToken,
    };
  }

  async consume(id: string, userId: string, purpose: VerificationPurpose) {
    if (!(await this.exists(id, userId, purpose)))
      throw new NotFoundException('Token not found.');

    try {
      await this.db.verificationToken.update({
        where: {
          id,
          userId,
          purpose,
        },
        data: {
          usedAt: new Date(),
        },
      });
    } catch (e) {
      if (
        e instanceof Prisma.PrismaClientKnownRequestError &&
        e.code === 'P2025'
      )
        throw new NotFoundException('Token not found.');

      this.logger.error(e);
      throw new InternalServerErrorException(
        'Unable to consume token. (internal error)',
      );
    }
  }

  async clear(userId: string, purpose?: VerificationPurpose) {
    await this.db.verificationToken.deleteMany({
      where: {
        userId,
        purpose,
      },
    });
  }
}
