import {
  ConflictException,
  Injectable,
  InternalServerErrorException,
  Logger,
  NotFoundException,
  UnprocessableEntityException,
} from '@nestjs/common';
import { DatabaseService } from '../../common/database/database.service';
import { CreateProgramDto } from './dto/create-program.dto';
import {
  ApiResponse,
  Language,
  List,
  StringUtils,
  Translation,
  TranslationUtils,
} from '@kanopa/types';
import {
  Language as DbLanguage,
  Prisma,
  ProgramVersionState,
} from '@prisma/client';
import { ProgramEntity } from '../../common/entities/program/program.entities';
import { PROGRAM_INCLUDES } from '../../common/constants/program/program.constants';
import { OrganizationEntity } from '../../common/entities/organization/organization.entity';
import { ProgramFilters } from '../../common/filters/programs/program.filters';

@Injectable()
export class DetailsService {
  private readonly logger = new Logger(DetailsService.name);

  constructor(private readonly db: DatabaseService) {}

  private async slugExists(
    organizationId: string,
    slug: string,
  ): Promise<boolean> {
    return !!(await this.db.program.findUnique({
      where: {
        organizationId_slug: {
          organizationId,
          slug,
        },
      },
    }));
  }
  private async generateSlug(
    organizationId: string,
    title: Translation,
    lang: DbLanguage | Language,
    attempt: number = 0,
    oldSlug?: string,
  ): Promise<string> {
    const availableLanguages = Object.keys(title).filter(
      (key) =>
        TranslationUtils.isLanguage(key) && (title[key]?.length ?? 0) > 0,
    );

    const base = availableLanguages.includes(lang)
      ? title[lang]!
      : availableLanguages[0];
    const slug = StringUtils.toSlug(
      `${base}${attempt > 0 ? `-${attempt}` : ''}`,
    );
    if (slug === oldSlug) return slug;
    if (await this.slugExists(organizationId, slug))
      return await this.generateSlug(organizationId, title, lang, attempt + 1);
    return slug;
  }
  private async exists(
    organizationId: string,
    programId: string,
  ): Promise<boolean> {
    return !!(await this.db.program.findUnique({
      where: {
        id_organizationId: {
          id: programId,
          organizationId,
        },
      },
    }));
  }

  async getList(organizationId: string, filters: ProgramFilters) {
    const programs = await this.db.program.findMany({
      where: {
        organizationId,
        ...(filters.status && { status: filters.status }),
      },
      include: {
        ...PROGRAM_INCLUDES,
      },
    });

    return new ApiResponse(
      programs.map((program) => new ProgramEntity(program)),
    );
  }

