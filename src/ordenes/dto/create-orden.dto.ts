// DTO de creación de orden
// id, codigo, tenantId, createdAt y updatedAt los asigna el sistema
import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsDateString,
  IsEnum,
  IsInt,
  IsNotEmpty,
  IsNumber,
  IsOptional,
  IsString,
  Matches,
  Max,
  MaxLength,
  Min,
  ValidateIf,
} from 'class-validator';
import { EstadoOrden } from '../enums/estado-orden.enum';
import { TipoServicio } from '../enums/tipo-servicio.enum';

export class CreateOrdenDto {
  @ApiProperty({ description: 'Placa del vehículo', example: 'MBA1234', maxLength: 10 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(10)
  placaVehiculo: string;

  @ApiProperty({ example: 'Toyota', maxLength: 50 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  marca: string;

  @ApiProperty({ example: 'Corolla', maxLength: 50 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(50)
  modelo: string;

  @ApiProperty({ description: 'Año del vehículo', example: 2020, minimum: 1950 })
  @IsInt()
  @Min(1950)
  @Max(new Date().getFullYear() + 1)
  anio: number;

  @ApiProperty({ example: 'Ana Pérez', maxLength: 100 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  nombreCliente: string;

  @ApiProperty({ description: '7 a 14 dígitos, + opcional', example: '+593991234567' })
  @Matches(/^\+?\d{7,14}$/, {
    message: 'telefonoCliente debe tener entre 7 y 14 dígitos (se permite + al inicio)',
  })
  telefonoCliente: string;

  @ApiProperty({ enum: TipoServicio, example: TipoServicio.PINTURA })
  @IsEnum(TipoServicio)
  tipoServicio: TipoServicio;

  @ApiProperty({ description: 'Descripción del daño', example: 'Rayón profundo en puerta delantera izquierda' })
  @IsString()
  @IsNotEmpty()
  descripcionDanio: string;

  // Se puede omitir para usar RECIBIDO, pero no enviar null.
  @ApiPropertyOptional({ enum: EstadoOrden, default: EstadoOrden.RECIBIDO, example: EstadoOrden.RECIBIDO })
  @ValidateIf((_, value) => value !== undefined)
  @IsEnum(EstadoOrden)
  estado?: EstadoOrden;

  @ApiPropertyOptional({ description: 'Costo estimado en USD (2 decimales)', example: 250.5, minimum: 0 })
  @ValidateIf((_, value) => value !== undefined)
  @IsNumber({ maxDecimalPlaces: 2 })
  @Min(0)
  @Max(99999999.99)
  costoEstimado?: number;

  // Formato YYYY-MM-DD; si no se envía, se usa la fecha actual
  @ApiPropertyOptional({ description: 'YYYY-MM-DD; por defecto hoy', example: '2026-11-27', format: 'date' })
  @ValidateIf((_, value) => value !== undefined)
  @IsDateString({ strict: true })
  fechaIngreso?: string;

  @ApiPropertyOptional({ example: '2026-12-05', format: 'date', nullable: true })
  @IsOptional()
  @IsDateString({ strict: true })
  fechaEstimadaEntrega?: string | null;

  @ApiPropertyOptional({ example: 'Cliente pide color original', nullable: true })
  @IsOptional()
  @IsString()
  notas?: string | null;
}
