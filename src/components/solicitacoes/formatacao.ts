import type { Timestamp } from "firebase/firestore";
import type { StatusSolicitacao, TipoSolicitacao } from "@/types/solicitacao";

export function textoTipoSolicitacao(tipo: TipoSolicitacao) {
  const textos: Record<TipoSolicitacao, string> = {
    coordenadora_residencia_feminina: "Coordenadora de Residência Feminina",
    coordenador_residencia_masculina: "Coordenador de Residência Masculina",
    coordenacao_alimentacao: "Coordenador(a) da Alimentação",
    formador_assistente: "Formador(a) Assistente",
    formador_postulantes: "Formador(a) dos Postulantes",
    economo_casa: "Ecônomo(a) de Casa",
    novo_coordenador_casa: "Novo Coordenador de Casa (registro antigo)",
    novo_economo: "Novo Ecônomo (registro antigo)",
  };
  return textos[tipo] || "Solicitação";
}

export function textoStatusSolicitacao(status: StatusSolicitacao) {
  const textos: Record<StatusSolicitacao, string> = {
    pendente: "Pendente",
    em_analise: "Em análise",
    aprovada: "Aprovada",
    recusada: "Recusada",
    concluida: "Concluída",
  };
  return textos[status];
}

export function classeStatusSolicitacao(status: StatusSolicitacao) {
  return `solicitacao-status solicitacao-status-${status}`;
}

export function formatarDataSolicitacao(valor?: Timestamp | Date) {
  if (!valor) return "—";
  const data = valor instanceof Date ? valor : valor.toDate();
  return new Intl.DateTimeFormat("pt-BR", {
    dateStyle: "short",
    timeStyle: "short",
  }).format(data);
}
