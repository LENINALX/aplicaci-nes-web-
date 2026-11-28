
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
import { CreateClienteDto } from './dto/create-cliente.dto';
import { UpdateClienteDto } from './dto/update-cliente.dto';
import { ClientesService } from './clientes.service';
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
import { clienteEjemplo, ok, vehiculoEjemplo } from '../common/swagger/examples';

@ApiTags('Clientes')
@Controller('clientes')
export class ClientesController {
  constructor(private readonly clientesService: ClientesService) {}

  @ApiOperation({ summary: 'Listar clientes', description: 'Solo admin.' })
  @ApiBearerAuth('JWT')
  @ApiOkResponse({ ...ok([clienteEjemplo]) })
  @ApiErrors(401, 403)
  @Get()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN)
  findAll() {
    return this.clientesService.findAll();
  }

  @ApiOperation({ summary: 'Vehículos de un cliente', description: 'Público.' })
  @ApiParam({ name: 'id', description: 'UUID v4 del cliente', example: '3f6b2c1e-8a4d-4c2b-9e7f-1a2b3c4d5e6f' })
  @ApiOkResponse({ ...ok([vehiculoEjemplo]) })
  @ApiErrors(400, 404)
  @Get(':id/vehiculos')
  findVehiculos(@Param('id', new ParseUUIDPipe({ version: '4' })) id: string) {
    return this.clientesService.findVehiculos(id);
  }

  @ApiOperation({ summary: 'Obtener un cliente por id', description: 'Público.' })
  @ApiParam({ name: 'id', description: 'UUID v4 del cliente', example: '3f6b2c1e-8a4d-4c2b-9e7f-1a2b3c4d5e6f' })
  @ApiOkResponse({ ...ok(clienteEjemplo) })
  @ApiErrors(400, 404)
  @Get(':id')
  findOne(@Param('id', new ParseUUIDPipe({ version: '4' })) id: string) {
    return this.clientesService.findOne(id);
  }

  @ApiOperation({ summary: 'Crear cliente', description: 'admin o user. El usuario autenticado queda como propietario.' })
  @ApiBearerAuth('JWT')
  @ResponseMessage('Cliente creado')
  @ApiCreatedResponse({ ...ok(clienteEjemplo, 'Cliente creado') })
  @ApiErrors(400, 401, 403)
  @Post()
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.USER)
  create(
    @Body() createClienteDto: CreateClienteDto,
    @Req() request: { user: PublicUser },
  ) {
    return this.clientesService.create(createClienteDto, request.user.id);
  }

  @ApiOperation({ summary: 'Actualizar cliente', description: 'Propietario o admin.' })
  @ApiBearerAuth('JWT')
  @ApiParam({ name: 'id', description: 'UUID v4 del cliente', example: '3f6b2c1e-8a4d-4c2b-9e7f-1a2b3c4d5e6f' })
  @ResponseMessage('Cliente actualizado')
  @ApiOkResponse({ ...ok(clienteEjemplo, 'Cliente actualizado') })
  @ApiErrors(400, 401, 403, 404)
  @Patch(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.USER)
  update(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @Body() updateClienteDto: UpdateClienteDto,
    @Req() request: { user: PublicUser },
  ) {
    return this.clientesService.update(id, updateClienteDto, request.user);
  }

  @ApiOperation({ summary: 'Eliminar cliente', description: 'Propietario o admin. Falla con 409 si tiene vehículos.' })
  @ApiBearerAuth('JWT')
  @ApiParam({ name: 'id', description: 'UUID v4 del cliente', example: '3f6b2c1e-8a4d-4c2b-9e7f-1a2b3c4d5e6f' })
  @ApiNoContentResponse({ description: 'Cliente eliminado (sin cuerpo)' })
  @ApiErrors(400, 401, 403, 404, 409)
  @Delete(':id')
  @UseGuards(JwtAuthGuard, RolesGuard)
  @Roles(Role.ADMIN, Role.USER)
  @HttpCode(HttpStatus.NO_CONTENT)
  remove(
    @Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
    @Req() request: { user: PublicUser },
  ) {
    return this.clientesService.remove(id, request.user);
  }
}
