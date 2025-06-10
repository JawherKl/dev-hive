import { Injectable, Logger } from '@nestjs/common';
import * as Sentry from '@sentry/node';

@Injectable()
export class FileService {
  private readonly logger = new Logger(FileService.name);

  /*async uploadFile(file: Express.Multer.File, userId: string) {
    const span = Sentry.startSpan({
      op: 'file.upload',
      name: 'Upload File',
      data: {
        fileName: file.originalname,
        fileSize: file.size,
        userId
      }
    }) as Sentry.Span | undefined;

    try {
      // ...existing upload logic...
    } catch (error) {
      Sentry.captureException(error, {
        tags: {
          service: 'FileService',
          operation: 'uploadFile',
          userId,
        },
        extra: {
          fileName: file.originalname,
          fileSize: file.size,
        },
      });
      throw error;
    } finally {
      span?.finish();
    }
  }*/
}