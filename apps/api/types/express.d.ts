import type { Nullable } from '@kanopa/types';
import { UserEntity } from 'src/common/entities/auth/user.entity';
import { Session } from '@prisma/client';
import { DeviceEntity } from 'src/common/entities/auth/device.entity';

declare global {
  namespace Express {
    interface Request {
      ctx: {
        user: Nullable<UserEntity>;
        session: Nullable<Session>;
        device: Nullable<DeviceEntity>;
      };
    }
  }
}
