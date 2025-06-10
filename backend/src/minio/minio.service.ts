import { ForbiddenException, Injectable, InternalServerErrorException, Logger, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as Minio from 'minio';
import * as Sentry from '@sentry/node';

interface FileInfo {
  name: string;
  size: number;
  lastModified: Date;
  type: string;
  path: string;
  url?: string; // Optional, since not all usages provide it
}

@Injectable()
export class MinioService {
  private readonly minioClient: Minio.Client;
  private readonly logger = new Logger(MinioService.name);
  private readonly bucket: string;
  private readonly endpoint: string;

  constructor(private configService: ConfigService) {
    const endPoint = this.configService.get<string>('MINIO_ENDPOINT');
    const minioPort = this.configService.get<string>('MINIO_PORT');
    if (!endPoint) {
      throw new Error('MINIO_ENDPOINT is not defined');
    }
    if (!minioPort) {
      throw new Error('MINIO_PORT is not defined');
    }
    const port = parseInt(minioPort);
    
    this.endpoint = `http://${endPoint}:${port}`; // Store endpoint for URL generation
    this.minioClient = new Minio.Client({
      endPoint,
      port,
      useSSL: this.configService.get('MINIO_USE_SSL') === 'true',
      accessKey: this.configService.get('MINIO_ACCESS_KEY'),
      secretKey: this.configService.get('MINIO_SECRET_KEY'),
    });

    const bucket = this.configService.get<string>('MINIO_BUCKET');
    if (!bucket) {
      throw new Error('MINIO_BUCKET is not defined');
    }
    this.bucket = bucket;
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
  async uploadFile(file: { buffer: Buffer; originalname: string; mimetype: string }, userPath: string): Promise<string> {
    return await Sentry.startSpan(
      {
        op: 'minio.upload',
        name: 'MinIO Upload Operation'
      },
    async (span) => {
      const objectName = `${userPath}/${Date.now()}-${file.originalname}`;
      
      try {
        // Check if file already exists
        const exists = await this.checkFileExists(objectName);
        if (exists) {
          throw new Error('File already exists');
        }

        await this.minioClient.putObject(
          this.bucket,
          objectName,
          file.buffer,
          file.buffer.length,
          { 'Content-Type': file.mimetype }
        );

        return objectName;
      } catch (error) {
        Sentry.captureException(error);
        this.logger.error(`Failed to upload file: ${error.message}`);
        throw error;
      } finally {
        span?.end();
      }
    }
    );
  }

  async listUserFiles(userId: string): Promise<FileInfo[]> {
    try {
      const files: FileInfo[] = [];
      // List objects only in user's folder
      const stream = this.minioClient.listObjects(this.bucket, `${userId}-`, true);

      for await (const file of stream) {
        if (file.name) {
          const stat = await this.minioClient.statObject(this.bucket, file.name);
          files.push({
            name: file.name.split('/').pop(), // Get filename without path
            size: file.size,
            lastModified: file.lastModified,
            type: stat.metaData['content-type'] || 'application/octet-stream',
            path: file.name,
            url: await this.getFileUrl(file.name, userId) // Add presigned URL
          });
        }
      }

      return files;
    } catch (error) {
      this.logger.error(`Failed to list user files: ${error.message}`);
      throw error;
    }
  }

  async getFileUrl(objectName: string, userId: string): Promise<string> {
    return await Sentry.startSpan(
      {
        op: 'minio.getUrl',
        name: 'Get File URL'
      },
      async (span) => {
        try {
          // List all files in bucket to find the exact file path
          const stream = this.minioClient.listObjects(this.bucket, '', true);
          let filePath: string | null = null;
          let isUserFile = false;

          for await (const file of stream) {
            if (file.name && file.name.endsWith(objectName)) {
              filePath = file.name;
              // Check if file is in user's folder
              if (file.name.startsWith(`${userId}-`)) {
                isUserFile = true;
              }
              break;
            }
          }

          if (!filePath) {
            throw new NotFoundException(`File ${objectName} not found`);
          }

          if (!isUserFile) {
            throw new ForbiddenException("This file doesn't belong to this user. Access denied.");
          }

          return await this.minioClient.presignedGetObject(
            this.bucket,
            filePath,
            24 * 60 * 60
          );
        } catch (error) {
          Sentry.captureException(error);
          throw error;
        } finally {
          span?.end();
        }
  });
}

  async checkFileExists(objectName: string): Promise<boolean> {
    try {
      await this.minioClient.statObject(this.bucket, objectName);
      return true;
    } catch (error) {
      if (error.code === 'NotFound') {
        return false;
      }
      throw error;
    }
  }

  async deleteFile(objectName: string): Promise<void> {
    await this.minioClient.removeObject(this.bucket, objectName);
  }

  async listFiles(): Promise<FileInfo[]> {
    try {
      const files: FileInfo[] = [];
      const stream = this.minioClient.listObjects(this.bucket, '', true);

      for await (const file of stream) {
        if (file.name) {
          const stat = await this.minioClient.statObject(this.bucket, file.name);
          files.push({
            name: file.name.split('/').pop(), // Get filename without path
            size: file.size,
            lastModified: file.lastModified,
            type: stat.metaData['content-type'] || 'application/octet-stream',
            path: file.name
          });
        }
      }

      return files;
    } catch (error) {
      this.logger.error(`Failed to list files: ${error.message}`);
      throw error;
    }
  }
}