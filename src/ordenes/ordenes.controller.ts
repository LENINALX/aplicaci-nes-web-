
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
	Query,
	Req,
	UseGuards,
} from '@nestjs/common';
import { CreateOrdenDto } from './dto/create-orden.dto';
import { PaginationQueryDto } from './dto/pagination-query.dto';
import { UpdateOrdenDto } from './dto/update-orden.dto';
import { OrdenesService } from './ordenes.service';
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
import { ok, ordenEjemplo, paginado } from '../common/swagger/examples';

@ApiTags('Órdenes de reparación')
@Controller('ordenes')
export class OrdenesController {
	constructor(private readonly ordenesService: OrdenesService) {}

	@ApiOperation({ summary: 'Listar órdenes (paginado, búsqueda y filtros)', description: 'Solo admin.' })
	@ApiBearerAuth('JWT')
	@ApiOkResponse({ description: 'Listado paginado', ...paginado(ordenEjemplo) })
	@ApiErrors(400, 401, 403)
	@Get()
	@UseGuards(JwtAuthGuard, RolesGuard)
	@Roles(Role.ADMIN)
	findAll(@Query() query: PaginationQueryDto) {
		return this.ordenesService.findAll(query);
	}

	@ApiOperation({ summary: 'Obtener una orden por id', description: 'Público.' })
	@ApiParam({ name: 'id', description: 'UUID v4 de la orden', example: '3f6b2c1e-8a4d-4c2b-9e7f-1a2b3c4d5e6f' })
	@ApiOkResponse({ ...ok(ordenEjemplo) })
	@ApiErrors(400, 404)
	@Get(':id')
	findOne(@Param('id', new ParseUUIDPipe({ version: '4' })) id: string) {
		return this.ordenesService.findOne(id);
	}

	@ApiOperation({ summary: 'Crear orden', description: 'admin o user. El usuario autenticado queda como propietario.' })
	@ApiBearerAuth('JWT')
	@ResponseMessage('Orden creada')
	@ApiCreatedResponse({ description: 'Orden creada', ...ok(ordenEjemplo, 'Orden creada') })
	@ApiErrors(400, 401, 403)
	@Post()
	@UseGuards(JwtAuthGuard, RolesGuard)
	@Roles(Role.ADMIN, Role.USER)
	create(
		@Body() createOrdenDto: CreateOrdenDto,
		@Req() request: { user: PublicUser },
	) {
		return this.ordenesService.create(createOrdenDto, request.user.id);
	}

	@ApiOperation({ summary: 'Actualizar orden', description: 'Propietario o admin.' })
	@ApiBearerAuth('JWT')
	@ApiParam({ name: 'id', description: 'UUID v4 de la orden', example: '3f6b2c1e-8a4d-4c2b-9e7f-1a2b3c4d5e6f' })
	@ResponseMessage('Orden actualizada')
	@ApiOkResponse({ ...ok({ ...ordenEjemplo, estado: 'EN_REPARACION' }, 'Orden actualizada') })
	@ApiErrors(400, 401, 403, 404)
	@Patch(':id')
	@UseGuards(JwtAuthGuard, RolesGuard)
	@Roles(Role.ADMIN, Role.USER)
	update(
		@Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
		@Body() updateOrdenDto: UpdateOrdenDto,
		@Req() request: { user: PublicUser },
	) {
		return this.ordenesService.update(id, updateOrdenDto, request.user);
	}

	@ApiOperation({ summary: 'Eliminar orden', description: 'Propietario o admin.' })
	@ApiBearerAuth('JWT')
	@ApiParam({ name: 'id', description: 'UUID v4 de la orden', example: '3f6b2c1e-8a4d-4c2b-9e7f-1a2b3c4d5e6f' })
	@ApiNoContentResponse({ description: 'Orden eliminada (sin cuerpo)' })
	@ApiErrors(400, 401, 403, 404)
	@Delete(':id')
	@UseGuards(JwtAuthGuard, RolesGuard)
	@Roles(Role.ADMIN, Role.USER)
	@HttpCode(HttpStatus.NO_CONTENT)
	remove(
		@Param('id', new ParseUUIDPipe({ version: '4' })) id: string,
		@Req() request: { user: PublicUser },
	) {
		return this.ordenesService.remove(id, request.user);
	}
}
