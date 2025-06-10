import { Injectable, Logger } from '@nestjs/common';
import * as Sentry from '@sentry/node';

@Injectable()
export class SentryService {
  private readonly logger = new Logger(SentryService.name);

  captureException(error: Error, context?: Record<string, any>) {
    try {
      Sentry.withScope(scope => {
        if (context) {
          // Add additional context
          scope.setExtras(context);
          
          // Add tags if present
          if (context.tags) {
            Object.entries(context.tags).forEach(([key, value]) => {
              scope.setTag(key, String(value));
            });
          }
        }
        // Set error level
        scope.setLevel('error');
        
        // Capture the error
        // Capture the error
        Sentry.captureException(error);
      });

      this.logger.debug(`Error captured in Sentry: ${error.message}`);
    } catch (sentryError) {
      this.logger.error(`Failed to capture error in Sentry: ${sentryError.message}`);
    }
  }
}