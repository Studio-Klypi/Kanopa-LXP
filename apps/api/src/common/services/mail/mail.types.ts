import type { Transporter } from 'nodemailer';
import type { Language } from '@prisma/client';

export enum MailTransporterName {
  NoReply = 'noReply',
  Assistant = 'assistant',
}

export interface MailSendOptions {
  to: string | string[];
  template: string;
  layout?: string;
  context?: Record<string, unknown>;
  accentColor?: string;
  transporter?: MailTransporterName | Transporter;
  locale?: Language;
}
