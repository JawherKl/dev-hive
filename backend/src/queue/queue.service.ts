import { Injectable } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';

@Injectable()
export class QueueService {
  constructor(
    @InjectQueue('file-processing') private fileQueue: Queue,
    @InjectQueue('cache-management') private cacheQueue: Queue
  ) {}

  async addFileProcessingJob(type: string, data: any) {
    return await this.fileQueue.add(type, data, {
      attempts: 3,
      backoff: {
        type: 'exponential',
        delay: 1000
      }
    });
  }

  async addCacheJob(type: string, data: any) {
    return await this.cacheQueue.add(type, data, {
      attempts: 2
    });
  }
}