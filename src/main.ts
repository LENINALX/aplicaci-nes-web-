import { NestFactory } from '@nestjs/core';
import { ConfigService } from '@nestjs/config';
import { AppModule } from './app.module';
import { setupSwagger } from './config/swagger';

async function bootstrap() {
	const app = await NestFactory.create(AppModule);
	// ValidationPipe, filtro de errores e interceptor de respuesta: ver CommonModule.
	setupSwagger(app);
	const config = app.get(ConfigService);
	app.enableShutdownHooks();
	await app.listen(config.getOrThrow<number>('PORT'));
}

void bootstrap();
