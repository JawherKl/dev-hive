// main.ts
import { NestFactory } from '@nestjs/core';
import {
  FastifyAdapter,
  NestFastifyApplication,
} from '@nestjs/platform-fastify';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create<NestFastifyApplication>(
    AppModule,
    new FastifyAdapter()
  );

  app.setGlobalPrefix('api'); // ✅ only if you added this!
  app.enableCors();

  console.log(await app.getHttpServer().address()); // to verify port

  await app.listen(3000);
}
bootstrap();


