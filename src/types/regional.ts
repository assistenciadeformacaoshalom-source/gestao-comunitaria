import type { Timestamp } from "firebase/firestore";
export interface Regional { id: string; nome: string; descricao?: string; ativa: boolean; criadoPorUid: string; criadoEm?: Timestamp | Date; atualizadoEm?: Timestamp | Date; }
export type NovaRegional = Pick<Regional, "nome" | "ativa"> & Partial<Pick<Regional, "descricao">>;
export type AtualizacaoRegional = Partial<Pick<Regional, "nome" | "descricao" | "ativa">>;
