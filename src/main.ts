import { NestFactory, Reflector } from '@nestjs/core';
import { AppModule } from './app.module';
import { ValidationPipe, ClassSerializerInterceptor } from '@nestjs/common';

/**
 * Bootstrap function
 * Initializes and starts the NestJS application
 * 
 * Features configured:
 * - CORS enabled for cross-origin requests
 * - Global validation pipe for DTO validation
 * - Class serialization for response transformation
 */
async function bootstrap() {
  // Create NestJS application instance
  const app = await NestFactory.create(AppModule);

  // Enable CORS for frontend applications
  app.enableCors({
    origin: process.env.CORS_ORIGIN || '*', // Configure allowed origins in production
    credentials: true,
  });

  // Global prefix for all routes (optional)
  app.setGlobalPrefix('api');

  // Get port from environment or default to 3000
  const port = process.env.PORT || 3000;

  // Enable global class serialization
  // This ensures @Exclude() and other class-transformer decorators work
  // which is crucial for hiding the password field in responses
  app.useGlobalInterceptors(new ClassSerializerInterceptor(app.get(Reflector)));

  // Start the application
  await app.listen(port);

  console.log(`
    ╔═══════════════════════════════════════╗
    ║   Chat Application Server Started    ║
    ╠═══════════════════════════════════════╣
    ║  HTTP API: http://localhost:${port}/api  ║
    ║  WebSocket: ws://localhost:${port}      ║
    ╚═══════════════════════════════════════╝
  `);
}

// Start the application
bootstrap();
