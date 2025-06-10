import { Controller, Post, Get, Delete, Param, UseGuards, UseInterceptors, UploadedFile, Body, ParseFilePipe, MaxFileSizeValidator, FileTypeValidator, Req, NotFoundException, InternalServerErrorException, Logger, ForbiddenException } from '@nestjs/common';
import { ApiBearerAuth, ApiTags, ApiConsumes, ApiBody, ApiOperation, ApiParam, ApiResponse } from '@nestjs/swagger';
import { AuthGuard } from '@nestjs/passport';
import { QueueService } from '../queue/queue.service';
import { MinioService } from '../minio/minio.service';
import { FastifyRequest } from 'fastify';
import * as Sentry from '@sentry/node';

interface RequestWithUser extends FastifyRequest {
  user: {
    userId: string;
    email: string;
    roles: string[];
  };
}

export interface FileInfo {
  name: string;
  size: number;
  lastModified: Date;
  type: string;
  path: string;
  url?: string;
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
    const result = Sentry.startSpan(
      {
        op: 'http.server',
        name: 'Upload File Request',
      },
      async (span) => {
        try {
          const data = await request.file();
          
          if (!data) {
            throw new Error('No file uploaded');
          }
    
          this.logger.debug('User from token:', request.user);
    
          // Ensure 'data' is defined before calling 'toBuffer'
          if (typeof data.toBuffer !== 'function') {
            throw new Error('Uploaded file data is invalid');
          }
    
          const buffer = await data.toBuffer();
          const file = {
            buffer: buffer.toString('base64'),
            originalname: data.filename,
            mimetype: data.mimetype,
            size: buffer.length,
          };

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
        } finally {
          span?.end();
        }
      }
    );
    return result;
  }

  @Get(':fileName')
  @ApiOperation({ summary: 'Get file URL by file name' })
  @ApiParam({ name: 'fileName', description: 'Name of the file' })
  @ApiResponse({ status: 200, description: 'Returns the file URL' })
  @ApiResponse({ status: 403, description: 'Access denied to this file' })
  @ApiResponse({ status: 404, description: 'File not found' })
  async getFile(
    @Param('fileName') fileName: string,
    @Req() request: RequestWithUser
  ) {
    try {
      const url = await this.minioService.getFileUrl(fileName, request.user.userId);
      return {
        url,
        fileName,
        message: 'File URL generated successfully',
        user: {
          id: request.user.userId,
          email: request.user.email
        }
      };
    } catch (error) {
      this.logger.error(`File access error: ${error.message}`);
      
      if (error instanceof ForbiddenException) {
        throw new ForbiddenException(error.message);
      }
      if (error instanceof NotFoundException) {
        throw new NotFoundException(error.message);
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
  @ApiOperation({ summary: 'List all files for current user' })
  @ApiResponse({ 
    status: 200, 
    description: 'Returns list of user files',
    schema: {
      type: 'object',
      properties: {
        total: { type: 'number' },
        files: {
          type: 'array',
          items: {
            type: 'object',
            properties: {
              name: { type: 'string' },
              size: { type: 'number' },
              lastModified: { type: 'string', format: 'date-time' },
              type: { type: 'string' },
              path: { type: 'string' },
              url: { type: 'string' }
            }
          }
        }
      }
    }
  })

  async listFiles(@Req() request: RequestWithUser): Promise<{ total: number; files: FileInfo[] }> {
    try {
      const files = await this.minioService.listUserFiles(request.user.userId);
      return {
        total: files.length,
        files
      };
    } catch (error) {
      this.logger.error('Failed to list files:', error);
      throw new InternalServerErrorException(
        `Failed to list files: ${error.message}`
      );
    }
  }
}