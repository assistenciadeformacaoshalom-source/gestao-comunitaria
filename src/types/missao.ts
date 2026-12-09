import type { Timestamp } from "firebase/firestore";

export interface Missao {
  id: string;
  nome: string;
  descricao?: string;
  ativa: boolean;
  criadoPorUid: string;
  criadoEm?: Timestamp | Date;
  atualizadoEm?: Timestamp | Date;
}

export type NovaMissao = Pick<Missao, "nome" | "ativa"> &
  Partial<Pick<Missao, "descricao">>;

export type AtualizacaoMissao = Partial<
  Pick<Missao, "nome" | "descricao" | "ativa">
>;
