import { Global, Module } from '@nestjs/common';
import { SessionService } from './session/session.service';
import { DeviceService } from './device/device.service';
import { MailService } from './mail/mail.service';
import { VerificationTokenService } from './verification-token/verification-token.service';
import { EntitlementService } from './entitlement/entitlement.service';

@Module({
  providers: [
    SessionService,
    DeviceService,
    MailService,
    VerificationTokenService,
    EntitlementService,
  ],
  exports: [
    SessionService,
    DeviceService,
    MailService,
    VerificationTokenService,
    EntitlementService,
  ],
})
@Global()
export class ServicesModule {}
