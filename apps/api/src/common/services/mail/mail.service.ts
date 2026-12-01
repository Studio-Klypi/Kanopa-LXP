import { Injectable, Logger } from '@nestjs/common';
import { createTransport } from 'nodemailer';
import type { Transporter } from 'nodemailer';
import Handlebars from 'handlebars';
import { readFileSync } from 'node:fs';
import { join } from 'node:path';
import { Language } from '@prisma/client';
import { MailSendOptions, MailTransporterName } from './mail.types';

const DEFAULT_ACCENT_COLOR = '#1159a2';
const TEMPLATES_DIR = join(__dirname, 'templates');
const I18N_DIR = join(__dirname, 'i18n');

type Dictionary = Record<string, Record<string, string>>;

@Injectable()
export class MailService {
  private readonly logger = new Logger(MailService.name);
  private readonly compiled = new Map<string, HandlebarsTemplateDelegate>();
  private readonly dictionaries = new Map<Language, Dictionary>();
  private readonly transporters: Record<MailTransporterName, Transporter>;

  constructor() {
    this.transporters = {
      [MailTransporterName.NoReply]: this.buildTransporter('NOREPLY'),
      [MailTransporterName.Assistant]: this.buildTransporter('ASSISTANT'),
    };
  }

  private buildTransporter(prefix: 'NOREPLY' | 'ASSISTANT'): Transporter {
    const host = process.env[`MAIL_${prefix}_HOST`];
    const port = Number(process.env[`MAIL_${prefix}_PORT`]);
    const secure = process.env[`MAIL_${prefix}_SECURE`] === 'true';
    const user = process.env[`MAIL_${prefix}_USER`];
    const pass = process.env[`MAIL_${prefix}_PASSWORD`];
    const fromName = process.env[`MAIL_${prefix}_FROM_NAME`];

    return createTransport(
      { host, port, secure, auth: { user, pass } },
      { from: `"${fromName}" <${user}>` },
    );
  }

  private compileFile(filePath: string): HandlebarsTemplateDelegate {
    const cached = this.compiled.get(filePath);
    if (cached) return cached;

    const source = readFileSync(filePath, 'utf-8');
    const template = Handlebars.compile(source);
    this.compiled.set(filePath, template);

    return template;
  }

  private compileString(cacheKey: string, source: string): HandlebarsTemplateDelegate {
    const cached = this.compiled.get(cacheKey);
    if (cached) return cached;

    const template = Handlebars.compile(source);
    this.compiled.set(cacheKey, template);

    return template;
  }

  private readJsonFile(filePath: string): Dictionary {
    try {
      return JSON.parse(readFileSync(filePath, 'utf-8'));
    } catch {
      return {};
    }
  }

  private loadDictionary(locale: Language): Dictionary {
    const cached = this.dictionaries.get(locale);
    if (cached) return cached;

    const fr = this.readJsonFile(join(I18N_DIR, `${Language.fr}.json`));
    const override =
      locale === Language.fr
        ? {}
        : this.readJsonFile(join(I18N_DIR, `${locale}.json`));

    const merged: Dictionary = {};
    for (const section of new Set([
      ...Object.keys(fr),
      ...Object.keys(override),
    ])) {
      merged[section] = { ...fr[section], ...override[section] };
    }

    this.dictionaries.set(locale, merged);
    return merged;
  }

  private resolveStrings(
    template: string,
    locale: Language,
    context: Record<string, unknown>,
  ): Record<string, Handlebars.SafeString> {
    const dictionary = this.loadDictionary(locale);
    const section = { ...dictionary.common, ...dictionary[template] };

    const resolved: Record<string, Handlebars.SafeString> = {};
    for (const [key, raw] of Object.entries(section)) {
      const compiledString = this.compileString(
        `i18n:${locale}:${template}:${key}`,
        raw,
      );
      resolved[key] = new Handlebars.SafeString(compiledString(context));
    }

    return resolved;
  }

  private render(
    template: string,
    layout: string,
    context: Record<string, unknown>,
  ): string {
    const view = this.compileFile(
      join(TEMPLATES_DIR, 'views', `${template}.hbs`),
    );
    const body = view(context);

    const layoutFn = this.compileFile(
      join(TEMPLATES_DIR, 'layouts', `${layout}.hbs`),
    );

    return layoutFn({ ...context, body: new Handlebars.SafeString(body) });
  }

  private resolveTransporter(
    input: MailTransporterName | Transporter = MailTransporterName.NoReply,
  ): Transporter {
    if (typeof input === 'string') return this.transporters[input];
    return input;
  }

  async send(options: MailSendOptions): Promise<void> {
    const locale = options.locale ?? Language.fr;
    const baseContext = options.context ?? {};

    const strings = this.resolveStrings(options.template, locale, baseContext);
    const subject = strings.subject?.toString() ?? '';

    const accentColor =
      options.accentColor ||
      process.env.MAIL_PLATFORM_ACCENT_COLOR ||
      DEFAULT_ACCENT_COLOR;

    const html = this.render(options.template, options.layout ?? 'default', {
      ...baseContext,
      ...strings,
      accentColor,
      locale,
      year: new Date().getFullYear(),
    });

    const transporter = this.resolveTransporter(options.transporter);

    await transporter.sendMail({
      to: options.to,
      subject,
      html,
    });

    this.logger.log(`Mail "${options.template}" sent to ${options.to}`);
  }
}
