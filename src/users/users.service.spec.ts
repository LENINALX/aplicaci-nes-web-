import { ConflictException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { QueryFailedError } from 'typeorm';
import { Role } from '../common/enums/role.enum';
import { User } from './users.entity';
import { UsersService } from './users.service';

describe('UsersService', () => {
  let service: UsersService;

  // Repositorio simulado: ninguna prueba toca la base de datos real.
  const mockRepo = {
    existsBy: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    findOne: jest.fn(),
    findOneBy: jest.fn(),
  };

  const data = { nombre: 'Ana', email: 'ana@taller.com', passwordHash: 'hash-bcrypt' };

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [UsersService, { provide: getRepositoryToken(User), useValue: mockRepo }],
    }).compile();
    service = module.get(UsersService);
  });

  describe('create', () => {
    it('crea el usuario y no devuelve el passwordHash', async () => {
      // Arrange
      const entidad = { ...data };
      const guardado = { id: 'u-1', ...data, role: Role.USER, tenantId: 'default' };
      mockRepo.existsBy.mockResolvedValue(false);
      mockRepo.create.mockReturnValue(entidad);
      mockRepo.save.mockResolvedValue(guardado);

      // Act
      const result = await service.create(data);

      // Assert
      expect(mockRepo.existsBy).toHaveBeenCalledWith({ email: 'ana@taller.com' });
      expect(mockRepo.create).toHaveBeenCalledWith(data);
      expect(mockRepo.save).toHaveBeenCalledWith(entidad);
      expect(result).toEqual({ id: 'u-1', nombre: 'Ana', email: 'ana@taller.com', role: Role.USER, tenantId: 'default' });
      expect(result).not.toHaveProperty('passwordHash');
    });

    it('lanza ConflictException si el email ya existe', async () => {
      // Arrange
      mockRepo.existsBy.mockResolvedValue(true);

      // Act + Assert
      await expect(service.create(data)).rejects.toThrow(ConflictException);
      expect(mockRepo.existsBy).toHaveBeenCalledWith({ email: data.email });
      expect(mockRepo.save).not.toHaveBeenCalled();
    });

    it('lanza ConflictException si la BD rechaza el email por restricción única (registro simultáneo)', async () => {
      // Arrange
      const error = new QueryFailedError('INSERT', [], Object.assign(new Error('duplicate'), { code: '23505' }));
      mockRepo.existsBy.mockResolvedValue(false);
      mockRepo.create.mockReturnValue(data);
      mockRepo.save.mockRejectedValue(error);

      // Act + Assert
      await expect(service.create(data)).rejects.toThrow(ConflictException);
    });

    it('propaga cualquier otro error de la BD sin convertirlo', async () => {
      // Arrange
      const error = new Error('conexión perdida');
      mockRepo.existsBy.mockResolvedValue(false);
      mockRepo.create.mockReturnValue(data);
      mockRepo.save.mockRejectedValue(error);

      // Act + Assert
      await expect(service.create(data)).rejects.toBe(error);
    });
  });

  it('findByEmailWithPassword consulta el email incluyendo el passwordHash', async () => {
    // Arrange
    const user = { id: 'u-1', ...data };
    mockRepo.findOne.mockResolvedValue(user);

    // Act
    const result = await service.findByEmailWithPassword(data.email);

    // Assert
    expect(result).toBe(user);
    expect(mockRepo.findOne).toHaveBeenCalledWith({
      where: { email: data.email },
      select: expect.objectContaining({ passwordHash: true }),
    });
  });

  it('findById busca por id', async () => {
    // Arrange
    mockRepo.findOneBy.mockResolvedValue(null);

    // Act
    const result = await service.findById('u-9');

    // Assert
    expect(result).toBeNull();
    expect(mockRepo.findOneBy).toHaveBeenCalledWith({ id: 'u-9' });
  });
});
