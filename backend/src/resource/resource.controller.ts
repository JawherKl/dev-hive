import { Controller, Get, Post, Body, Param, Delete, UseGuards, Req, Query } from '@nestjs/common';
import { Request } from 'express';
import { ResourceService } from './resource.service';
import { CreateResourceDto } from '../dto/create-resource.dto';
import { Roles } from '../auth/decorators/roles.decorator';
import { AuthGuard } from '@nestjs/passport';
import { PaginationQueryDto } from 'src/dto/create-pagination.dto';

@Controller('resources')
@UseGuards(AuthGuard('jwt'))
export class ResourceController {
  constructor(private readonly resourceService: ResourceService) {}

  @Post()
  @Roles('admin')
  async create(@Req() req: Request, @Body() createResourceDto: CreateResourceDto) {
    const userId = req.user?.['userId']; // Get user ID from JWT token
    return this.resourceService.create(userId, createResourceDto);
  }

  @Get()
  @Roles('user')
  findAll(@Query() query: PaginationQueryDto) {
    return this.resourceService.findAll(query);
  }

  @Get(':id')
  @Roles('user')
  findOne(@Param('id') id: string) {
    return this.resourceService.findOne(id);
  }

  @Get('project/:projectId')
  @Roles('user')
  findByProject(
    @Param('projectId') projectId: string,
    @Query() query: PaginationQueryDto
  ) {
    return this.resourceService.findByProject(projectId, query);
  }

  @Delete(':id')
  @Roles('admin')
  remove(@Param('id') id: string) {
    return this.resourceService.remove(id);
  }

  @Post(':id/restore')
  @Roles('admin')
  restore(@Param('id') id: string) {
    return this.resourceService.restore(id);
  }
}