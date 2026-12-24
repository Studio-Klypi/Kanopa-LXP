import { Injectable, Logger } from '@nestjs/common';
import {
  DeleteObjectCommand,
  GetObjectCommand,
  HeadObjectCommand,
  NotFound,
  PutObjectCommand,
  S3Client,
} from '@aws-sdk/client-s3';
import { getSignedUrl } from '@aws-sdk/s3-request-presigner';
import { AssetVisibility } from '@prisma/client';
import imageSize from 'image-size';

export interface PresignedUpload {
  url: string;
  headers: Record<string, string>;
  expiresAt: Date;
}

export interface HeadResult {
  size: number;
  contentType?: string;
}

export interface SniffResult {
  mimeType?: string;
  width?: number;
  height?: number;
}

@Injectable()
export class StorageClientService {
  private readonly logger = new Logger(StorageClientService.name);
  private readonly s3 = new S3Client({
    region: 'auto',
    endpoint: `https://${process.env.R2_ACCOUNT_ID}.r2.cloudflarestorage.com`,
    credentials: {
      accessKeyId: process.env.R2_ACCESS_KEY_ID as string,
      secretAccessKey: process.env.R2_SECRET_ACCESS_KEY as string,
    },
    // SDK v3's default ("WHEN_SUPPORTED") signs a CRC32 checksum of the (empty,
    // since presigning never has a Body) PutObjectCommand into the presigned URL —
    // R2 then rejects the real upload for not matching that bogus empty-payload checksum
    requestChecksumCalculation: 'WHEN_REQUIRED',
  });

  bucketFor(visibility: AssetVisibility): string {
    return visibility === AssetVisibility.public
      ? (process.env.R2_BUCKET_PUBLIC as string)
      : (process.env.R2_BUCKET_PRIVATE as string);
  }

  key(organizationId: string, assetId: string): string {
    return `${organizationId}/${assetId}`;
  }

  async presignPut(
    bucket: string,
    key: string,
    options: {
      contentType: string;
      contentLength: number;
      originalName: string;
      ttlSeconds?: number;
    },
  ): Promise<PresignedUpload> {
    const ttlSeconds = options.ttlSeconds ?? 15 * 60;
    const filenameHeader = encodeURIComponent(options.originalName);

    const command = new PutObjectCommand({
      Bucket: bucket,
      Key: key,
      ContentType: options.contentType,
      ContentLength: options.contentLength,
      Metadata: { filename: filenameHeader },
    });

    const url = await getSignedUrl(this.s3, command, {
      expiresIn: ttlSeconds,
      // `signableHeaders` only rescues a header the presigner already treats as
      // unsignable (that's what gets `content-type` covered, since the presigner
      // marks it unsignable by default) — it can't do anything for a header that's
      // already been removed from the request. Every `x-amz-*` header (like the
      // metadata-derived `x-amz-meta-filename`) gets hoisted into the query string
      // and stripped from `headers` before this is even consulted, so without
      // `unhoistableHeaders` it was silently ending up unsigned-as-a-header
      // (signed only via the query string) while the client still sent it as a
      // literal header — `unhoistableHeaders` keeps it as an actual signed header
      signableHeaders: new Set(['content-type']),
      unhoistableHeaders: new Set(['x-amz-meta-filename']),
    });

    return {
      url,
      headers: {
        'Content-Type': options.contentType,
        'Content-Length': String(options.contentLength),
        'x-amz-meta-filename': filenameHeader,
      },
      expiresAt: new Date(Date.now() + ttlSeconds * 1000),
    };
  }

  async head(bucket: string, key: string): Promise<HeadResult | null> {
    try {
      const result = await this.s3.send(
        new HeadObjectCommand({ Bucket: bucket, Key: key }),
      );
      return { size: result.ContentLength ?? 0, contentType: result.ContentType };
    } catch (e) {
      if (e instanceof NotFound) return null;
      throw e;
    }
  }

  async deleteObject(bucket: string, key: string): Promise<void> {
    try {
      await this.s3.send(new DeleteObjectCommand({ Bucket: bucket, Key: key }));
    } catch (e) {
      this.logger.warn(`Unable to delete ${bucket}/${key}: ${e}`);
    }
  }

  /**
   * Downloads the first bytes of the object to determine its real type
   * (signature sniffing) and, for images, its dimensions.
   */
  async sniff(bucket: string, key: string): Promise<SniffResult> {
    const range = await this.s3.send(
      new GetObjectCommand({ Bucket: bucket, Key: key, Range: 'bytes=0-65535' }),
    );
    const buffer = Buffer.from(
      await range.Body!.transformToByteArray(),
    );

    const { fileTypeFromBuffer } = await import('file-type');
    const detected = await fileTypeFromBuffer(buffer);

    let width: number | undefined;
    let height: number | undefined;
    if (detected?.mime.startsWith('image/')) {
      try {
        const dimensions = imageSize(buffer);
        width = dimensions.width;
        height = dimensions.height;
      } catch {
        /* dimensions unavailable from this many bytes, not fatal */
      }
    }

    return { mimeType: detected?.mime, width, height };
  }
}
