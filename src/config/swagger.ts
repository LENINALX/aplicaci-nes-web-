import { INestApplication } from '@nestjs/common';
import { DocumentBuilder, SwaggerModule } from '@nestjs/swagger';

export function setupSwagger(app: INestApplication): void {
  const config = new DocumentBuilder()
    .setTitle('Auto Body Ops API')
    .setDescription(
      'API de órdenes de reparación, clientes y vehículos para talleres de enderezada y pintura.\n\n' +
        '**Autenticación:** ejecuta `POST /auth/login`, copia `data.access_token` y pégalo en **Authorize**.\n\n' +
        '**Formato:** éxito `{ data, message }` (listados paginados: `{ data, meta, message }`); ' +
        'error `{ statusCode, message, error, path, timestamp }`.',
    )
    .setVersion('3.0.0')
    .addBearerAuth({ type: 'http', scheme: 'bearer', bearerFormat: 'JWT' }, 'JWT')
    .build();

  const document = SwaggerModule.createDocument(app, config);
  SwaggerModule.setup('api/docs', app, document, {
    swaggerOptions: { persistAuthorization: true },
  });
}
