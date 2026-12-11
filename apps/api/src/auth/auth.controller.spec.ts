import { Test, TestingModule } from '@nestjs/testing';
import type { Request, Response } from 'express';
import type { Session } from '@prisma/client';
import { AuthController } from './auth.controller';
import { AuthService } from './auth.service';

function buildRequest(overrides: Partial<Request> = {}): Request {
  return { ...overrides } as unknown as Request;
}

function buildResponse(): Response {
  return { cookie: jest.fn(), clearCookie: jest.fn() } as unknown as Response;
}

describe('AuthController', () => {
  let controller: AuthController;
  let authService: {
    signup: jest.Mock;
    verify: jest.Mock;
    login: jest.Mock;
    logout: jest.Mock;
    requestResetToken: jest.Mock;
    resetPassword: jest.Mock;
  };

  beforeEach(async () => {
    authService = {
      signup: jest.fn(),
      verify: jest.fn(),
      login: jest.fn(),
      logout: jest.fn(),
      requestResetToken: jest.fn(),
      resetPassword: jest.fn(),
    };

    const module: TestingModule = await Test.createTestingModule({
      controllers: [AuthController],
      providers: [{ provide: AuthService, useValue: authService }],
    }).compile();

    controller = module.get<AuthController>(AuthController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });

  describe('me', () => {
    it('wraps the authenticated user from the request context', () => {
      const user = { id: 'user-1' };
      const req = buildRequest({ ctx: { user } } as any);

      const result = controller.me(req);

      expect(result.data).toBe(user);
    });
  });

  describe('signup', () => {
    it('delegates to AuthService.signup', async () => {
      const body = { email: 'user@example.com' };
      const req = buildRequest();
      authService.signup.mockResolvedValue('signup-result');

      const result = await controller.signup(body as any, req);

      expect(authService.signup).toHaveBeenCalledWith(body, req);
      expect(result).toBe('signup-result');
    });
  });

  describe('verify', () => {
    it('delegates to AuthService.verify', async () => {
      const body = { token: 'abc', password: 'Str0ng!Pass' };
      const req = buildRequest();
      const res = buildResponse();
      authService.verify.mockResolvedValue('verify-result');

      const result = await controller.verify(body as any, req, res);

      expect(authService.verify).toHaveBeenCalledWith(body, req, res);
      expect(result).toBe('verify-result');
    });
  });

  describe('login', () => {
    it('delegates to AuthService.login', async () => {
      const body = { email: 'user@example.com', password: 'Str0ng!Pass' };
      const req = buildRequest();
      const res = buildResponse();
      authService.login.mockResolvedValue('login-result');

      const result = await controller.login(body as any, req, res);

      expect(authService.login).toHaveBeenCalledWith(body, req, res);
      expect(result).toBe('login-result');
    });
  });

  describe('logout', () => {
    it('delegates to AuthService.logout with the active session', async () => {
      const session = { id: 'session-1', userId: 'user-1' } as Session;
      const body = { all: true };
      const res = buildResponse();
      authService.logout.mockResolvedValue(undefined);

      const result = await controller.logout(session, body as any, res);

      expect(authService.logout).toHaveBeenCalledWith(session, body, res);
      expect(result).toBeUndefined();
    });
  });

  describe('forgotPassword', () => {
    it('delegates to AuthService.requestResetToken', async () => {
      const body = { email: 'user@example.com' };
      const req = buildRequest();
      authService.requestResetToken.mockResolvedValue(undefined);

      const result = await controller.forgotPassword(body as any, req);

      expect(authService.requestResetToken).toHaveBeenCalledWith(body, req);
      expect(result).toBeUndefined();
    });
  });

  describe('resetPassword', () => {
    it('delegates to AuthService.resetPassword', async () => {
      const body = { token: 'abc', password: 'NewStr0ng!Pass' };
      const req = buildRequest();
      authService.resetPassword.mockResolvedValue(undefined);

      const result = await controller.resetPassword(body as any, req);

      expect(authService.resetPassword).toHaveBeenCalledWith(body, req);
      expect(result).toBeUndefined();
    });
  });
});
