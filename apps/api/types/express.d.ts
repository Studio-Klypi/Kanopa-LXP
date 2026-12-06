import type { Nullable } from '@kanopa/types';
import { UserEntity } from 'src/common/entities/auth/user.entity';
import { OrganizationRole, Session } from '@prisma/client';
import { DeviceEntity } from 'src/common/entities/auth/device.entity';
import { OrganizationEntity } from 'src/common/entities/organization/organization.entity';

declare global {
  namespace Express {
    interface Request {
      ctx: {
        user: Nullable<UserEntity>;
        session: Nullable<Session>;
        device: Nullable<DeviceEntity>;
        organization: Nullable<OrganizationEntity>;
        role: Nullable<OrganizationRole>;
      };
    }
  }
}
