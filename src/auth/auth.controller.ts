
import { Body, Controller, Get, HttpCode, HttpStatus, Post, Req, UseGuards } from '@nestjs/common';
import { AuthGuard } from '@nestjs/passport';
import { CreateUserDto } from '../users/dto/create-user.dto';
import { PublicUser } from '../users/users.entity';
import { AuthService } from './auth.service';
import { LoginDto } from './dto/login.dto';
import { ApiBearerAuth, ApiCreatedResponse, ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { ApiErrors } from '../common/decorators/api-errors.decorator';
import { ResponseMessage } from '../common/interceptors/response.interceptor';
import { loginEjemplo, ok, usuarioEjemplo } from '../common/swagger/examples';

@ApiTags('Autenticación')
@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @ApiOperation({ summary: 'Registrar usuario', description: 'Público. Asigna el rol user.' })
  @ResponseMessage('Usuario registrado')
  @ApiCreatedResponse({ ...ok(usuarioEjemplo, 'Usuario registrado') })
  @ApiErrors(400, 409)
  @Post('register')
  register(@Body() dto: CreateUserDto) {
    return this.authService.register(dto);
  }

  @ApiOperation({ summary: 'Iniciar sesión', description: 'Devuelve el JWT para el botón Authorize.' })
  @ResponseMessage('Inicio de sesión correcto')
  @ApiOkResponse({ ...ok(loginEjemplo, 'Inicio de sesión correcto') })
  @ApiErrors(400, 401)
  @Post('login')
  @HttpCode(HttpStatus.OK)
  login(@Body() dto: LoginDto) {
    return this.authService.login(dto);
  }

  // Devuelve el usuario dueño del token (lo valida JwtStrategy).
  @ApiOperation({ summary: 'Perfil del usuario autenticado' })
  @ApiBearerAuth('JWT')
  @ApiOkResponse({ ...ok(usuarioEjemplo) })
  @ApiErrors(401)
  @Get('profile')
  @UseGuards(AuthGuard('jwt'))
  profile(@Req() request: { user: PublicUser }) {
    return request.user;
  }
}
