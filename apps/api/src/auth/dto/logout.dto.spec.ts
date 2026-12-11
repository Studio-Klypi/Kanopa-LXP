import { plainToInstance } from 'class-transformer';
import { validate } from 'class-validator';
import { LogoutDto } from './logout.dto';

async function validateDto(payload: Record<string, unknown>) {
  const dto = plainToInstance(LogoutDto, payload);
  return validate(dto);
}

describe('LogoutDto', () => {
  it('accepts an empty payload', async () => {
    const errors = await validateDto({});
    expect(errors).toHaveLength(0);
  });

  it('accepts a boolean "all"', async () => {
    const errors = await validateDto({ all: true });
    expect(errors).toHaveLength(0);
  });

  it('rejects a non-boolean "all"', async () => {
    const errors = await validateDto({ all: 'everything' });
    expect(errors.some((error) => error.property === 'all')).toBe(true);
  });
});
