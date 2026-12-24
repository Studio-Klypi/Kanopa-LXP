import type { List, Nullable } from '@kanopa/types';
import { Exclude } from 'class-transformer';
import { ApiProperty } from '@nestjs/swagger';
import {
  Language,
  NotificationChannel,
  Prisma,
  Theme,
  User,
  UserPassword,
  UserPreference,
} from '@prisma/client';
import { UserOrganizationEntity } from '../organization/organization.entity';
import { AssetEntity } from '../system/asset.entity';

export class UserName {
  @ApiProperty() first: string;
  @ApiProperty() last: string;
  @ApiProperty() full: string;
  @ApiProperty() initials: string;

  constructor(firstName: string, lastName: string) {
    this.first = firstName;
    this.last = lastName;
    this.full = `${firstName} ${lastName}`;
    this.initials = `${firstName[0]}${lastName[0]}`;
  }
}

export class UserPreferenceEntity {
  @ApiProperty({ enum: Language }) lang: Language;
  @ApiProperty({ enum: Theme }) theme: Theme;
  @ApiProperty() timezone: string;
  @ApiProperty() notificationsEnabled: boolean;
  @ApiProperty({ enum: NotificationChannel, isArray: true })
  notificationChannels: List<NotificationChannel>;
  @ApiProperty() showEmail: boolean;
  @ApiProperty() showPhone: boolean;
  @ApiProperty() showLinkedin: boolean;
  @ApiProperty() updatedAt: Date;

  constructor(partial: Partial<UserPreference>) {
    Object.assign(this, partial);
  }
}

export class UserContacts {
  @ApiProperty() email: string;
  @ApiProperty({ type: String, nullable: true }) phone: Nullable<string>;
  @ApiProperty({ type: String, nullable: true }) linkedin: Nullable<string>;

  constructor(
    email: string,
    phone: Nullable<string>,
    linkedin: Nullable<string>,
  ) {
    this.email = email;
    this.phone = phone;
    this.linkedin = linkedin;
  }
}

export class UserEntity {
  @ApiProperty() id: string;
  @ApiProperty({ type: UserName }) name: UserName;
  @ApiProperty({ type: UserContacts }) contacts: UserContacts;
  @ApiProperty() active: boolean;
  @ApiProperty({ type: () => AssetEntity, nullable: true }) avatar: Nullable<AssetEntity>;
  @ApiProperty({ type: Date, nullable: true }) emailVerifiedAt: Nullable<Date>;
  @ApiProperty() createdAt: Date;
  @ApiProperty() updatedAt: Date;
  @ApiProperty({ type: Date, nullable: true }) deletedAt: Nullable<Date>;

  @ApiProperty({ type: UserPreferenceEntity })
  preferences: UserPreferenceEntity;
  @ApiProperty({ type: UserOrganizationEntity, isArray: true })
  organizations: List<UserOrganizationEntity>;

  @Exclude() firstName: string;
  @Exclude() lastName: string;
  @Exclude() phone: Nullable<string>;
  @Exclude() email: string;
  @Exclude() linkedin: Nullable<string>;
  @Exclude() linkedPreferences: Nullable<UserPreference>;
  @Exclude() linkedPassword: Nullable<UserPassword>;
  @Exclude() avatarAssetId: Nullable<string>;
  @Exclude() relAvatar: Nullable<
    Prisma.AssetGetPayload<{ include: { relUploader: { include: { linkedPreferences: true } } } }>
  >;
  @Exclude() linkedMemberships?: List<
    Prisma.OrganizationMembershipGetPayload<{
      include: {
        relOrganization: {
          include: {
            relLogo: {
              include: {
                relUploader: { include: { linkedPreferences: true } };
              };
            };
          };
        };
      };
    }>
  >;

  constructor(partial: Partial<User>) {
    Object.assign(this, partial);

    this.name = new UserName(this.firstName, this.lastName);
    this.contacts = new UserContacts(this.email, this.phone, this.linkedin);
    this.avatar = this.relAvatar ? new AssetEntity(this.relAvatar) : null;

    if (!this.linkedPreferences)
      throw new Error('User preference not provided.');
    this.preferences = new UserPreferenceEntity(this.linkedPreferences);
    this.organizations =
      this.linkedMemberships?.map((o) => new UserOrganizationEntity(o)) ?? [];
  }
}
