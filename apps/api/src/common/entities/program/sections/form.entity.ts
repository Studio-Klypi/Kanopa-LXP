import { ApiProperty } from '@nestjs/swagger';
import { FormFieldScaleTemplate, FormFieldType, Prisma } from '@prisma/client';
import type { List, Nullable } from '@kanopa/types';
import { Exclude } from 'class-transformer';
import { TranslationEntity } from '../../translation.entity';

export class FormFieldOptionEntity {
  @ApiProperty() id: string;
  @ApiProperty() lineageId: string;
  @ApiProperty() position: number;
  @ApiProperty({ type: TranslationEntity }) label: TranslationEntity;
  @ApiProperty() updatedAt: Date;

  constructor(partial: Prisma.FormFieldOptionGetPayload<object>) {
    Object.assign(this, partial);

    this.label = new TranslationEntity(partial.label);
  }
}

export class FormFieldEntity {
  @ApiProperty() id: string;
  @ApiProperty() lineageId: string;
  @ApiProperty() position: number;
  @ApiProperty({ enum: FormFieldType }) type: FormFieldType;
  @ApiProperty({ type: TranslationEntity }) label: TranslationEntity;
  @ApiProperty({ type: TranslationEntity, nullable: true })
  help: Nullable<TranslationEntity>;
  @ApiProperty() required: boolean;
  @ApiProperty({ type: Number, nullable: true }) scaleMin: Nullable<number>;
  @ApiProperty({ type: Number, nullable: true }) scaleMax: Nullable<number>;
  @ApiProperty({ type: TranslationEntity, nullable: true })
  scaleMinLabel: Nullable<TranslationEntity>;
  @ApiProperty({ type: TranslationEntity, nullable: true })
  scaleMaxLabel: Nullable<TranslationEntity>;
  @ApiProperty({ enum: FormFieldScaleTemplate, nullable: true })
  scaleTemplate: Nullable<FormFieldScaleTemplate>;
  @ApiProperty({ type: Number, nullable: true }) numberMin: Nullable<number>;
  @ApiProperty({ type: Number, nullable: true }) numberMax: Nullable<number>;
  @ApiProperty() updatedAt: Date;

  @ApiProperty({ type: FormFieldOptionEntity, isArray: true })
  options: List<FormFieldOptionEntity>;

  @Exclude() linkedOptions: List<Prisma.FormFieldOptionGetPayload<object>>;

  constructor(
    partial: Prisma.FormFieldGetPayload<{
      include: {
        linkedOptions: true;
      };
    }>,
  ) {
    Object.assign(this, partial);

    this.label = new TranslationEntity(partial.label);
    this.help = partial.help ? new TranslationEntity(partial.help) : null;
    this.scaleMinLabel = partial.scaleMinLabel
      ? new TranslationEntity(partial.scaleMinLabel)
      : null;
    this.scaleMaxLabel = partial.scaleMaxLabel
      ? new TranslationEntity(partial.scaleMaxLabel)
      : null;
    this.options = this.linkedOptions.map(
      (option) => new FormFieldOptionEntity(option),
    );
  }
}

export class FormPageEntity {
  @ApiProperty() id: string;
  @ApiProperty() lineageId: string;
  @ApiProperty() position: number;
  @ApiProperty({ type: TranslationEntity, nullable: true })
  title: Nullable<TranslationEntity>;
  @ApiProperty({ type: TranslationEntity, nullable: true })
  description: Nullable<TranslationEntity>;
  @ApiProperty() updatedAt: Date;

  @ApiProperty({ type: FormFieldEntity, isArray: true })
  fields: List<FormFieldEntity>;

  @Exclude() linkedFields: List<
    Prisma.FormFieldGetPayload<{
      include: {
        linkedOptions: true;
      };
    }>
  >;

  constructor(
    partial: Prisma.FormPageGetPayload<{
      include: {
        linkedFields: {
          include: {
            linkedOptions: true;
          };
        };
      };
    }>,
  ) {
    Object.assign(this, partial);

    this.title = partial.title ? new TranslationEntity(partial.title) : null;
    this.description = partial.description
      ? new TranslationEntity(partial.description)
      : null;
    this.fields = this.linkedFields.map((field) => new FormFieldEntity(field));
  }
}

export class SectionFormEntity {
  @ApiProperty({ type: TranslationEntity, nullable: true })
  intro: Nullable<TranslationEntity>;
  @ApiProperty() allowEdit: boolean;
  @ApiProperty() updatedAt: Date;

  @ApiProperty({ type: FormPageEntity, isArray: true })
  pages: List<FormPageEntity>;

  @Exclude() linkedPages: List<
    Prisma.FormPageGetPayload<{
      include: {
        linkedFields: {
          include: {
            linkedOptions: true;
          };
        };
      };
    }>
  >;

  constructor(
    partial: Prisma.SectionFormGetPayload<{
      include: {
        linkedPages: {
          include: {
            linkedFields: {
              include: {
                linkedOptions: true;
              };
            };
          };
        };
      };
    }>,
  ) {
    Object.assign(this, partial);

    this.intro = partial.intro ? new TranslationEntity(partial.intro) : null;
    this.pages = this.linkedPages.map((page) => new FormPageEntity(page));
  }
}
