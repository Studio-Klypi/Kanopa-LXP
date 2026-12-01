import { Test, TestingModule } from '@nestjs/testing';
import { createTransport } from 'nodemailer';
import type { Transporter } from 'nodemailer';
import { Language } from '@prisma/client';
import { MailService } from './mail.service';
import { MailTransporterName } from './mail.types';

jest.mock('nodemailer', () => ({
  createTransport: jest.fn(),
}));

describe('MailService', () => {
  let service: MailService;

  const createMock = createTransport as jest.Mock;

  const transporters = () =>
    createMock.mock.results.map((result) => result.value) as Array<{
      sendMail: jest.Mock;
    }>;

  beforeEach(async () => {
    createMock.mockClear();
    createMock.mockImplementation(() => ({
      sendMail: jest.fn().mockResolvedValue(undefined),
    }));

    process.env.MAIL_NOREPLY_HOST = 'smtp.noreply.test';
    process.env.MAIL_NOREPLY_PORT = '587';
    process.env.MAIL_NOREPLY_SECURE = 'false';
    process.env.MAIL_NOREPLY_USER = 'noreply@kanopa.test';
    process.env.MAIL_NOREPLY_PASSWORD = 'secret';
    process.env.MAIL_NOREPLY_FROM_NAME = 'Kanopa';

    process.env.MAIL_ASSISTANT_HOST = 'smtp.assistant.test';
    process.env.MAIL_ASSISTANT_PORT = '587';
    process.env.MAIL_ASSISTANT_SECURE = 'false';
    process.env.MAIL_ASSISTANT_USER = 'assistant@kanopa.test';
    process.env.MAIL_ASSISTANT_PASSWORD = 'secret';
    process.env.MAIL_ASSISTANT_FROM_NAME = 'Kanopa Assistant';

    delete process.env.MAIL_PLATFORM_ACCENT_COLOR;

    const module: TestingModule = await Test.createTestingModule({
      providers: [MailService],
    }).compile();

    service = module.get<MailService>(MailService);
  });

  it('should be defined', () => {
    expect(service).toBeDefined();
  });

  it('builds the NoReply and Assistant transporters with their own "from" defaults', () => {
    expect(createMock).toHaveBeenCalledWith(
      expect.objectContaining({ host: 'smtp.noreply.test' }),
      { from: '"Kanopa" <noreply@kanopa.test>' },
    );
    expect(createMock).toHaveBeenCalledWith(
      expect.objectContaining({ host: 'smtp.assistant.test' }),
      { from: '"Kanopa Assistant" <assistant@kanopa.test>' },
    );
  });

  it('resolves subject and body in French by default and sends through NoReply', async () => {
    await service.send({
      to: 'user@example.com',
      template: 'password-reset',
      context: {
        firstName: 'Loïc',
        resetUrl: 'https://kanopa.app/reset/token',
        expiresInMinutes: 30,
      },
    });

    const [noReply, assistant] = transporters();

    expect(noReply.sendMail).toHaveBeenCalledTimes(1);
    expect(assistant.sendMail).not.toHaveBeenCalled();

    const [{ to, subject, html, from }] = noReply.sendMail.mock.calls[0];
    expect(to).toBe('user@example.com');
    expect(subject).toBe('Réinitialisation de votre mot de passe');
    expect(from).toBeUndefined();
    expect(html).toContain('https://kanopa.app/reset/token');
    expect(html).toContain('Bonjour Loïc,');
  });

  it('falls back to French when the requested locale has no translations yet', async () => {
    await service.send({
      to: 'user@example.com',
      template: 'email-verification',
      locale: Language.en,
      context: {
        firstName: 'Jane',
        verificationUrl: 'https://kanopa.app/verify/token',
        expiresInMinutes: 15,
      },
    });

    const [noReply] = transporters();
    const [{ subject, html }] = noReply.sendMail.mock.calls[0];

    expect(subject).toBe('Vérifiez votre adresse email');
    expect(html).toContain('Bonjour Jane,');
    expect(html).toContain('lang="en"');
  });

  it('falls back to the default platform accent color when none is provided', async () => {
    await service.send({
      to: 'user@example.com',
      template: 'password-reset',
      context: { resetUrl: 'https://kanopa.app/reset/token' },
    });

    const [noReply] = transporters();
    const [{ html }] = noReply.sendMail.mock.calls[0];
    expect(html).toContain('#1159a2');
  });

  it('uses a custom accent color when provided (organization context)', async () => {
    await service.send({
      to: 'user@example.com',
      template: 'password-reset',
      context: { resetUrl: 'https://kanopa.app/reset/token' },
      accentColor: '#ff6600',
    });

    const [noReply] = transporters();
    const [{ html }] = noReply.sendMail.mock.calls[0];
    expect(html).toContain('#ff6600');
    expect(html).not.toContain('#1159a2');
  });

  it('uses the Assistant transporter when explicitly selected', async () => {
    await service.send({
      to: 'user@example.com',
      template: 'email-verification',
      context: { verificationUrl: 'https://kanopa.app/verify/token' },
      transporter: MailTransporterName.Assistant,
    });

    const [noReply, assistant] = transporters();
    expect(assistant.sendMail).toHaveBeenCalledTimes(1);
    expect(noReply.sendMail).not.toHaveBeenCalled();
  });

  it('uses a custom nodemailer Transporter passed directly, without touching its "from"', async () => {
    const sendMail = jest.fn().mockResolvedValue(undefined);
    const custom = { sendMail } as unknown as Transporter;

    await service.send({
      to: 'user@example.com',
      template: 'email-change',
      context: {
        newEmail: 'new@example.com',
        confirmationUrl: 'https://kanopa.app/confirm/token',
      },
      transporter: custom,
    });

    expect(sendMail).toHaveBeenCalledTimes(1);
    const [options] = sendMail.mock.calls[0];
    expect(options).not.toHaveProperty('from');
  });

  it('interpolates translation placeholders and keeps intentional inline HTML unescaped', async () => {
    await service.send({
      to: 'user@example.com',
      template: 'email-change',
      context: {
        newEmail: 'new@example.com',
        confirmationUrl: 'https://kanopa.app/confirm/token',
      },
    });

    const [noReply] = transporters();
    const [{ html }] = noReply.sendMail.mock.calls[0];
    expect(html).toContain('<strong>new@example.com</strong>');
  });

  describe('account lifecycle templates', () => {
    const cases: Array<{
      template: string;
      context: Record<string, unknown>;
      expectedSubject: string;
    }> = [
      {
        template: 'account-created',
        context: {
          firstName: 'Loïc',
          verificationUrl: 'https://kanopa.app/verify/token',
          expiresInMinutes: 60,
          browser: 'Chrome',
          os: 'macOS',
          date: '25/11/2026 10:00',
          ip: '203.0.113.42',
        },
        expectedSubject: 'Bienvenue sur Kanopa',
      },
      {
        template: 'signup-attempt-unverified',
        context: {
          firstName: 'Loïc',
          verificationUrl: 'https://kanopa.app/verify/token',
          expiresInMinutes: 60,
          browser: 'Chrome',
          os: 'macOS',
          date: '25/11/2026 10:00',
          ip: '203.0.113.42',
        },
        expectedSubject: 'Nouvelle tentative de création de compte',
      },
      {
        template: 'account-already-exists',
        context: {
          firstName: 'Loïc',
          loginUrl: 'https://kanopa.app/login',
        },
        expectedSubject: 'Un compte existe déjà',
      },
      {
        template: 'email-verified',
        context: {
          firstName: 'Loïc',
          browser: 'Chrome',
          os: 'macOS',
          date: '25/11/2026 10:00',
          ip: '203.0.113.42',
        },
        expectedSubject: 'Votre adresse email est vérifiée',
      },
      {
        template: 'password-changed',
        context: { firstName: 'Loïc' },
        expectedSubject: 'Votre mot de passe a été mis à jour',
      },
      {
        template: 'new-device-detected',
        context: {
          firstName: 'Loïc',
          browser: 'Chrome',
          os: 'macOS',
          date: '25/11/2026 10:00',
          ip: '203.0.113.42',
        },
        expectedSubject: 'Nouvel appareil détecté',
      },
      {
        template: 'email-change-requested',
        context: { firstName: 'Loïc', newEmail: 'new@example.com' },
        expectedSubject: "Demande de changement d'adresse email",
      },
      {
        template: 'email-changed',
        context: { firstName: 'Loïc', newEmail: 'new@example.com' },
        expectedSubject: 'Votre adresse email a été changée',
      },
    ];

    it.each(cases)(
      'renders "$template" without error and resolves its French subject',
      async ({ template, context, expectedSubject }) => {
        await service.send({ to: 'user@example.com', template, context });

        const [noReply] = transporters();
        const [{ subject, html }] = noReply.sendMail.mock.calls[0];

        expect(subject).toBe(expectedSubject);
        expect(html).toContain('Loïc');
      },
    );
  });
});
