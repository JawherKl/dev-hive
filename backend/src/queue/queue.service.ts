import { Injectable } from '@nestjs/common';
import { InjectQueue } from '@nestjs/bull';
import { Queue } from 'bull';

@Injectable()
export class QueueService {
  constructor(
    @InjectQueue('file-processing') private readonly fileQueue: Queue,
    @InjectQueue('cache-management') private readonly cacheQueue: Queue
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

  async getFileProcessingJobs() {
    const [active, completed, failed, delayed, waiting] = await Promise.all([
      this.fileQueue.getActive(),
      this.fileQueue.getCompleted(),
      this.fileQueue.getFailed(),
      this.fileQueue.getDelayed(),
      this.fileQueue.getWaiting(),
    ]);

    return { active, completed, failed, delayed, waiting };
  }

  async getCacheJobs() {
    const [active, completed, failed] = await Promise.all([
      this.cacheQueue.getActive(),
      this.cacheQueue.getCompleted(),
      this.cacheQueue.getFailed(),
    ]);

    return { active, completed, failed };
  }
}
