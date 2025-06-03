import { Module } from '@nestjs/common';
import { ProjectController } from './project.controller';
import { ProjectService } from './project.service';
import { PrismaModule } from '../prisma/prisma.module'; // <-- Import here

@Module({
  imports: [PrismaModule], // <-- Add this
  controllers: [ProjectController],
  providers: [ProjectService],
})
export class ProjectModule {}