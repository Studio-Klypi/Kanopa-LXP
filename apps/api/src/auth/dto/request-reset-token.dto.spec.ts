import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { RequestResetTokenDto } from './request-reset-token.dto';

async function validateDto(payload: Record<string, unknown>) {
  const dto = plainToInstance(RequestResetTokenDto, payload);
  return validate(dto);
}

describe('RequestResetTokenDto', () => {
  it('accepts a valid email', async () => {
    const errors = await validateDto({ email: 'user@example.com' });
    expect(errors).toHaveLength(0);
  });

  it('rejects an invalid email', async () => {
    const errors = await validateDto({ email: 'not-an-email' });
    expect(errors.some((error) => error.property === 'email')).toBe(true);
  });

  it('requires an email', async () => {
    const errors = await validateDto({});
    expect(errors.some((error) => error.property === 'email')).toBe(true);
  });
});
