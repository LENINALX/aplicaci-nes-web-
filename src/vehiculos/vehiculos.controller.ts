
import { Role } from '../common/enums/role.enum';
import { Roles } from '../security/roles.decorator';
import { RolesGuard } from '../security/roles.guard';
import { PublicUser } from '../users/users.entity';
import { JwtAuthGuard } from '../security/jwt-auth.guard';
import {
  Body,
  Controller,
  Delete,
  Get,
  HttpCode,
  HttpStatus,
  Param,
  ParseUUIDPipe,
  Patch,
  Post,
  Req,
  UseGuards,
} from '@nestjs/common';
import { CreateVehiculoDto } from './dto/create-vehiculo.dto';
import { UpdateVehiculoDto } from './dto/update-vehiculo.dto';
import { VehiculosService } from './vehiculos.service';
import {
  ApiBearerAuth,
  ApiCreatedResponse,
  ApiNoContentResponse,
  ApiOkResponse,
  ApiOperation,
  ApiParam,
  ApiTags,
} from '@nestjs/swagger';
import { ApiErrors } from '../common/decorators/api-errors.decorator';
import { ResponseMessage } from '../common/interceptors/response.interceptor';
import { ok, vehiculoEjemplo } from '../common/swagger/examples';

@ApiTags('Vehículos')
@Controller('vehiculos')
export class VehiculosController {
  constructor(private readonly vehiculosService: VehiculosService) {}

  @ApiOperation({ summary: 'Listar vehículos', description: 'Solo admin.' })
  @ApiBearerAuth('JWT')
  @ApiOkResponse({ ...ok([vehiculoEjemplo]) })
  @ApiErrors(401, 403)
  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  findAll() {
    return this.vehiculosService.findAll();
  }

  @ApiOperation({ summary: 'Obtener un vehículo por id', description: 'Público.' })
  @ApiParam({ name: 'id', description: 'UUID v4 del vehículo', example: '3f6b2c1e-8a4d-4c2b-9e7f-1a2b3c4d5e6f' })
  @ApiOkResponse({ ...ok(vehiculoEjemplo) })
  @ApiErrors(400, 404)
  @Get(':id')
  findOne(@Param('id', new ParseUUIDPipe({ version: '4' })) id: string) {
    return this.vehiculosService.findOne(id);
  }

  @ApiOperation({ summary: 'Registrar vehículo', description: 'admin o user. El cliente debe existir.' })
  @ApiBearerAuth('JWT')
  @ResponseMessage('Vehículo registrado')
  @ApiCreatedResponse({ ...ok(vehiculoEjemplo, 'Vehículo registrado') })
  @ApiErrors(400, 401, 403, 404)
  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.USER)
  create(
    @Body() createVehiculoDto: CreateVehiculoDto,
    @Req() request: { user: PublicUser },
  ) {
    return this.vehiculosService.create(createVehiculoDto, request.user.id);
  }

  @ApiOperation({ summary: 'Actualizar vehículo', description: 'Propietario o admin.' })
  @ApiBearerAuth('JWT')
  @ApiParam({ name: 'id', description: 'UUID v4 del vehículo', example: '3f6b2c1e-8a4d-4c2b-9e7f-1a2b3c4d5e6f' })
  @ResponseMessage('Vehículo actualizado')
  @ApiOkResponse({ ...ok(vehiculoEjemplo, 'Vehículo actualizado') })
  @ApiErrors(400, 401, 403, 404)
  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.USER)
  update(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @Body() updateVehiculoDto: UpdateVehiculoDto,
    @Req() request: { user: PublicUser },
  ) {
    return this.vehiculosService.update(id, updateVehiculoDto, request.user);
  }

  @ApiOperation({ summary: 'Eliminar vehículo', description: 'Propietario o admin.' })
  @ApiBearerAuth('JWT')
  @ApiParam({ name: 'id', description: 'UUID v4 del vehículo', example: '3f6b2c1e-8a4d-4c2b-9e7f-1a2b3c4d5e6f' })
  @ApiNoContentResponse({ description: 'Vehículo eliminado (sin cuerpo)' })
  @ApiErrors(400, 401, 403, 404)
  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.USER)
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @Req() request: { user: PublicUser },
  ) {
    return this.vehiculosService.remove(id, request.user);
  }
}
