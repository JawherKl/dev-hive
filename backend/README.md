# DevHive Backend API

<p align="center">
  <img src="https://nestjs.com/img/logo-small.svg" width="120" alt="Nest Logo" />
</p>

> Enterprise-grade NestJS backend for managing developer resources, secrets, and API keys with Keycloak authentication.

## 🛠️ Tech Stack

- **Framework**: NestJS + Fastify
- **Database**: PostgreSQL with Prisma ORM
- **Auth**: Keycloak Integration
- **Docs**: OpenAPI/Swagger
- **Testing**: Jest + Supertest

## 🚀 Features

### Authentication & Authorization (Phase One)
- [x] Keycloak integration
- [x] JWT token validation
- [x] Role-based access control
- [x] User registration & login
- [x] Token refresh support

### Project Management (Phase One)
- [x] CRUD operations
- [x] Ownership validation
- [x] Soft delete functionality
- [x] Pagination & filtering
- [x] Search capabilities

### Resource Management (Phase One)
- [x] Secure secrets storage
- [x] API keys management
- [x] Project-based organization
- [x] Resource type validation
- [x] Archive/restore support

### File Storage with MinIO (Phase Two)
- [x] Secure file uploads with MinIO S3
- [x] User-specific folder organization
- [x] Access control based on ownership
- [x] Pre-signed URLs for secure downloads
- [x] File metadata management
- [x] Bucket management
- [x] Multi-file support

### Caching & Queue System (Phase Two)
- [x] Redis caching implementation
- [x] Background job processing with BullMQ
- [x] Asynchronous file operations
- [x] Job status monitoring
- [x] Error handling and retries
- [x] Queue dashboard
- [x] Performance optimization

## 🏗️ Installation

```bash
# Install dependencies
npm install

# Set up environment variables
cp .env.example .env

# Run database migrations
npx prisma migrate dev
```

## 🚀 Running the App

```bash
# Development
npm run start:dev

# Production
npm run start:prod
```

## 🧪 Testing

```bash
# Unit tests
npm run test

# E2E tests
npm run test:e2e

# Test coverage
npm run test:cov
```

## 📚 API Documentation

Once the application is running, access the Swagger documentation at:
```
http://localhost:3000/api/docs
```

## 🔧 Environment Variables

```env
# Database
DATABASE_URL="postgresql://postgres:postgres@localhost:5432/devhive"

# Keycloak
KEYCLOAK_AUTH_SERVER_URL="http://localhost:8080/auth"
KEYCLOAK_REALM="realm-name"
KEYCLOAK_CLIENT_ID="client-name"
KEYCLOAK_CLIENT_SECRET="your-client-secret"

# MinIO
MINIO_ENDPOINT="localhost"
MINIO_PORT=9000
MINIO_ACCESS_KEY="minioadmin"
MINIO_SECRET_KEY="minioadmin"
MINIO_USE_SSL=false
MINIO_BUCKET="devhive"

# Redis
REDIS_HOST="localhost"
REDIS_PORT=6379
REDIS_PASSWORD="your-redis-password"
QUEUE_PREFIX="devhive_queue"

# App
PORT=3000
NODE_ENV=development
```

## 📁 Project Structure

```
src/
├── auth/          # Authentication & authorization
├── dto/           # Data transfer objects
├── file/          # File management with MinIO
├── keycloak/      # Keycloak service configuration
├── minio/         # MinIO service configuration
├── prisma/        # Database schema & migrations
├── project/       # Project management
├── queue/         # Queue management with BullMQ
├── redis/         # Redis cache configuration
├── resource/      # Resource management
└── user/          # User management with Keycloak
```

## 🧪 Test Environment

```bash
# Create test database
psql -U postgres -c "CREATE DATABASE devhive_test;"

# Run tests with test environment
NODE_ENV=test npm run test
```

## 📝 API Endpoints

### Auth Routes
- `POST /api/auth/register` - Register new user
- `POST /api/auth/login` - User login
- `POST /api/auth/logout` - User logout

### Project Routes
- `GET /api/projects` - List all projects
- `POST /api/projects` - Create project
- `GET /api/projects/:id` - Get project
- `PUT /api/projects/:id` - Update project
- `DELETE /api/projects/:id` - Delete project

### Resource Routes
- `GET /api/resources` - List all resources
- `POST /api/resources` - Create resource
- `GET /api/resources/:id` - Get resource
- `DELETE /api/resources/:id` - Delete resource

### File Routes (New)
- `POST /api/files/upload` - Upload file to MinIO
- `GET /api/files` - List user's files
- `GET /api/files/:fileName` - Get file URL
- `DELETE /api/files/:fileName` - Delete file

### Queue Routes (New)
- `GET /api/queue/jobs` - List all jobs
- `GET /api/queue/jobs/:id` - Get job status
- `DELETE /api/queue/jobs/:id` - Cancel job

## 👤 Author

**Jawher Kallel**
- Github: [@JawherKl](https://github.com/JawherKl)

## 📄 License

This project is MIT licensed.