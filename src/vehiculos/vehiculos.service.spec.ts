import { ForbiddenException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Cliente } from '../clientes/entities/cliente.entity';
import { Role } from '../common/enums/role.enum';
import { CreateVehiculoDto } from './dto/create-vehiculo.dto';
import { Vehiculo } from './entities/vehiculo.entity';
import { VehiculosService } from './vehiculos.service';

describe('VehiculosService', () => {
  let service: VehiculosService;

  const vehiculosRepo = {
    find: jest.fn(),
    findOne: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    merge: jest.fn(),
    remove: jest.fn(),
  };
  const clientesRepo = { findOneBy: jest.fn() };

  const dueno = { id: 'u-1', role: Role.USER };
  const otroUsuario = { id: 'u-2', role: Role.USER };
  const cliente = { id: 'c-1', nombreCompleto: 'Luis Pérez' } as Cliente;
  const vehiculoDe = (ownerId: string) => ({ id: 'v-1', placa: 'ABC-1234', ownerId, cliente }) as Vehiculo;

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        VehiculosService,
        { provide: getRepositoryToken(Vehiculo), useValue: vehiculosRepo },
        { provide: getRepositoryToken(Cliente), useValue: clientesRepo },
      ],
    }).compile();
    service = module.get(VehiculosService);
  });

  it('findAll incluye el cliente y ordena por placa', async () => {
    vehiculosRepo.find.mockResolvedValue([]);

    await service.findAll();

    expect(vehiculosRepo.find).toHaveBeenCalledWith({ relations: { cliente: true }, order: { placa: 'ASC' } });
  });

  it('findOne lanza NotFoundException si el vehículo no existe', async () => {
    vehiculosRepo.findOne.mockResolvedValue(null);

    await expect(service.findOne('no-existe')).rejects.toThrow(NotFoundException);
  });

  describe('create', () => {
    const dto = { placa: 'ABC-1234', marca: 'Toyota', clienteId: 'c-1' } as CreateVehiculoDto;

    it('asocia el cliente y el dueño al crear', async () => {
      // Arrange
      const vehiculo = vehiculoDe('u-1');
      clientesRepo.findOneBy.mockResolvedValue(cliente);
      vehiculosRepo.create.mockReturnValue(vehiculo);
      vehiculosRepo.save.mockResolvedValue(vehiculo);

      // Act
      const result = await service.create(dto, 'u-1');

      // Assert
      expect(clientesRepo.findOneBy).toHaveBeenCalledWith({ id: 'c-1' });
      expect(vehiculosRepo.create).toHaveBeenCalledWith({ placa: 'ABC-1234', marca: 'Toyota', cliente, ownerId: 'u-1' });
      expect(result).toBe(vehiculo);
    });

    it('lanza NotFoundException si el cliente no existe', async () => {
      clientesRepo.findOneBy.mockResolvedValue(null);

      await expect(service.create(dto, 'u-1')).rejects.toThrow(NotFoundException);
      expect(vehiculosRepo.save).not.toHaveBeenCalled();
    });
  });

  describe('update', () => {
    it('el dueño puede cambiar el cliente del vehículo', async () => {
      const vehiculo = vehiculoDe('u-1');
      const nuevoCliente = { id: 'c-2' } as Cliente;
      vehiculosRepo.findOne.mockResolvedValue(vehiculo);
      clientesRepo.findOneBy.mockResolvedValue(nuevoCliente);
      vehiculosRepo.save.mockImplementation(async (v) => v);

      const result = await service.update('v-1', { modelo: 'Corolla', clienteId: 'c-2' }, dueno);

      expect(vehiculosRepo.merge).toHaveBeenCalledWith(vehiculo, { modelo: 'Corolla' });
      expect(clientesRepo.findOneBy).toHaveBeenCalledWith({ id: 'c-2' });
      expect(result.cliente).toBe(nuevoCliente);
    });

    it('sin clienteId no vuelve a buscar el cliente', async () => {
      const vehiculo = vehiculoDe('u-1');
      vehiculosRepo.findOne.mockResolvedValue(vehiculo);
      vehiculosRepo.save.mockResolvedValue(vehiculo);

      await service.update('v-1', { modelo: 'Yaris' }, dueno);

      expect(clientesRepo.findOneBy).not.toHaveBeenCalled();
    });

    it('un usuario que no es dueño recibe ForbiddenException', async () => {
      vehiculosRepo.findOne.mockResolvedValue(vehiculoDe('u-1'));

      await expect(service.update('v-1', {}, otroUsuario)).rejects.toThrow(ForbiddenException);
      expect(vehiculosRepo.save).not.toHaveBeenCalled();
    });
  });

  describe('remove', () => {
    it('el dueño puede eliminar', async () => {
      const vehiculo = vehiculoDe('u-1');
      vehiculosRepo.findOne.mockResolvedValue(vehiculo);

      await service.remove('v-1', dueno);

      expect(vehiculosRepo.remove).toHaveBeenCalledWith(vehiculo);
    });

    it('un usuario que no es dueño no puede eliminar', async () => {
      vehiculosRepo.findOne.mockResolvedValue(vehiculoDe('u-1'));

      await expect(service.remove('v-1', otroUsuario)).rejects.toThrow(ForbiddenException);
      expect(vehiculosRepo.remove).not.toHaveBeenCalled();
    });
  });
});
