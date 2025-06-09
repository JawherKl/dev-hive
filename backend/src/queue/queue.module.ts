import { Module } from '@nestjs/common';
import { BullModule } from '@nestjs/bull';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { FileProcessor } from '../file.processor';
import { QueueService } from './queue.service';
import { MinioModule } from '../minio/minio.module';
import { MinioService } from '../minio/minio.service';
import { QueueController } from './queue.controller';

@Module({
  imports: [
    ConfigModule,
    MinioModule,
    BullModule.forRootAsync({
      imports: [ConfigModule],
      inject: [ConfigService],
      useFactory: (configService: ConfigService) => ({
        redis: {
          host: configService.get('REDIS_HOST'),
          port: parseInt(
            configService.get<string>('REDIS_PORT') ??
              (() => {
                throw new Error('REDIS_PORT is not defined');
              })()
          ),
          password: configService.get('REDIS_PASSWORD'),
        },
      }),
    }),
    BullModule.registerQueue(
      { name: 'file-processing' },
      { name: 'cache-management' }
    ),
  ],
  providers: [FileProcessor, QueueService],
  exports: [QueueService],
  controllers: [QueueController],
})
export class QueueModule {}