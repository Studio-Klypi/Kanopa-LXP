import {
  BadRequestException,
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Patch,
  Post,
  Put,
  Query,
  Req,
  Res,
  UseGuards,
} from '@nestjs/common';
import type { Request, Response } from 'express';
import { AuthService } from './auth.service';
import { CreateUserDto } from './dto/create-user.dto';
import {
  ApiBadRequestResponse,
  ApiBody,
  ApiConflictResponse,
  ApiForbiddenResponse,
  ApiNotFoundResponse,
  ApiOperation,
  ApiQuery,
} from '@nestjs/swagger';
import { ApiResponse, App } from '@kanopa/types';
import { AppGuard } from '../common/guards/app.guard';
import { Throttle } from '@nestjs/throttler';
import { VerifyUserDto } from './dto/verify-user.dto';
import { AuthGuard } from '../common/guards/auth.guard';
import { LoginDto } from './dto/login.dto';
import { LogoutDto } from './dto/logout.dto';
import { ActiveSession } from '../common/decorators/active-session.decorator';
import { type Session, VerificationPurpose } from '@prisma/client';
import { RequestResetTokenDto } from './dto/request-reset-token.dto';
import { ResetPasswordDto } from './dto/reset-password.dto';
import { UpdateAccountDto } from './dto/update-account.dto';
import { UpdateAvatarDto } from './dto/update-avatar.dto';
import { ActiveUser } from '../common/decorators/active-user.decorator';
import { UserEntity } from '../common/entities/auth/user.entity';
import { UpdateThemeDto } from './dto/update-theme.dto';
import { UpdateLangDto } from './dto/update-lang.dto';
import { UpdateTimezoneDto } from './dto/update-timezone.dto';
import { UpdateNotificationsDto } from './dto/update-notifications.dto';
import { ChangePasswordDto } from './dto/change-password.dto';
import { ActiveDevice } from '../common/decorators/active-device.decorator';
import { DeviceEntity } from '../common/entities/auth/device.entity';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Get('me')
  @UseGuards(AuthGuard)
  @ApiOperation({ summary: 'Get me user' })
  me(@Req() req: Request) {
    return new ApiResponse(req.ctx.user!);
  }

  @Post('signup')
  @UseGuards(AppGuard.for(App.Auth))
  @Throttle({
    short: { limit: 1, ttl: 1_000 },
    default: { limit: 3, ttl: 60_000 },
  })
  @ApiOperation({ summary: 'Create account' })
  @ApiBody({ type: CreateUserDto })
  async signup(@Body() body: CreateUserDto, @Req() req: Request) {
    return this.authService.signup(body, req);
  }

  @Post('verify')
  @UseGuards(AppGuard.for(App.Auth))
  @Throttle({
    short: { limit: 1, ttl: 15_000 },
    default: { limit: 1, ttl: 86_400_000 },
  })
  @ApiOperation({ summary: 'Verify account' })
  @ApiBody({ type: VerifyUserDto })
  async verify(
    @Body() body: VerifyUserDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    return this.authService.verify(body, req, res);
  }

  @Post('login')
  @UseGuards(AppGuard.for(App.Auth))
  @Throttle({
    short: { limit: 1, ttl: 1_000 },
    default: { limit: 3, ttl: 60_000 },
  })
  @ApiOperation({ summary: 'Login' })
  @ApiBody({ type: LoginDto })
  @ApiBadRequestResponse({ description: 'Invalid credentials.' })
  async login(
    @Body() body: LoginDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    return this.authService.login(body, req, res);
  }

  @Delete('logout')
  @UseGuards(AuthGuard)
  @Throttle({
    short: { limit: 1, ttl: 1_000 },
    default: { limit: 3, ttl: 60_000 },
  })
  @ApiOperation({ summary: 'Logout' })
  @ApiBody({ type: LogoutDto })
  async logout(
    @ActiveSession() session: Session,
    @Body() body: LogoutDto,
    @Res({ passthrough: true }) res: Response,
  ) {
    return this.authService.logout(session, body, res);
  }

  @Post('forgot-password')
  @UseGuards(AppGuard.for(App.Auth))
  @ApiOperation({ summary: 'Forgot password' })
  @Throttle({
    short: { limit: 1, ttl: 1_000 },
    default: { limit: 3, ttl: 86_400_000 },
  })
  @ApiBody({ type: RequestResetTokenDto })
  async forgotPassword(
    @Body() body: RequestResetTokenDto,
    @Req() req: Request,
  ) {
    return this.authService.requestResetToken(body, req);
  }

  @Post('reset-password')
  @UseGuards(AppGuard.for(App.Auth))
  @ApiOperation({ summary: 'Reset password' })
  @Throttle({
    short: { limit: 1, ttl: 1_000 },
    default: { limit: 3, ttl: 86_400_000 },
  })
  @ApiBody({ type: ResetPasswordDto })
  async resetPassword(
    @Body() body: ResetPasswordDto,
    @Req() req: Request,
    @Res({ passthrough: true }) res: Response,
  ) {
    return this.authService.resetPassword(body, req, res);
  }

  @Get('token/inspect/:token')
  @UseGuards(AppGuard.for(App.Auth))
  @ApiOperation({ summary: 'Inspect token' })
  @ApiQuery({ name: 'p', enum: VerificationPurpose, required: false })
  @Throttle({
    short: { limit: 3, ttl: 1_000 },
    default: { limit: 5, ttl: 60_000 },
  })
  async inspectToken(
    @Param('token') token: string,
    @Query('p') purpose?: VerificationPurpose,
  ) {
    if (purpose && !Object.values(VerificationPurpose).includes(purpose))
      throw new BadRequestException('Invalid purpose.');
    return this.authService.inspectToken(token, purpose);
  }

  @Put('save')
  @UseGuards(
    AppGuard.for(App.Admin, App.Invitation, App.Shop, App.Learn),
    AuthGuard,
  )
  @ApiOperation({ summary: 'Save account details' })
  @ApiBody({ type: UpdateAccountDto })
  @ApiNotFoundResponse({ description: 'User not found.' })
  @ApiConflictResponse({ description: 'Email already exists.' })
  async saveAccountDetails(
    @ActiveUser() user: UserEntity,
    @Body() body: UpdateAccountDto,
  ) {
    return this.authService.saveAccountDetails(user.id, body);
  }

  @Patch('save/avatar')
  @UseGuards(
    AppGuard.for(App.Admin, App.Invitation, App.Shop, App.Learn),
    AuthGuard,
  )
  @ApiOperation({ summary: 'Update avatar' })
  @ApiBody({ type: UpdateAvatarDto })
  @ApiNotFoundResponse({ description: 'User not found.' })
  async saveAvatar(
    @ActiveUser() user: UserEntity,
    @Body() body: UpdateAvatarDto,
  ) {
    return this.authService.updateAvatar(user.id, body);
  }

  @Patch('save/theme')
  @UseGuards(
    AppGuard.for(App.Admin, App.Invitation, App.Shop, App.Learn),
    AuthGuard,
  )
  @ApiOperation({ summary: 'Update theme' })
  @ApiBody({ type: UpdateThemeDto })
  @ApiNotFoundResponse({ description: 'User not found.' })
  async saveTheme(
    @ActiveUser() user: UserEntity,
    @Body() body: UpdateThemeDto,
  ) {
    return this.authService.updateTheme(user.id, body);
  }

  @Patch('save/lang')
  @UseGuards(
    AppGuard.for(App.Admin, App.Invitation, App.Shop, App.Learn),
    AuthGuard,
  )
  @ApiOperation({ summary: 'Update language' })
  @ApiBody({ type: UpdateLangDto })
  @ApiNotFoundResponse({ description: 'User not found.' })
  async saveLang(@ActiveUser() user: UserEntity, @Body() body: UpdateLangDto) {
    return this.authService.updateLanguage(user.id, body);
  }

  @Patch('save/timezone')
  @UseGuards(
    AppGuard.for(App.Admin, App.Invitation, App.Shop, App.Learn),
    AuthGuard,
  )
  @ApiOperation({ summary: 'Update timezone' })
  @ApiBody({ type: UpdateTimezoneDto })
  @ApiNotFoundResponse({ description: 'User not found.' })
  async saveTimezone(
    @ActiveUser() user: UserEntity,
    @Body() body: UpdateTimezoneDto,
  ) {
    return this.authService.updateTimezone(user.id, body);
  }

  @Patch('save/notifications')
  @UseGuards(
    AppGuard.for(App.Admin, App.Invitation, App.Shop, App.Learn),
    AuthGuard,
  )
  @ApiOperation({ summary: 'Update notifications' })
  @ApiBody({ type: UpdateNotificationsDto })
  @ApiNotFoundResponse({ description: 'User not found.' })
  async saveNotifications(
    @ActiveUser() user: UserEntity,
    @Body() body: UpdateNotificationsDto,
  ) {
    return this.authService.updateNotifications(user.id, body);
  }

  @Patch('save/password')
  @UseGuards(AppGuard.for(App.Admin, App.Invitation, App.Shop, App.Learn))
  @ApiOperation({ summary: 'Update password' })
  @ApiBody({ type: ChangePasswordDto })
  @ApiNotFoundResponse({
    description: 'User not found or no password authentication configured.',
  })
  @ApiForbiddenResponse({
    description: 'New password should be different from the current one.',
  })
  async savePassword(
    @ActiveUser() user: UserEntity,
    @ActiveSession() session: Session,
    @Body() body: ChangePasswordDto,
  ) {
    return this.authService.changePassword(user.id, session.id, body);
  }

  @Get('devices')
  @UseGuards(
    AppGuard.for(App.Admin, App.Invitation, App.Shop, App.Learn),
    AuthGuard,
  )
  @ApiOperation({ summary: 'Get user devices' })
  async getDevices(
    @ActiveUser() user: UserEntity,
    @ActiveDevice() device: DeviceEntity,
  ) {
    return this.authService.recoverUserDevices(user.id, device.id);
  }

  @Delete('devices/disconnect/all')
  @UseGuards(
    AppGuard.for(App.Admin, App.Invitation, App.Shop, App.Learn),
    AuthGuard,
  )
  @ApiOperation({ summary: 'Disconnect all devices' })
  async disconnectAllDevices(
    @ActiveUser() user: UserEntity,
    @ActiveDevice() device: DeviceEntity,
  ) {
    return this.authService.disconnectAllDevices(user.id, device.id);
  }

  @Delete('devices/disconnect/:deviceId')
  @UseGuards(
    AppGuard.for(App.Admin, App.Invitation, App.Shop, App.Learn),
    AuthGuard,
  )
  @ApiOperation({ summary: 'Disconnect device' })
  async disconnect(
    @ActiveUser() user: UserEntity,
    @Param('deviceId') deviceId: string,
  ) {
    return this.authService.disconnectDevice(user.id, deviceId);
  }

  @Delete('devices/forget/:deviceId')
  @UseGuards(
    AppGuard.for(App.Admin, App.Invitation, App.Shop, App.Learn),
    AuthGuard,
  )
  @ApiOperation({ summary: 'Forget device' })
  async forgetDevice(
    @ActiveUser() user: UserEntity,
    @Param('deviceId') deviceId: string,
  ) {
    return this.authService.forgetDevice(user.id, deviceId);
  }
}
