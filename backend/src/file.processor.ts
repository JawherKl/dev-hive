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
    const { file, path } = job.data;

    try {
      const buffer = Buffer.from(file.buffer, 'base64');
      const processedFile = {
        ...file,
        buffer,
      };

      const objectName = await this.minioService.uploadFile(processedFile, path);
      return { 
        success: true, 
        objectName,
        url: await this.minioService.getFileUrl(objectName, job.data.userId)
      };
    } catch (error) {
      this.logger.error(`Failed to process upload job ${job.id}: ${error.message}`);
      throw error;
    }
  }
}