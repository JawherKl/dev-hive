import { ForbiddenException, Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateResourceDto } from '../dto/create-resource.dto';

@Injectable()
export class ResourceService {
  constructor(private prisma: PrismaService) {}

    async create(userId: string, createResourceDto: CreateResourceDto) {
    // Check if project exists and user owns it
    //console.log(`User ID: ${userId}, Project ID: ${createResourceDto.projectId}`);
    const project = await this.prisma.project.findFirst({
      where: { 
        id: createResourceDto.projectId,
        userId: userId,
        isArchived: false
      }
    });

    if (!project) {
      throw new ForbiddenException('You do not have access to this project');
    }

    return this.prisma.resource.create({
      data: {
        name: createResourceDto.name,
        type: createResourceDto.type,
        value: createResourceDto.value,
        project: {
          connect: { id: createResourceDto.projectId }
        }
      },
      include: {
        project: true
      }
    });
  }

  async findAll() {
    return this.prisma.resource.findMany({
      where: { isArchived: false },
      include: {
        project: true
      }
    });
  }

  async findOne(id: string) {
    const resource = await this.prisma.resource.findFirst({
      where: { 
        id,
        isArchived: false
      },
      include: {
        project: true
      }
    });

    if (!resource) {
      throw new NotFoundException(`Resource with ID ${id} not found`);
    }

    return resource;
  }

  async findByProject(projectId: string) {
    return this.prisma.resource.findMany({
      where: {
        projectId,
        isArchived: false
      }
    });
  }

  async remove(id: string) {
    const resource = await this.findOne(id);
    
    return this.prisma.resource.update({
      where: { id },
      data: { isArchived: true }
    });
  }

  async restore(id: string) {
    const resource = await this.prisma.resource.findUnique({
      where: { id }
    });

    if (!resource) {
      throw new NotFoundException(`Resource with ID ${id} not found`);
    }

    return this.prisma.resource.update({
      where: { id },
      data: { isArchived: false }
    });
  }
}