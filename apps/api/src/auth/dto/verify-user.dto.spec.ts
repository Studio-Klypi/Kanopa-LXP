import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { VerifyUserDto } from './verify-user.dto';

const VALID_PAYLOAD = {
  token: 'user-1.token-1.secret',
  password: 'Str0ng!Pass',
};

async function validateDto(payload: Record<string, unknown>) {
  const dto = plainToInstance(VerifyUserDto, payload);
  return validate(dto);
}

describe('VerifyUserDto', () => {
  it('accepts a minimal valid payload', async () => {
    const errors = await validateDto(VALID_PAYLOAD);
    expect(errors).toHaveLength(0);
  });

  it('requires a token', async () => {
    const errors = await validateDto({ ...VALID_PAYLOAD, token: '' });
    expect(errors.some((error) => error.property === 'token')).toBe(true);
  });

  it('requires a password matching the strength policy', async () => {
    const errors = await validateDto({ ...VALID_PAYLOAD, password: 'weak' });
    expect(errors.some((error) => error.property === 'password')).toBe(true);
  });

  it('accepts optional firstName/lastName when provided', async () => {
    const errors = await validateDto({
      ...VALID_PAYLOAD,
      firstName: 'Loïc',
      lastName: 'Maes',
    });
    expect(errors).toHaveLength(0);
  });

  it('rejects an empty firstName when provided', async () => {
    const errors = await validateDto({ ...VALID_PAYLOAD, firstName: '' });
    expect(errors.some((error) => error.property === 'firstName')).toBe(true);
  });
});
