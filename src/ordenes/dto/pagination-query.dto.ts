import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import { Transform, Type } from 'class-transformer';
import {
  IsEnum,
  IsInt,
  IsOptional,
  IsString,
  Max,
  MaxLength,
  Min,
} from 'class-validator';
import { EstadoOrden } from '../enums/estado-orden.enum';
import { TipoServicio } from '../enums/tipo-servicio.enum';

export enum OrdenesSortBy {
  CODIGO = 'codigo',
  FECHA_INGRESO = 'fechaIngreso',
  CREATED_AT = 'createdAt',
  COSTO_ESTIMADO = 'costoEstimado',
}

export enum SortOrder {
  ASC = 'ASC',
  DESC = 'DESC',
}

export class PaginationQueryDto {
  @ApiPropertyOptional({ description: 'Página', default: 1, minimum: 1, example: 1 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  page = 1;

  @ApiPropertyOptional({ description: 'Resultados por página', default: 10, minimum: 1, maximum: 100, example: 10 })
  @IsOptional()
  @Type(() => Number)
  @IsInt()
  @Min(1)
  @Max(100)
  limit = 10;

  @ApiPropertyOptional({ description: 'Busca en código, placa, marca, modelo, cliente y daño', example: 'Toyota' })
  @IsOptional()
  @Transform(({ value }) =>
    typeof value === 'string' ? value.trim() : value,
  )
  @IsString()
  @MaxLength(100)
  q?: string;

  @ApiPropertyOptional({ enum: EstadoOrden, description: 'Filtrar por estado' })
  @IsOptional()
  @IsEnum(EstadoOrden)
  estado?: EstadoOrden;

  @ApiPropertyOptional({ enum: TipoServicio, description: 'Filtrar por tipo de servicio' })
  @IsOptional()
  @IsEnum(TipoServicio)
  tipoServicio?: TipoServicio;

  @ApiPropertyOptional({ enum: OrdenesSortBy, default: OrdenesSortBy.CREATED_AT })
  @IsOptional()
  @IsEnum(OrdenesSortBy)
  sortBy: OrdenesSortBy = OrdenesSortBy.CREATED_AT;

  @ApiPropertyOptional({ enum: SortOrder, default: SortOrder.DESC })
  @IsOptional()
  @IsEnum(SortOrder)
  sortOrder: SortOrder = SortOrder.DESC;
}
