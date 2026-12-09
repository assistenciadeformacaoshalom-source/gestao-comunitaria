import type { Timestamp } from "firebase/firestore";

export interface CasaComunitaria {
  id: string;
  nome: string;
  missaoId: string;
  descricao?: string;
  ativa: boolean;
  criadoPorUid: string;
  criadoEm?: Timestamp | Date;
  atualizadoEm?: Timestamp | Date;
}

export type NovaCasaComunitaria = Pick<
  CasaComunitaria,
  "nome" | "missaoId" | "ativa"
> & Partial<Pick<CasaComunitaria, "descricao">>;

export type AtualizacaoCasaComunitaria = Partial<
  Pick<CasaComunitaria, "nome" | "missaoId" | "descricao" | "ativa">
>;
