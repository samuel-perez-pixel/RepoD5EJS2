import { Prop, Schema, SchemaFactory } from '@nestjs/mongoose';
import { HydratedDocument } from 'mongoose';

export type RepuestoDocument = HydratedDocument<Repuesto>;

@Schema()
export class Repuesto {
  @Prop({ required: true })
  nombre: string;

  @Prop({ required: true })
  marca: string;

  @Prop({ required: true })
  modelo: string;

  @Prop({ required: true })
  anio: number;

  @Prop({ required: true })
  precio: number;

  @Prop({ required: true })
  foto: string;
}

export const RepuestoSchema = SchemaFactory.createForClass(Repuesto);