import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { LoginDto } from './login.dto';

const VALID_PAYLOAD = {
  email: 'user@example.com',
  password: 'Str0ng!Pass',
};

async function validateDto(payload: Record<string, unknown>) {
  const dto = plainToInstance(LoginDto, payload);
  return validate(dto);
}

describe('LoginDto', () => {
  it('accepts a minimal valid payload', async () => {
    const errors = await validateDto(VALID_PAYLOAD);
    expect(errors).toHaveLength(0);
  });

  it('rejects an invalid email', async () => {
    const errors = await validateDto({
      ...VALID_PAYLOAD,
      email: 'not-an-email',
    });
    expect(errors.some((error) => error.property === 'email')).toBe(true);
  });

  it('requires a password matching the strength policy', async () => {
    const errors = await validateDto({ ...VALID_PAYLOAD, password: 'weak' });
    expect(errors.some((error) => error.property === 'password')).toBe(true);
  });

  it('accepts an optional "keep" boolean', async () => {
    const errors = await validateDto({ ...VALID_PAYLOAD, keep: true });
    expect(errors).toHaveLength(0);
  });

  it('rejects a non-boolean "keep"', async () => {
    const errors = await validateDto({ ...VALID_PAYLOAD, keep: 'yes' });
    expect(errors.some((error) => error.property === 'keep')).toBe(true);
  });
});
