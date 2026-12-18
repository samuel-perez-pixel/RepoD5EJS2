import {
  Body,
  Controller,
  Delete,
  Get,
  Param,
  Post,
  Put,
} from '@nestjs/common';
import { RepuestosService } from './repuestos.service';
import { CreateRepuestoDto } from './dto/create-repuesto.dto';
import { UpdateRepuestoDto } from './dto/update-repuesto.dto';

@Controller('repuestos')
export class RepuestosController {
  constructor(private readonly repuestosService: RepuestosService) {}

  @Post()
  crear(@Body() createRepuestoDto: CreateRepuestoDto) {
    return this.repuestosService.crear(createRepuestoDto);
  }

  @Get()
  solicitarTodos() {
    return this.repuestosService.solicitarTodos();
  }

  @Get(':id')
  solicitarUno(@Param('id') id: string) {
    return this.repuestosService.solicitarUno(id);
  }

  @Put(':id')
  actualizarUno(
    @Param('id') id: string,
    @Body() updateRepuestoDto: UpdateRepuestoDto,
  ) {
    return this.repuestosService.actualizarUno(id, updateRepuestoDto);
  }

  @Delete(':id')
  eliminarUno(@Param('id') id: string) {
    return this.repuestosService.eliminarUno(id);
  }
}