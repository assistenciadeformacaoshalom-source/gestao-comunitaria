import type { Timestamp } from "firebase/firestore";

export type TipoSolicitacao =
  | "coordenadora_residencia_feminina"
  | "coordenador_residencia_masculina"
  | "coordenacao_alimentacao"
  | "formador_assistente"
  | "formador_postulantes"
  | "economo_casa"
  | "novo_coordenador_casa"
  | "novo_economo"; // Compatibilidade com solicitações antigas

export type NivelFormativo =
  | "D2" | "T1" | "T2" | "T3" | "T4" | "T5" | "Permanente" | "Definitivo";

export type MotivoMudanca =
  | "Enfermidade" | "Não tem perfil" | "Transferência" | "Acúmulo de função" | "Outro";

export type StatusSolicitacao =
  | "pendente" | "em_analise" | "aprovada" | "recusada" | "concluida";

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
  pessoaAtualNome?: string;
  pessoaAtualNivelFormativo?: NivelFormativo;
  motivoMudanca?: MotivoMudanca;
  motivoMudancaOutro?: string;
  pessoaIndicadaNome?: string;
  pessoaIndicadaNivelFormativo?: NivelFormativo;
  pessoaIndicadaApostolados?: string;
  pessoaIndicadaHabilidadesPerfil?: string;
  // Campos legados mantidos para leitura de solicitações antigas.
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
  pessoaAtualNome: string;
  pessoaAtualNivelFormativo: NivelFormativo;
  motivoMudanca: MotivoMudanca;
  motivoMudancaOutro?: string;
  pessoaIndicadaNome?: string;
  pessoaIndicadaNivelFormativo?: NivelFormativo;
  pessoaIndicadaApostolados?: string;
  pessoaIndicadaHabilidadesPerfil?: string;
};

export type AtualizacaoSolicitacao = {
  status: StatusSolicitacao;
  feedback?: string;
  observacaoHistorico?: string;
};
