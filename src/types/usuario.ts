
export type PerfilUsuario =
  | "administrador"
  | "assistente_formacao"
  | "formador_comunitario";

export interface Usuario {
  uid: string;
  nome: string;
  email: string;
  perfil: PerfilUsuario;
  missaoId: string | null;
  casaComunitariaId: string | null;
  ativo: boolean;
  dataCadastro?: Date;
}
