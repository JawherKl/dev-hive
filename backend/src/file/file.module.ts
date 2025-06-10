import { Module } from '@nestjs/common';
import { FileController } from './file.controller';
import { MinioModule } from '../minio/minio.module';
import { QueueModule } from '../queue/queue.module';
import { MulterModule } from '@nestjs/platform-express';
import { FileService } from './file.service';

@Module({
  imports: [
    MinioModule,
    QueueModule,
    MulterModule.register({
      limits: {
        fileSize: 5 * 1024 * 1024, // 5MB
      },
    }),
  ],
  controllers: [FileController],
})
export class FileModule {}