  async get(organizationId: string, programId: string) {
    if (!(await this.exists(organizationId, programId)))
      throw new NotFoundException('Program not found.');

    try {
      const program = await this.db.program.findUniqueOrThrow({
        where: {
          id_organizationId: {
            id: programId,
            organizationId,
          },
        },
        include: {
          ...PROGRAM_INCLUDES,
        },
      });

      return new ApiResponse(new ProgramEntity(program));
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError) {
        if (e.code === 'P2025')
          throw new NotFoundException('Program not found.');
      }

      this.logger.error(e);
      throw new InternalServerErrorException(
        'Unable to recover program. (internal error)',
      );
    }
  }

  async create(
    userId: string,
    organization: OrganizationEntity,
    dto: CreateProgramDto,
  ) {
    const missingTranslations = TranslationUtils.findIncompleteLanguages(
      dto,
      ['title', 'description'],
      [],
    );
    if (missingTranslations.size > 0) {
      this.logger.debug('Missing translations: %o', missingTranslations);
      throw new UnprocessableEntityException({
        message: 'Missing translations.',
        error: TranslationUtils.verbose(missingTranslations),
      });
    }
    const languages = Object.keys(dto.title).filter(
      (key) =>
        TranslationUtils.isLanguage(key) && dto.title[key]?.trim().length,
    ) as List<DbLanguage>;

    const slug = await this.generateSlug(
      organization.id,
      dto.title,
      organization.defaultLanguage,
    );

    try {
      const tempProgram = await this.db.program.create({
        data: {
          organizationId: organization.id,
          slug,
          ...dto,
          createdById: userId,
        },
      });
      const program = await this.db.program.update({
        where: {
          id_organizationId: {
            id: tempProgram.id,
            organizationId: organization.id,
          },
        },
        data: {
          relDraftVersion: {
            create: {
              programId: tempProgram.id,
              organizationId: organization.id,
              languages,
            },
          },
        },
        include: {
          ...PROGRAM_INCLUDES,
        },
      });

      return new ApiResponse(new ProgramEntity(program));
    } catch (e) {
      if (e instanceof Prisma.PrismaClientKnownRequestError) {
        if (e.code === 'P2002')
          throw new ConflictException('Slug already exists.');
      }

      this.logger.error(e);
      throw new InternalServerErrorException(
        'Unable to create program. (internal error)',
      );
    }
  }

  async update(
    organization: OrganizationEntity,
    programId: string,
    dto: CreateProgramDto,
  ) {
    if (!(await this.exists(organization.id, programId)))
      throw new NotFoundException('Program not found.');

    const missingTranslations = TranslationUtils.findIncompleteLanguages(
      dto,
      ['title', 'description'],
      [],
    );
    if (missingTranslations.size > 0) {
      this.logger.debug('Missing translations: %o', missingTranslations);
      throw new UnprocessableEntityException({
        message: 'Missing translations.',
        error: TranslationUtils.verbose(missingTranslations),
      });
    }

    try {
      const oldProgram = await this.db.program.findUniqueOrThrow({
        where: {
          id_organizationId: {
            id: programId,
            organizationId: organization.id,
          },
        },
      });

      // Several versions can be published and in use at once (different
      // cohorts on different versions) — not just the latest one pointed to
      // by publishedVersionId, so we union the languages of every published
      // version rather than reading a single one.
      // TODO: once cohorts exist, only enforce this when a published
      // version has an active cohort (no point blocking a regression on a
      // published version nobody is actually enrolled in).
      const publishedVersions = await this.db.programVersion.findMany({
        where: {
          programId,
          organizationId: organization.id,
          state: ProgramVersionState.published,
        },
        select: {
          languages: true,
        },
      });
      if (publishedVersions.length > 0) {
        const protectedLanguages = [
          ...new Set(publishedVersions.flatMap((version) => version.languages)),
        ] as List<Language>;

        const regressedFields = (['title', 'description'] as const).filter(
          (field) =>
            TranslationUtils.hasRegression(protectedLanguages, dto[field]),
        );
        if (regressedFields.length > 0) {
          this.logger.debug('Language regression on: %o', regressedFields);
          throw new UnprocessableEntityException({
            message: 'Language regression detected.',
            error: `Removing a configured language is not allowed for: ${regressedFields.join(', ')}.`,
          });
        }
      }

      const slug = await this.generateSlug(
        organization.id,
        dto.title,
        organization.defaultLanguage,
        0,
        oldProgram.slug,
      );

      const program = await this.db.program.update({
        where: {
          id_organizationId: {
            id: programId,
            organizationId: organization.id,
          },
        },
        data: {
          slug,
          ...dto,
        },
        include: {
          ...PROGRAM_INCLUDES,
        },
      });

      return new ApiResponse(new ProgramEntity(program));
    } catch (e) {
      if (e instanceof UnprocessableEntityException) throw e;
      if (e instanceof Prisma.PrismaClientKnownRequestError) {
        if (e.code === 'P2002')
          throw new ConflictException('Slug already exists.');
        if (e.code === 'P2025')
          throw new NotFoundException('Program not found.');
      }

      this.logger.error(e);
      throw new InternalServerErrorException(
        'Unable to update program. (internal error)',
      );
    }
  }
}
