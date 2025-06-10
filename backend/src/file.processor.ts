import { Process, Processor } from '@nestjs/bull';
import { Logger } from '@nestjs/common';
import { Job } from 'bull';
import { MinioService } from './minio/minio.service';

@Processor('file-processing')
export class FileProcessor {
  private readonly logger = new Logger(FileProcessor.name);

  constructor(private readonly minioService: MinioService) {}

  @Process('upload')
  async handleFileUpload(job: Job) {
    this.logger.debug(`Processing upload job ${job.id}`);
    const { file, path, userId } = job.data;

    try {
      const buffer = Buffer.from(file.buffer, 'base64');
      const processedFile = {
        ...file,
        buffer,
      };

    // First upload the file
    const objectName = await this.minioService.uploadFile(processedFile, path);

    // Only get URL if upload was successful and userId is present
    if (userId) {
      const url = await this.minioService.getFileUrl(objectName, userId);
      return { success: true, objectName, url };
    }

    return { success: true, objectName };
  } catch (error) {
    this.logger.error(`Failed to process upload job ${job.id}: ${error.message}`);
    throw error;
  }
  }
}