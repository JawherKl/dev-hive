import { Controller, Post, Get, Delete, Param, UseGuards, UseInterceptors, UploadedFile, Body, ParseFilePipe, MaxFileSizeValidator, FileTypeValidator, Req, NotFoundException, InternalServerErrorException, Logger } from '@nestjs/common';
import { ApiBearerAuth, ApiTags, ApiConsumes, ApiBody, ApiOperation, ApiParam, ApiResponse } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { QueueService } from '../queue/queue.service';
import { MinioService } from '../minio/minio.service';
import { FastifyRequest } from 'fastify';

interface RequestWithUser extends FastifyRequest {
  user: {
    userId: string;
    email: string;
    roles: string[];
  };
}

@ApiTags('files')
@ApiBearerAuth()
@Controller('files')
@UseGuards(AuthGuard('jwt'))
export class FileController {
  private readonly logger = new Logger(FileController.name);

  constructor(
    private readonly queueService: QueueService,
    private readonly minioService: MinioService
  ) {}

  @Post('upload')
  @ApiConsumes('multipart/form-data')
  async uploadFile(@Req() request: RequestWithUser) {
    try {
      const data = await request.file();
      
      if (!data) {
        throw new Error('No file uploaded');
      }

      this.logger.debug('User from token:', request.user);

      const buffer = await data.toBuffer();
      const file = {
        buffer: buffer.toString('base64'),
        originalname: data.filename,
        mimetype: data.mimetype,
        size: buffer.length,
      };

      // Create folder name using userId and email (without domain)
      const userEmail = request.user.email.split('@')[0];
      const userFolder = `${request.user.userId}-${userEmail.replace(/[^a-z0-9]/g, '_')}`;

      this.logger.debug(`Creating folder: ${userFolder}`);

      const job = await this.queueService.addFileProcessingJob('upload', { 
        file, 
        path: userFolder 
      });

      return { 
        jobId: job.id, 
        status: 'processing',
        folder: userFolder,
        user: {
          id: request.user.userId,
          email: request.user.email,
          roles: request.user.roles
        }
      };
    } catch (error) {
      this.logger.error('Upload error:', error);
      throw new InternalServerErrorException(
        `Failed to upload file: ${error.message}`
      );
    }
  }

  @Get(':fileName')
  @ApiOperation({ summary: 'Get file URL by file name' })
  @ApiParam({ name: 'fileName', description: 'Name of the file' })
  @ApiResponse({ status: 200, description: 'Returns the file URL' })
  @ApiResponse({ status: 404, description: 'File not found' })
  @ApiResponse({ status: 500, description: 'Internal server error' })
  async getFile(@Param('fileName') fileName: string) {
    try {
      const url = await this.minioService.getFileUrl(fileName);
      return { 
        url, 
        fileName,
        message: 'File URL generated successfully'
      };
    } catch (error) {
      if (error instanceof NotFoundException) {
        throw error;
      }
      throw new InternalServerErrorException(
        `Failed to get file URL: ${error.message}`
      );
    }
  }

  @Delete(':objectName')
  async deleteFile(@Param('objectName') objectName: string) {
    await this.minioService.deleteFile(objectName);
    return { message: 'File deleted successfully' };
  }

  @Get()
  @ApiOperation({ summary: 'List all files in bucket' })
  @ApiResponse({ 
    status: 200, 
    description: 'Returns list of files',
    schema: {
      type: 'array',
      items: {
        type: 'object',
        properties: {
          name: { type: 'string' },
          size: { type: 'number' },
          lastModified: { type: 'string', format: 'date-time' },
          type: { type: 'string' },
          path: { type: 'string' }
        }
      }
    }
  })
  async listFiles(): Promise<{ total: number; files: Array<{ name: string; size: number; lastModified: string; type: string; path: string }> }> {
    const files = await this.minioService.listFiles();
    const mappedFiles = files.map(file => ({
      ...file,
      lastModified: file.lastModified instanceof Date ? file.lastModified.toISOString() : file.lastModified
    }));
    return {
      total: mappedFiles.length,
      files: mappedFiles
    };
  }
}