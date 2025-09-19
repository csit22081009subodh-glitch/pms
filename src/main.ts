import { ValidationPipe } from '@nestjs/common';
import { NestFactory } from '@nestjs/core';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';
import { AppModule } from './app.module';

async function bootstrap() {
  const app = await NestFactory.create(AppModule);

  // app.enableCors({
  //   origin: '*',
  //   methods: 'GET,HEAD,PUT,PATCH,POST,DELETE',
  //   credentials: true,
  // });

  app.useGlobalPipes(
    new ValidationPipe({
      whitelist: true,
      forbidNonWhitelisted: true,
      transform: true,
      transformOptions: {
        enableImplicitConversion: true,
      },
    }),
  );

  app.setGlobalPrefix('pms-backend/api');

  const config = new DocumentBuilder()
    .setTitle('Project Management System')
    .setDescription('API documentation')
    .setVersion('1.0')
    .addBearerAuth()
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('pms-backend/docs', app, document, {
    swaggerOptions: {
      apisSorter: 'alpha',
      tagsSorter: 'alpha',
      operationsSorter: 'alpha',
    },
    jsonDocumentUrl: 'pms-backend/docs-json', // exposes /docs-json
    customSiteTitle: 'API Docs',
  });

  const port = Number(process.env.PORT) || 3005;
  await app.listen(port);
  console.log(`API running on http://localhost:${port}/pms-backend/api`);
  console.log(`Swagger UI: http://localhost:${port}/pms-backend/docs`);
  console.log(`OpenAPI JSON: http://localhost:${port}/pms-backend/docs-json`);
}
void bootstrap();
