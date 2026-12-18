import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { isValidObjectId, Model } from 'mongoose';
import { Repuesto, RepuestoDocument } from './schemas/repuesto.schema';
import { CreateRepuestoDto } from './dto/create-repuesto.dto';
import { UpdateRepuestoDto } from './dto/update-repuesto.dto';

@Injectable()
export class RepuestosService {
  constructor(
    @InjectModel(Repuesto.name)
    private readonly repuestoModel: Model<RepuestoDocument>,
  ) {}

  private validarId(id: string): void {
    if (!isValidObjectId(id)) {
      throw new BadRequestException(`El ID "${id}" no es un ObjectId válido.`);
    }
  }

  async crear(createRepuestoDto: CreateRepuestoDto): Promise<Repuesto> {
    const nuevoRepuesto = new this.repuestoModel(createRepuestoDto);
    return nuevoRepuesto.save();
  }

  async solicitarTodos(): Promise<Repuesto[]> {
    return this.repuestoModel.find().exec();
  }

  async solicitarUno(id: string): Promise<Repuesto> {
    this.validarId(id);
    const repuesto = await this.repuestoModel.findById(id).exec();
    if (!repuesto) {
      throw new NotFoundException(`El repuesto con ID ${id} no fue encontrado.`);
    }
    return repuesto;
  }

  async actualizarUno(
    id: string,
    updateRepuestoDto: UpdateRepuestoDto,
  ): Promise<Repuesto> {
    this.validarId(id);
    const repuestoActualizado = await this.repuestoModel
      .findByIdAndUpdate(id, updateRepuestoDto, { new: true })
      .exec();
    if (!repuestoActualizado) {
      throw new NotFoundException(
        `No se puede actualizar: El repuesto con ID ${id} no existe.`,
      );
    }
    return repuestoActualizado;
  }

  async eliminarUno(
    id: string,
  ): Promise<{ mensaje: string; repuestoEliminado: Repuesto }> {
    this.validarId(id);
    const repuestoEliminado = await this.repuestoModel
      .findByIdAndDelete(id)
      .exec();
    if (!repuestoEliminado) {
      throw new NotFoundException(
        `No se puede eliminar: El repuesto con ID ${id} no existe.`,
      );
    }
    return {
      mensaje: `Repuesto con ID ${id} eliminado correctamente.`,
      repuestoEliminado,
    };
  }
}