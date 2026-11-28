import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Role } from '../common/enums/role.enum';
import { CreateOrdenDto } from './dto/create-orden.dto';
import { OrdenesSortBy, PaginationQueryDto, SortOrder } from './dto/pagination-query.dto';
import { OrdenReparacion } from './entities/orden-reparacion.entity';
import { OrdenesService } from './ordenes.service';

describe('OrdenesService', () => {
  let service: OrdenesService;

  // QueryBuilder encadenable simulado para findAll.
  const qb = {
    andWhere: jest.fn().mockReturnThis(),
    orderBy: jest.fn().mockReturnThis(),
    addOrderBy: jest.fn().mockReturnThis(),
    skip: jest.fn().mockReturnThis(),
    take: jest.fn().mockReturnThis(),
    getManyAndCount: jest.fn(),
  };

  const mockRepo = {
    findOneBy: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    merge: jest.fn(),
    remove: jest.fn(),
    createQueryBuilder: jest.fn(() => qb),
  };

  const dueno = { id: 'u-1', role: Role.USER };
  const otroUsuario = { id: 'u-2', role: Role.USER };
  const admin = { id: 'admin-1', role: Role.ADMIN };
  const ordenDe = (ownerId: string) => ({ id: 'o-1', codigo: 'OR-2026-ABCD1234', ownerId }) as OrdenReparacion;

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [OrdenesService, { provide: getRepositoryToken(OrdenReparacion), useValue: mockRepo }],
    }).compile();
    service = module.get(OrdenesService);
  });

  describe('findOne', () => {
    it('devuelve la orden si existe', async () => {
      const orden = ordenDe('u-1');
      mockRepo.findOneBy.mockResolvedValue(orden);

      await expect(service.findOne('o-1')).resolves.toBe(orden);
      expect(mockRepo.findOneBy).toHaveBeenCalledWith({ id: 'o-1' });
    });

    it('lanza NotFoundException si la orden no existe', async () => {
      mockRepo.findOneBy.mockResolvedValue(null);

      await expect(service.findOne('no-existe')).rejects.toThrow(NotFoundException);
    });
  });

  describe('create', () => {
    it('asigna el dueño y genera un código OR-<año>-XXXXXXXX', async () => {
      // Arrange
      const dto = { placaVehiculo: 'ABC-1234', marca: 'Toyota' } as CreateOrdenDto;
      mockRepo.create.mockImplementation((e) => e);
      mockRepo.save.mockImplementation(async (e) => ({ id: 'o-1', ...e }));

      // Act
      const result = await service.create(dto, 'u-1');

      // Assert
      const year = new Date().getFullYear();
      expect(mockRepo.create).toHaveBeenCalledWith(
        expect.objectContaining({ ...dto, ownerId: 'u-1', codigo: expect.stringMatching(new RegExp(`^OR-${year}-[0-9A-F]{8}$`)) }),
      );
      expect(mockRepo.save).toHaveBeenCalledTimes(1);
      expect(result.id).toBe('o-1');
      expect(result.ownerId).toBe('u-1');
    });
  });

  describe('update (regla de propiedad)', () => {
    it('el dueño puede modificar su orden', async () => {
      const orden = ordenDe('u-1');
      mockRepo.findOneBy.mockResolvedValue(orden);
      mockRepo.save.mockResolvedValue(orden);

      await service.update('o-1', { marca: 'Kia' }, dueno);

      expect(mockRepo.merge).toHaveBeenCalledWith(orden, { marca: 'Kia' });
      expect(mockRepo.save).toHaveBeenCalledWith(orden);
    });

    it('un usuario que no es dueño recibe ForbiddenException y no se guarda nada', async () => {
      mockRepo.findOneBy.mockResolvedValue(ordenDe('u-1'));

      await expect(service.update('o-1', { marca: 'Kia' }, otroUsuario)).rejects.toThrow(ForbiddenException);
      expect(mockRepo.merge).not.toHaveBeenCalled();
      expect(mockRepo.save).not.toHaveBeenCalled();
    });

    it('un administrador puede modificar órdenes de otros usuarios', async () => {
      const orden = ordenDe('u-1');
      mockRepo.findOneBy.mockResolvedValue(orden);
      mockRepo.save.mockResolvedValue(orden);

      await expect(service.update('o-1', { marca: 'Kia' }, admin)).resolves.toBe(orden);
    });

    it('lanza NotFoundException al modificar una orden inexistente', async () => {
      mockRepo.findOneBy.mockResolvedValue(null);

      await expect(service.update('x', {}, dueno)).rejects.toThrow(NotFoundException);
      expect(mockRepo.save).not.toHaveBeenCalled();
    });
  });

  describe('remove', () => {
    it('el dueño puede eliminar su orden', async () => {
      const orden = ordenDe('u-1');
      mockRepo.findOneBy.mockResolvedValue(orden);

      await service.remove('o-1', dueno);

      expect(mockRepo.remove).toHaveBeenCalledWith(orden);
    });

    it('un usuario que no es dueño no puede eliminar', async () => {
      mockRepo.findOneBy.mockResolvedValue(ordenDe('u-1'));

      await expect(service.remove('o-1', otroUsuario)).rejects.toThrow(ForbiddenException);
      expect(mockRepo.remove).not.toHaveBeenCalled();
    });
  });

  describe('findAll', () => {
    it('aplica filtros, búsqueda, orden y paginación y calcula el meta', async () => {
      // Arrange
      const query = {
        page: 2,
        limit: 10,
        estado: 'RECIBIDO',
        tipoServicio: 'PINTURA',
        q: '  toyota ',
        sortBy: OrdenesSortBy.CODIGO,
        sortOrder: SortOrder.ASC,
      } as unknown as PaginationQueryDto;
      qb.getManyAndCount.mockResolvedValue([[ordenDe('u-1')], 25]);

      // Act
      const result = await service.findAll(query);

      // Assert
      expect(qb.andWhere).toHaveBeenCalledWith('orden.estado = :estado', { estado: 'RECIBIDO' });
      expect(qb.andWhere).toHaveBeenCalledWith('orden.tipoServicio = :tipoServicio', { tipoServicio: 'PINTURA' });
      expect(qb.andWhere).toHaveBeenCalledWith(expect.stringContaining('ILIKE'), { search: '%toyota%' });
      expect(qb.orderBy).toHaveBeenCalledWith('orden.codigo', SortOrder.ASC);
      expect(qb.skip).toHaveBeenCalledWith(10);
      expect(qb.take).toHaveBeenCalledWith(10);
      expect(result.meta).toEqual({ totalItems: 25, totalPages: 3, page: 2, limit: 10 });
    });

    it('sin filtros ordena por createdAt DESC por defecto', async () => {
      qb.getManyAndCount.mockResolvedValue([[], 0]);

      const result = await service.findAll({ page: 1, limit: 5 } as PaginationQueryDto);

      expect(qb.andWhere).not.toHaveBeenCalled();
      expect(qb.orderBy).toHaveBeenCalledWith('orden.createdAt', SortOrder.DESC);
      expect(qb.skip).toHaveBeenCalledWith(0);
      expect(result).toEqual({ data: [], meta: { totalItems: 0, totalPages: 0, page: 1, limit: 5 } });
    });
  });
});
