import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { ProjectModule } from './project/project.module';
import { PrismaService } from './prisma/prisma.service';
import { PrismaModule } from './prisma/prisma.module';
import { AuthModule } from './auth/auth.module';
import { KeycloakService } from './keycloak/keycloak.service';
import { ResourceModule } from './resource/resource.module';
import { UserModule } from './user/user.module';
import { MinioModule } from './minio/minio.module';
import { RedisModule } from './redis/redis.module';
import { QueueModule } from './queue/queue.module';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { CacheModule } from '@nestjs/cache-manager';
import { BullModule } from '@nestjs/bull';
import { FileModule } from './file/file.module';
import { SentryModule } from './sentry/sentry.module';
import * as redisStore from 'cache-manager-redis-store';
import { APP_FILTER } from '@nestjs/core';
import { SentryGlobalFilter } from '@sentry/nestjs/setup';


@Module({
  imports: [
    ProjectModule,
    AuthModule,
    PrismaModule,
    ResourceModule,
    UserModule,
    ConfigModule.forRoot(),
    CacheModule.registerAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        store: redisStore,
        host: configService.get('REDIS_HOST'),
        port: configService.get('REDIS_PORT'),
        ttl: 3600,
      }),
      inject: [ConfigService],
    }),
    BullModule.forRootAsync({
      imports: [ConfigModule],
      useFactory: async (configService: ConfigService) => ({
        redis: {
          host: configService.get('REDIS_HOST'),
          port: configService.get('REDIS_PORT'),
        },
      }),
      inject: [ConfigService],
    }),
    BullModule.registerQueue(
      { name: 'file-processing' },
      { name: 'cache-management' }
    ),
    MinioModule,
    RedisModule,
    QueueModule,
    FileModule,
    SentryModule,
  ],
  controllers: [AppController],
  providers: [{
      provide: APP_FILTER,
      useClass: SentryGlobalFilter,
    },
    AppService,
    PrismaService,
    KeycloakService
  ]
})
export class AppModule {}
