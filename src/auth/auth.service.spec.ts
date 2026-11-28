import { UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { Test, TestingModule } from '@nestjs/testing';
import * as bcrypt from 'bcrypt';
import { Role } from '../common/enums/role.enum';
import { UsersService } from '../users/users.service';
import { AuthService } from './auth.service';

// JwtService simulado (@nestjs/jwt se publica como ESM y aquí solo se necesita el token del proveedor).
jest.mock('@nestjs/jwt', () => ({ JwtService: class JwtService {} }));

// bcrypt simulado: las pruebas no calculan hashes reales.
jest.mock('bcrypt', () => ({
  hash: jest.fn(),
  hashSync: jest.fn().mockReturnValue('dummy-hash'),
  compare: jest.fn(),
}));

describe('AuthService', () => {
  let service: AuthService;

  const mockUsersService = { create: jest.fn(), findByEmailWithPassword: jest.fn() };
  const mockJwtService = { signAsync: jest.fn() };
  const mockedBcrypt = bcrypt as jest.Mocked<typeof bcrypt>;

  const usuario = {
    id: 'u-1',
    nombre: 'Ana',
    email: 'ana@taller.com',
    role: Role.USER,
    tenantId: 'default',
    passwordHash: 'hash-guardado',
  };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        AuthService,
        { provide: UsersService, useValue: mockUsersService },
        { provide: JwtService, useValue: mockJwtService },
      ],
    }).compile();
    service = module.get(AuthService);
  });

  describe('register', () => {
    it('guarda el hash de la contraseña, nunca la contraseña en texto plano', async () => {
      // Arrange
      (mockedBcrypt.hash as jest.Mock).mockResolvedValue('hash-nuevo');
      const { passwordHash, ...publico } = usuario;
      mockUsersService.create.mockResolvedValue(publico);

      // Act
      const result = await service.register({ nombre: 'Ana', email: 'ana@taller.com', password: 'Secreta123' });

      // Assert
      expect(mockedBcrypt.hash).toHaveBeenCalledWith('Secreta123', 10);
      expect(mockUsersService.create).toHaveBeenCalledWith({
        nombre: 'Ana',
        email: 'ana@taller.com',
        passwordHash: 'hash-nuevo',
      });
      expect(result).toEqual(publico);
    });
  });

  describe('login', () => {
    it('con credenciales válidas devuelve un access_token Bearer', async () => {
      // Arrange
      mockUsersService.findByEmailWithPassword.mockResolvedValue(usuario);
      (mockedBcrypt.compare as jest.Mock).mockResolvedValue(true);
      mockJwtService.signAsync.mockResolvedValue('jwt-firmado');

      // Act
      const result = await service.login({ email: usuario.email, password: 'Secreta123' });

      // Assert
      expect(mockUsersService.findByEmailWithPassword).toHaveBeenCalledWith(usuario.email);
      expect(mockedBcrypt.compare).toHaveBeenCalledWith('Secreta123', 'hash-guardado');
      expect(mockJwtService.signAsync).toHaveBeenCalledWith({ sub: 'u-1', email: usuario.email, role: Role.USER });
      expect(result).toEqual({ access_token: 'jwt-firmado', token_type: 'Bearer' });
    });

    it('lanza UnauthorizedException si la contraseña es incorrecta', async () => {
      // Arrange
      mockUsersService.findByEmailWithPassword.mockResolvedValue(usuario);
      (mockedBcrypt.compare as jest.Mock).mockResolvedValue(false);

      // Act + Assert
      await expect(service.login({ email: usuario.email, password: 'mala' })).rejects.toThrow(UnauthorizedException);
      expect(mockJwtService.signAsync).not.toHaveBeenCalled();
    });

    it('lanza UnauthorizedException si el email no existe (y compara contra un hash ficticio)', async () => {
      // Arrange
      mockUsersService.findByEmailWithPassword.mockResolvedValue(null);
      (mockedBcrypt.compare as jest.Mock).mockResolvedValue(false);

      // Act + Assert
      await expect(service.login({ email: 'nadie@taller.com', password: 'x' })).rejects.toThrow(UnauthorizedException);
      expect(mockedBcrypt.compare).toHaveBeenCalledWith('x', 'dummy-hash');
      expect(mockJwtService.signAsync).not.toHaveBeenCalled();
    });
  });
});
