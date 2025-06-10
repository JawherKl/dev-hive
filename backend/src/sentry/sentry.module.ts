import { Module } from '@nestjs/common';
import { ConfigModule, ConfigService } from '@nestjs/config';
import { SentryService } from './sentry.service';
import * as Sentry from '@sentry/node';

@Module({
  imports: [ConfigModule],
  providers: [
    {
      provide: 'SENTRY',
      useFactory: (configService: ConfigService) => {
        return Sentry.init({
          dsn: configService.get('SENTRY_DSN'),
          environment: configService.get('NODE_ENV') || 'development',
          enabled: configService.get('NODE_ENV') === 'production',
          debug: configService.get('SENTRY_DEBUG') === 'true',
          tracesSampleRate: 1.0,
          attachStacktrace: true
        });
      },
      inject: [ConfigService],
    },
    SentryService,
  ],
  exports: [SentryService],
})
export class SentryModule {}