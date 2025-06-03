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
} from '@nestjs/common';
import { ProjectService } from './project.service';
import { CreateProjectDto } from '../dto/create-project.dto';
import { UpdateProjectDto } from '../dto/update-project.dto';
import { AuthGuard, Roles } from 'nest-keycloak-connect';

@Controller('projects')
@UseGuards(AuthGuard)
export class ProjectController {
  constructor(private readonly projectService: ProjectService) {}

  @Post()
  @Roles({ roles: ['user'] })
  create(@Req() req, @Body() dto: CreateProjectDto) {
    const userId = req.user?.sub;
    return this.projectService.create(userId, dto);
  }

  @Get()
  @Roles({ roles: ['user'] })
  findAll() {
    return this.projectService.findAll();
  }

  @Get(':id')
  @Roles({ roles: ['user'] })
  findOne(@Param('id') id: string) {
    return this.projectService.findOne(id);
  }

  @Put(':id')
  @Roles({ roles: ['user'] })
  update(@Param('id') id: string, @Body() dto: UpdateProjectDto) {
    return this.projectService.update(id, dto);
  }

  @Delete(':id')
  @Roles({ roles: ['user'] })
  remove(@Param('id') id: string) {
    return this.projectService.remove(id);
  }
}
