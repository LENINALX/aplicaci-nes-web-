import { ApiProperty } from '@nestjs/swagger';

/** Formato único de error de toda la API (lo usa el filtro y Swagger). */
export class ErrorResponseDto {
  @ApiProperty({ example: 404 })
  statusCode: number;

  @ApiProperty({
    oneOf: [{ type: 'string' }, { type: 'array', items: { type: 'string' } }],
    example: 'No existe una orden con id 00000000-0000-4000-8000-000000000001',
  })
  message: string | string[];

  @ApiProperty({ example: 'Not Found' })
  error: string;

  @ApiProperty({ example: '/ordenes/00000000-0000-4000-8000-000000000001' })
  path: string;

  @ApiProperty({ example: '2026-11-27T12:00:00.000Z' })
  timestamp: string;
}
