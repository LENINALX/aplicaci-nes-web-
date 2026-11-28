import { Controller, Get } from '@nestjs/common';
import { ApiOkResponse, ApiOperation, ApiTags } from '@nestjs/swagger';
import { AppService } from './app.service';

@ApiTags('Estado')
@Controller()
export class AppController {
  constructor(private readonly appService: AppService) {}

  @Get()
  @ApiOperation({ summary: 'Comprobar que la API responde' })
  @ApiOkResponse({ example: { data: 'Hello World!', message: 'OK' } })
  getHello(): string {
    return this.appService.getHello();
  }
}
