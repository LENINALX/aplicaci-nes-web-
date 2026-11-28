import { ConflictException, ForbiddenException, NotFoundException } from '@nestjs/common';
import { Test, TestingModule } from '@nestjs/testing';
import { getRepositoryToken } from '@nestjs/typeorm';
import { Role } from '../common/enums/role.enum';
import { Vehiculo } from '../vehiculos/entities/vehiculo.entity';
import { ClientesService } from './clientes.service';
import { CreateClienteDto } from './dto/create-cliente.dto';
import { Cliente } from './entities/cliente.entity';

describe('ClientesService', () => {
  let service: ClientesService;

  const clientesRepo = {
    find: jest.fn(),
    findOneBy: jest.fn(),
    create: jest.fn(),
    save: jest.fn(),
    merge: jest.fn(),
    remove: jest.fn(),
  };
  const vehiculosRepo = { find: jest.fn(), exist: jest.fn() };

  const dueno = { id: 'u-1', role: Role.USER };
  const otroUsuario = { id: 'u-2', role: Role.USER };
  const cliente = { id: 'c-1', nombreCompleto: 'Luis Pérez', ownerId: 'u-1' } as Cliente;

  beforeEach(async () => {
    jest.clearAllMocks();
    const module: TestingModule = await Test.createTestingModule({
      providers: [
        ClientesService,
        { provide: getRepositoryToken(Cliente), useValue: clientesRepo },
        { provide: getRepositoryToken(Vehiculo), useValue: vehiculosRepo },
      ],
    }).compile();
    service = module.get(ClientesService);
  });

  it('findAll ordena por nombre', async () => {
    clientesRepo.find.mockResolvedValue([cliente]);

    await expect(service.findAll()).resolves.toEqual([cliente]);
    expect(clientesRepo.find).toHaveBeenCalledWith({ order: { nombreCompleto: 'ASC' } });
  });

  it('create guarda el cliente con su dueño', async () => {
    // Arrange
    const dto = { nombreCompleto: 'Luis Pérez' } as CreateClienteDto;
    clientesRepo.create.mockReturnValue({ ...dto, ownerId: 'u-1' });
    clientesRepo.save.mockResolvedValue(cliente);

    // Act
    const result = await service.create(dto, 'u-1');

    // Assert
    expect(clientesRepo.create).toHaveBeenCalledWith({ ...dto, ownerId: 'u-1' });
    expect(clientesRepo.save).toHaveBeenCalledWith({ ...dto, ownerId: 'u-1' });
    expect(result).toBe(cliente);
  });

  it('findOne lanza NotFoundException si el cliente no existe', async () => {
    clientesRepo.findOneBy.mockResolvedValue(null);

    await expect(service.findOne('no-existe')).rejects.toThrow(NotFoundException);
    expect(clientesRepo.findOneBy).toHaveBeenCalledWith({ id: 'no-existe' });
  });

  it('findVehiculos devuelve los vehículos del cliente', async () => {
    clientesRepo.findOneBy.mockResolvedValue(cliente);
    vehiculosRepo.find.mockResolvedValue([]);

    await service.findVehiculos('c-1');

    expect(vehiculosRepo.find).toHaveBeenCalledWith({ where: { cliente: { id: 'c-1' } }, order: { placa: 'ASC' } });
  });

  it('update: el dueño puede modificar', async () => {
    clientesRepo.findOneBy.mockResolvedValue(cliente);
    clientesRepo.save.mockResolvedValue(cliente);

    await service.update('c-1', { nombreCompleto: 'Luis P.' }, dueno);

    expect(clientesRepo.merge).toHaveBeenCalledWith(cliente, { nombreCompleto: 'Luis P.' });
    expect(clientesRepo.save).toHaveBeenCalledWith(cliente);
  });

  it('update: un usuario que no es dueño recibe ForbiddenException', async () => {
    clientesRepo.findOneBy.mockResolvedValue(cliente);

    await expect(service.update('c-1', {}, otroUsuario)).rejects.toThrow(ForbiddenException);
    expect(clientesRepo.save).not.toHaveBeenCalled();
  });

  it('remove lanza ConflictException si el cliente tiene vehículos asociados', async () => {
    clientesRepo.findOneBy.mockResolvedValue(cliente);
    vehiculosRepo.exist.mockResolvedValue(true);

    await expect(service.remove('c-1', dueno)).rejects.toThrow(ConflictException);
    expect(vehiculosRepo.exist).toHaveBeenCalledWith({ where: { cliente: { id: 'c-1' } } });
    expect(clientesRepo.remove).not.toHaveBeenCalled();
  });

  it('remove elimina el cliente sin vehículos', async () => {
    clientesRepo.findOneBy.mockResolvedValue(cliente);
    vehiculosRepo.exist.mockResolvedValue(false);

    await service.remove('c-1', dueno);

    expect(clientesRepo.remove).toHaveBeenCalledWith(cliente);
  });
});
