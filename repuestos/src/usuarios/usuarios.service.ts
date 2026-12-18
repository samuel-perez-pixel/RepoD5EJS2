import {
  BadRequestException,
  ConflictException,
  Injectable,
  UnauthorizedException,
} from '@nestjs/common';
import { InjectModel } from '@nestjs/mongoose';
import { JwtService } from '@nestjs/jwt';
import { isValidObjectId, Model } from 'mongoose';
import * as bcrypt from 'bcrypt';
import { Usuario, UsuarioDocument } from './schemas/usuario.schema';
import { CreateUsuarioDto } from './dto/create-usuario.dto';
import { LoginUsuarioDto } from './dto/login-usuario.dto';
import { UsuarioRespuesta } from './interfaces/usuario.interface';

@Injectable()
export class UsuariosService {
  constructor(
    @InjectModel(Usuario.name)
    private readonly usuarioModel: Model<UsuarioDocument>,
    private readonly jwtService: JwtService,
  ) {}

  async existePorEmail(email: string): Promise<boolean> {
    const normalizado = email.trim().toLowerCase();
    const count = await this.usuarioModel.countDocuments({ email: normalizado }).exec();
    return count > 0;
  }

  async buscarPorEmail(email: string): Promise<UsuarioDocument | null> {
    const normalizado = email.trim().toLowerCase();
    return this.usuarioModel.findOne({ email: normalizado }).exec();
  }

  async buscarPorId(id: string): Promise<UsuarioRespuesta | null> {
    if (!isValidObjectId(id)) {
      throw new BadRequestException(`El ID "${id}" no es un ObjectId válido.`);
    }
    const doc = await this.usuarioModel.findById(id).select('-password').exec();
    return doc ? this.formatearUsuario(doc) : null;
  }

  private formatearUsuario(doc: UsuarioDocument): UsuarioRespuesta {
    return {
      id: doc._id.toString(),
      nombre: doc.nombre,
      email: doc.email,
      roles: doc.roles?.length ? doc.roles : ['usuario'],
    };
  }

  async register(createUsuarioDto: CreateUsuarioDto) {
    const emailNormalizado = createUsuarioDto.email.trim().toLowerCase();
    const yaExiste = await this.existePorEmail(emailNormalizado);

    if (yaExiste) {
      throw new ConflictException('Ya existe un usuario registrado con ese correo.');
    }

    const passwordHash = await bcrypt.hash(createUsuarioDto.password, 10);
    const rolesNormalizados = createUsuarioDto.roles?.length
      ? createUsuarioDto.roles
      : ['usuario'];

    const nuevoUsuario = new this.usuarioModel({
      nombre: createUsuarioDto.nombre.trim(),
      email: emailNormalizado,
      password: passwordHash,
      roles: rolesNormalizados,
    });

    const guardado = await nuevoUsuario.save();
    return {
      mensaje: 'Usuario registrado correctamente.',
      usuario: this.formatearUsuario(guardado),
    };
  }

  async login(loginUsuarioDto: LoginUsuarioDto) {
    const usuario = await this.buscarPorEmail(loginUsuarioDto.email);

    if (!usuario) {
      throw new UnauthorizedException('Credenciales inválidas.');
    }

    const passwordValida = await bcrypt.compare(
      loginUsuarioDto.password,
      usuario.password,
    );

    if (!passwordValida) {
      throw new UnauthorizedException('Credenciales inválidas.');
    }

    const roles = usuario.roles?.length ? usuario.roles : ['usuario'];

    const payload = {
      sub: usuario._id.toString(),
      email: usuario.email,
      roles,
    };

    const access_token = await this.jwtService.signAsync(payload);

    return {
      access_token,
      usuario: this.formatearUsuario(usuario),
    };
  }
}
