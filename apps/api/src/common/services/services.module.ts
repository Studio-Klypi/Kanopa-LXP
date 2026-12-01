import { Global, Module } from '@nestjs/common';
import { SessionService } from './session/session.service';
import { DeviceService } from './device/device.service';
import { MailService } from './mail/mail.service';
import { VerificationTokenService } from './verification-token/verification-token.service';

@Module({
  providers: [
    SessionService,
    DeviceService,
    MailService,
    VerificationTokenService,
  ],
  exports: [
    SessionService,
    DeviceService,
    MailService,
    VerificationTokenService,
  ],
})
@Global()
export class ServicesModule {}
