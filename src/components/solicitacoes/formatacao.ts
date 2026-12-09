import type { Timestamp } from "firebase/firestore";
import type { StatusSolicitacao, TipoSolicitacao } from "@/types/solicitacao";

export function textoTipoSolicitacao(tipo: TipoSolicitacao) {
  return tipo === "novo_coordenador_casa" ? "Novo Coordenador de Casa" : "Novo Ecônomo";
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
