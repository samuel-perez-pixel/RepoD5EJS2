export interface Usuario {
  id?: string;
  nombre: string;
  email: string;
  password?: string;
  roles?: string[];
}

export interface UsuarioRespuesta {
  id: string;
  nombre: string;
  email: string;
  roles: string[];
}
