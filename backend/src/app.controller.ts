import { Controller, Get, InternalServerErrorException, Logger } from '@nestjs/common';
import { AppService } from './app.service';
import * as Sentry from '@sentry/node';
import { ApiOperation, ApiResponse } from '@nestjs/swagger';

@Controller()
export class AppController {
  private readonly logger = new Logger(AppController.name);

  constructor(private readonly appService: AppService) {}

  @Get()
  getHello(): string {
    return this.appService.getHello();
  }

  @Get('test-sentry')
  @ApiOperation({ summary: 'Test Sentry Integration' })
  @ApiResponse({ status: 200, description: 'Test error captured by Sentry' })
  testSentry() {
    return Sentry.startSpan(
      {
        op: 'test',
        name: 'Test Sentry Integration',
      },
      (span) => {
        try {
          this.logger.debug('Testing Sentry integration');
          throw new Error('Test Sentry Integration');
        } catch (error) {
          Sentry.captureException(error, {
            tags: {
              section: 'test',
              environment: process.env.NODE_ENV,
            },
            extra: {
              timestamp: new Date().toISOString(),
            },
          });

          this.logger.error('Test error captured by Sentry');

          // Return a structured error response instead of throwing
          return {
            status: 'success',
            message: 'Test error successfully captured by Sentry',
            error: {
              name: error.name,
              message: error.message,
            },
          };
        } finally {
          span?.end();
        }
      }
    );
  }

  @Get("/first-sentry")
  getError() {
    throw new Error("My first Sentry error!");
  }

  @Get('debug-sentry')
  @ApiOperation({ summary: 'Debug Sentry Setup' })
  @ApiResponse({ 
    status: 200, 
    description: 'Sentry connection verified' 
  })
  async debugSentry() {
    try {
      // Create a transaction
      const transaction = Sentry.startTransaction({
        op: 'debug',
        name: 'Debug Sentry Setup',
        sampled: true
      });

      // Set transaction scope
      Sentry.configureScope(scope => {
        scope.setSpan(transaction);
      });

      // Add breadcrumb
      Sentry.addBreadcrumb({
        category: 'debug',
        message: 'Starting Sentry debug test',
        level: 'info',
      });

      // Throw test error
      throw new Error('Debug Sentry Setup - Test Error');

    } catch (error) {
      // Log locally
      this.logger.error(`Sentry Debug Error: ${error.message}`);

      // Capture with full context
      Sentry.withScope(scope => {
        scope.setTag('endpoint', 'debug-sentry');
        scope.setTag('environment', process.env.NODE_ENV);
        scope.setExtra('timestamp', new Date().toISOString());
        scope.setExtra('nodeVersion', process.version);
        scope.setLevel('error');

        Sentry.captureException(error);
      });

      // Throw NestJS exception to ensure proper error handling
      throw new InternalServerErrorException({
        status: 'error',
        message: 'Error captured and sent to Sentry',
        debug: {
          errorName: error.name,
          errorMessage: error.message,
          sentryEnabled: !!process.env.SENTRY_DSN,
          environment: process.env.NODE_ENV
        }
      });
    }
  }
}
