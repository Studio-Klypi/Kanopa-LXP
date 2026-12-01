import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { Language } from '@prisma/client';
import { CreateUserDto } from './create-user.dto';

const VALID_PAYLOAD = {
  firstName: 'Loïc',
  lastName: 'Maes',
  email: 'USER@Example.com',
};

async function validateDto(payload: Record<string, unknown>) {
  const dto = plainToInstance(CreateUserDto, payload);
  return validate(dto);
}

describe('CreateUserDto', () => {
  it('accepts a minimal valid payload', async () => {
    const errors = await validateDto(VALID_PAYLOAD);
    expect(errors).toHaveLength(0);
  });

  it('trims and lowercases the email', () => {
    const dto = plainToInstance(CreateUserDto, VALID_PAYLOAD);
    expect(dto.email).toBe('user@example.com');
  });

  it.each(['firstName', 'lastName'])('requires %s', async (field) => {
    const errors = await validateDto({ ...VALID_PAYLOAD, [field]: '' });
    expect(errors.some((error) => error.property === field)).toBe(true);
  });

  it('rejects an invalid email', async () => {
    const errors = await validateDto({
      ...VALID_PAYLOAD,
      email: 'not-an-email',
    });
    expect(errors.some((error) => error.property === 'email')).toBe(true);
  });

  it('accepts a supported language', async () => {
    const errors = await validateDto({ ...VALID_PAYLOAD, lang: Language.en });
    expect(errors).toHaveLength(0);
  });

  it('rejects an unsupported language', async () => {
    const errors = await validateDto({ ...VALID_PAYLOAD, lang: 'klingon' });
    expect(errors.some((error) => error.property === 'lang')).toBe(true);
  });

  it('accepts a valid IANA timezone', async () => {
    const errors = await validateDto({
      ...VALID_PAYLOAD,
      timezone: 'Europe/Paris',
    });
    expect(errors).toHaveLength(0);
  });

  it('rejects an invalid timezone', async () => {
    const errors = await validateDto({
      ...VALID_PAYLOAD,
      timezone: 'Not/A/Zone',
    });
    expect(errors.some((error) => error.property === 'timezone')).toBe(true);
  });

  it('accepts a well-formed invitation code', async () => {
    const errors = await validateDto({
      ...VALID_PAYLOAD,
      invitationCode: 'ABC-DEF',
    });
    expect(errors).toHaveLength(0);
  });

  it('rejects a malformed invitation code', async () => {
    const errors = await validateDto({
      ...VALID_PAYLOAD,
      invitationCode: 'abc123',
    });
    expect(
      errors.some((error) => error.property === 'invitationCode'),
    ).toBe(true);
  });
});
