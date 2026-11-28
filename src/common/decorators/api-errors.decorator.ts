import { applyDecorators } from '@nestjs/common';
import { ApiResponse } from '@nestjs/swagger';
import { ErrorResponseDto } from '../dto/error-response.dto';

type ErrorCode = 400 | 401 | 403 | 404 | 409;

const catalog: Record<ErrorCode, { error: string; description: string; message: string | string[] }> = {
  400: { error: 'Bad Request', description: 'Datos inválidos', message: ['placaVehiculo should not be empty'] },
  401: { error: 'Unauthorized', description: 'Token ausente, inválido o expirado', message: 'Se requiere un token Bearer.' },
  403: { error: 'Forbidden', description: 'Rol sin permiso o no es el propietario', message: 'Forbidden resource' },
  404: { error: 'Not Found', description: 'Recurso no encontrado', message: 'No existe una orden con id 00000000-0000-4000-8000-000000000001' },
  409: { error: 'Conflict', description: 'Conflicto con datos existentes', message: 'Ya existe un usuario con ese email.' },
};

/** Documenta errores con el formato único. Uso: @ApiErrors(400, 401, 403) */
export function ApiErrors(...codes: ErrorCode[]) {
  return applyDecorators(
    ...codes.map((status) => {
      const { error, description, message } = catalog[status];
      return ApiResponse({
        status,
        description,
        type: ErrorResponseDto,
        example: { statusCode: status, message, error, path: '/ordenes', timestamp: '2026-11-27T12:00:00.000Z' },
      });
    }),
  );
}
