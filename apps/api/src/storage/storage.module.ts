import { Module } from '@nestjs/common';
import { StorageService } from './storage.service';
import { StorageController } from './storage.controller';
import { StorageQuotaService } from './services/storage-quota.service';
import { StorageClientService } from './services/storage-client.service';
import { StorageJobsService } from './services/storage-jobs.service';
import { AssetReferenceService } from './services/asset-reference.service';

@Module({
  controllers: [StorageController],
  providers: [
    StorageService,
    StorageQuotaService,
    StorageClientService,
    StorageJobsService,
    AssetReferenceService,
  ],
  exports: [StorageService],
})
export class StorageModule {}
