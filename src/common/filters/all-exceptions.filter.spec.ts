import { ArgumentsHost, BadRequestException, Logger, NotFoundException } from '@nestjs/common';
import { AllExceptionsFilter } from './all-exceptions.filter';

function mockHost(url = '/ordenes') {
  const json = jest.fn();
  const status = jest.fn().mockReturnValue({ json });
  const host = {
    switchToHttp: () => ({
      getResponse: () => ({ status }),
      getRequest: () => ({ method: 'GET', originalUrl: url }),
    }),
  } as unknown as ArgumentsHost;
  return { host, status, json };
}

describe('AllExceptionsFilter', () => {
  const filter = new AllExceptionsFilter();

  it('da el formato único a una HttpException', () => {
    const { host, status, json } = mockHost('/ordenes/1');

    filter.catch(new NotFoundException('No existe una orden con id 1'), host);

    expect(status).toHaveBeenCalledWith(404);
    expect(json).toHaveBeenCalledWith(
      expect.objectContaining({
        statusCode: 404,
        message: 'No existe una orden con id 1',
        error: 'Not Found',
        path: '/ordenes/1',
        timestamp: expect.any(String),
      }),
    );
  });

  it('conserva la lista de mensajes de validación (400)', () => {
    const { host, json } = mockHost();

    filter.catch(new BadRequestException(['marca should not be empty']), host);

    expect(json).toHaveBeenCalledWith(
      expect.objectContaining({ statusCode: 400, message: ['marca should not be empty'], error: 'Bad Request' }),
    );
  });

  it('responde 500 genérico ante un bug y registra la causa en el log', () => {
    const { host, status, json } = mockHost();
    const log = jest.spyOn(Logger.prototype, 'error').mockImplementation();

    filter.catch(new TypeError('x is undefined'), host);

    expect(status).toHaveBeenCalledWith(500);
    expect(json).toHaveBeenCalledWith(
      expect.objectContaining({ statusCode: 500, message: 'Error interno del servidor' }),
    );
    expect(json.mock.calls[0][0].message).not.toContain('x is undefined');
    expect(log).toHaveBeenCalledWith('GET /ordenes', expect.stringContaining('x is undefined'));
    log.mockRestore();
  });
});
