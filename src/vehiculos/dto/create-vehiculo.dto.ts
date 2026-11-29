import { ApiProperty } from '@nestjs/swagger';
import {
  IsInt,
  IsNotEmpty,
  IsString,
  Max,
  MaxLength,
  Min,
  IsUUID,
  Matches,
} from 'class-validator';

export class CreateVehiculoDto {
  @ApiProperty({ description: '5 a 10 caracteres: A-Z, 0-9 y guion', example: 'MBA1234' })
  @IsString()
  @Matches(/^[A-Z0-9-]{5,10}$/, {
    message: 'placa debe tener entre 5 y 10 caracteres alfanuméricos',
  })
  placa: string;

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

  @ApiProperty({ example: 2020, minimum: 1950 })
  @IsInt()
  @Min(1950)
  @Max(new Date().getFullYear() + 1)
  anio: number;

  @ApiProperty({ description: 'UUID v4 del cliente', example: '8f2d78df-55a7-4a24-8eef-4626bfbd9ee4', format: 'uuid' })
  @IsUUID('4')
  clienteId: string;
}
