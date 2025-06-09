import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as Minio from 'minio';
import { Multer } from 'multer';

@Injectable()
export class MinioService {
  private readonly minioClient: Minio.Client;
  private readonly logger = new Logger(MinioService.name);
  private readonly bucket: string;

  constructor(private configService: ConfigService) {
    this.minioClient = new Minio.Client({
      endPoint: this.configService.get<string>('MINIO_ENDPOINT') ?? (() => { throw new Error('MINIO_ENDPOINT is not defined'); })(),
      port: parseInt(this.configService.get<string>('MINIO_PORT') ?? (() => { throw new Error('MINIO_PORT is not defined'); })()),
      useSSL: this.configService.get<string>('MINIO_USE_SSL') === 'true',
      accessKey: this.configService.get<string>('MINIO_ACCESS_KEY') ?? (() => { throw new Error('MINIO_ACCESS_KEY is not defined'); })(),
      secretKey: this.configService.get<string>('MINIO_SECRET_KEY') ?? (() => { throw new Error('MINIO_SECRET_KEY is not defined'); })(),
    });

    this.bucket = this.configService.get<string>('MINIO_BUCKET') ?? (() => { throw new Error('MINIO_BUCKET is not defined'); })();
    this.initBucket();
  }

  private async initBucket(): Promise<void> {
    try {
      const exists = await this.minioClient.bucketExists(this.bucket);
      if (!exists) {
        await this.minioClient.makeBucket(this.bucket);
        this.logger.log(`Bucket ${this.bucket} created successfully`);
      }
    } catch (error) {
      this.logger.error(`Failed to initialize bucket: ${error.message}`);
    }
  }
  async uploadFile(file: Multer.File, projectId: string): Promise<string> {
    const objectName = `${projectId}/${Date.now()}-${file.originalname}`;
    
    await this.minioClient.putObject(
      this.bucket,
      objectName,
      file.buffer,
      file.size,
      { 'Content-Type': file.mimetype }
    );

    return objectName;
  }

  async getFileUrl(objectName: string): Promise<string> {
    return await this.minioClient.presignedGetObject(this.bucket, objectName, 24*60*60); // 24 hours expiry
  }

  async deleteFile(objectName: string): Promise<void> {
    await this.minioClient.removeObject(this.bucket, objectName);
  }
}