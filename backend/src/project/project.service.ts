import { Injectable, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateProjectDto } from '../dto/create-project.dto';
import { UpdateProjectDto } from '../dto/update-project.dto';

@Injectable()
export class ProjectService {
  constructor(private readonly prisma: PrismaService) {}

  async create(userId: string, dto: CreateProjectDto) {
    const user = await this.prisma.user.findUnique({
      where: { id: userId },
    });

    if (!user) {
      throw new NotFoundException(`User with ID ${userId} not found`);
    }

    return this.prisma.project.create({
      data: {
        name: dto.name,
        description: dto.description,
        user: {
          connect: {
            id: userId
          }
        }
      },
      include: {
        user: true
      }
    });
  }

  async findAll() {
    return this.prisma.project.findMany({
      where: { isArchived: false },
    });
  }

  async findOne(id: string) {
    return this.prisma.project.findFirst({ 
      where: { 
        id,
        isArchived: false 
      } 
    });
  }

  async update(id: string, dto: UpdateProjectDto) {
    return this.prisma.project.update({
      where: { id },
      data: dto,
    });
  }

  async remove(id: string) {
    return this.prisma.project.update({
      where: { id },
      data: { isArchived: true },
    });
  }

  async restore(id: string) {
    return this.prisma.project.update({
      where: { id },
      data: { isArchived: false },
    });
  }

  async findArchived() {
    return this.prisma.project.findMany({
      where: { isArchived: true },
    });
  }
}
