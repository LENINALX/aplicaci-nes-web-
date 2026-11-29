import { ApiProperty, ApiPropertyOptional } from '@nestjs/swagger';
import {
  IsEmail,
  IsNotEmpty,
  IsString,
  MaxLength,
  Matches,
  ValidateIf,
} from 'class-validator';

export class CreateClienteDto {
  @ApiProperty({ example: 'Ana Pérez', maxLength: 100 })
  @IsString()
  @IsNotEmpty()
  @MaxLength(100)
  nombreCompleto: string;

  @ApiProperty({ description: '7 a 14 dígitos, + opcional', example: '+593991234567' })
  @IsString()
  @Matches(/^\+?\d{7,14}$/, {
    message: 'telefono debe tener entre 7 y 14 dígitos (se permite + al inicio)',
  })
  telefono: string;

  @ApiPropertyOptional({ example: 'ana@example.com', maxLength: 120 })
  @ValidateIf((_, value) => value !== undefined)
  @IsEmail()
  @MaxLength(120)
  email?: string;
}
