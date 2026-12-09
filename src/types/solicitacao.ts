import type { Timestamp } from "firebase/firestore";

export type TipoSolicitacao =
  | "novo_coordenador_casa"
  | "novo_economo";

export type StatusSolicitacao =
  | "pendente"
  | "em_analise"
  | "aprovada"
  | "recusada"
  | "concluida";

export interface EventoHistoricoSolicitacao {
  status: StatusSolicitacao;
  observacao?: string;
  alteradoPorUid: string;
  alteradoPorNome: string;
  em: Timestamp | Date;
}

export interface Solicitacao {
  id: string;
  tipo: TipoSolicitacao;
  solicitanteUid: string;
  solicitanteNome: string;
  missaoId: string;
  casaComunitariaId: string;
  nomeIndicado?: string;
  observacaoInicial?: string;
  status: StatusSolicitacao;
  feedback?: string;
  criadoEm?: Timestamp | Date;
  atualizadoEm?: Timestamp | Date;
  historico: EventoHistoricoSolicitacao[];
}

export type NovaSolicitacao = {
  tipo: TipoSolicitacao;
  nomeIndicado?: string;
  observacaoInicial?: string;
};

export type AtualizacaoSolicitacao = {
  status: StatusSolicitacao;
  feedback?: string;
  observacaoHistorico?: string;
};
