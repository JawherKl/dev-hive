import { Controller, Get, UseGuards } from '@nestjs/common';
import { QueueService } from './queue.service';
import { AuthGuard } from '@nestjs/passport';
import { ApiTags, ApiBearerAuth } from '@nestjs/swagger';

@ApiTags('queue')
@ApiBearerAuth()
@Controller('queue')
@UseGuards(AuthGuard('jwt'))
export class QueueController {
  constructor(private readonly queueService: QueueService) {}

  @Get('jobs')
  async getJobs() {
    return {
      fileProcessing: await this.queueService.getFileProcessingJobs(),
      cacheManagement: await this.queueService.getCacheJobs(),
    };
  }
}