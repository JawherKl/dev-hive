import {
  Controller,
  Get,
  Post,
  Body,
  Param,
  Delete,
  Put,
  Req,
  UseGuards,
  UnauthorizedException,
  Query,
} from '@nestjs/common';
import { Request } from 'express';
import { ProjectService } from './project.service';
import { CreateProjectDto } from '../dto/create-project.dto';
import { UpdateProjectDto } from '../dto/update-project.dto';
import { Roles } from '../auth/decorators/roles.decorator';
import { AuthGuard } from '@nestjs/passport';
import { PaginationQueryDto } from 'src/dto/create-pagination.dto';

@Controller('projects')
@UseGuards(AuthGuard('jwt'))
export class ProjectController {
  constructor(private readonly projectService: ProjectService) {}

  @Post()
  @Roles('admin')
  async create(@Req() req: Request, @Body() dto: CreateProjectDto) {
    const userId = req.user?.['userId'];
    if (!userId) {
      throw new UnauthorizedException('User ID not found in token');
    }
    return this.projectService.create(userId, dto);
  }

  @Get()
  @Roles('user')
  findAll(@Query() query: PaginationQueryDto) {
    return this.projectService.findAll(query);
  }

  @Get(':id')
  @Roles('user')
  findOne(@Param('id') id: string) {
    return this.projectService.findOne(id);
  }

  @Put(':id')
  @Roles('user')
  update(@Param('id') id: string, @Body() dto: UpdateProjectDto) {
    return this.projectService.update(id, dto);
  }

  @Delete(':id')
  @Roles('admin')
  remove(@Param('id') id: string) {
    return this.projectService.remove(id);
  }

  @Post(':id/restore')
  @Roles('admin')
  async restore(@Param('id') id: string) {
    return this.projectService.restore(id);
  }

  @Get('archived')
  @Roles('admin')
  async findArchived() {
    return this.projectService.findArchived();
  }
}
