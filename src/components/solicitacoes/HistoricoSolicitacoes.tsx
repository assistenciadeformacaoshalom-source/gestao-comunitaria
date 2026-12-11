"use client";

import { useCallback, useEffect, useState } from "react";
import { ClipboardList, Loader2, MessageSquareText } from "lucide-react";
import { useAutenticacao } from "@/contexts/ContextoAutenticacao";
import { listarSolicitacoes } from "@/services/solicitacoes.service";
import type { Solicitacao } from "@/types/solicitacao";
import { classeStatusSolicitacao, formatarDataSolicitacao, textoStatusSolicitacao, textoTipoSolicitacao } from "./formatacao";

export function HistoricoSolicitacoes() {
  const { usuario } = useAutenticacao();
  const [itens, setItens] = useState<Solicitacao[]>([]);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  const carregar = useCallback(async () => {
    if (!usuario) return;
    setCarregando(true); setErro("");
    try { setItens(await listarSolicitacoes(usuario)); }
    catch (e) { setErro(e instanceof Error ? e.message : "Não foi possível carregar o histórico."); }
    finally { setCarregando(false); }
  }, [usuario]);

  useEffect(() => { void carregar(); }, [carregar]);

  return <div className="dashboard-pagina">
    <section className="boas-vindas-dashboard"><div><span className="sobretitulo-pagina">ACOMPANHAMENTO DA COMUNIDADE</span><h1 className="titulo-pagina">Histórico de solicitações</h1><p className="descricao-pagina">Acompanhe o andamento e consulte os retornos da equipe de formação.</p></div></section>
    <section className="estrutura-resumo"><div className="estrutura-resumo-icone"><ClipboardList size={21}/></div><div><strong>{itens.length}</strong><span>{itens.length === 1 ? "solicitação realizada" : "solicitações realizadas"}</span></div><div className="estrutura-resumo-divisor"/><div><strong>{itens.filter(i => i.status === "pendente" || i.status === "em_analise").length}</strong><span>em andamento</span></div></section>
    {erro && <p className="estrutura-alerta erro">{erro}</p>}
    <section className="estrutura-painel"><div className="estrutura-painel-topo"><div><h2>Minhas solicitações</h2><p>Os registros são apresentados do mais recente para o mais antigo.</p></div></div>
      {carregando ? <div className="estrutura-carregando"><Loader2 className="girando" size={22}/> Carregando histórico...</div> : itens.length === 0 ? <div className="estado-vazio"><span className="estado-vazio-icone"><ClipboardList size={23}/></span><strong>Nenhuma solicitação realizada</strong><p>Quando você enviar uma solicitação, ela aparecerá aqui.</p></div> : <div className="solicitacao-lista">{itens.map(item => <article className="solicitacao-historico-card" key={item.id}><div className="solicitacao-historico-topo"><div><strong>{textoTipoSolicitacao(item.tipo)}</strong><span>Enviada em {formatarDataSolicitacao(item.criadoEm)}</span></div><span className={classeStatusSolicitacao(item.status)}>{textoStatusSolicitacao(item.status)}</span></div>
        {item.pessoaAtualNome && <div className="solicitacao-detalhe"><p><b>Pessoa que atualmente exerce a função:</b> {item.pessoaAtualNome}</p><p><b>Nível formativo:</b> {item.pessoaAtualNivelFormativo || "—"}</p><p><b>Motivo da mudança:</b> {item.motivoMudanca || "—"}{item.motivoMudanca === "Outro" && item.motivoMudancaOutro ? ` — ${item.motivoMudancaOutro}` : ""}</p></div>}
        {(item.pessoaIndicadaNome || item.nomeIndicado) && <div className="solicitacao-detalhe"><p><b>Pessoa indicada:</b> {item.pessoaIndicadaNome || item.nomeIndicado}</p>{item.pessoaIndicadaNivelFormativo && <p><b>Nível formativo:</b> {item.pessoaIndicadaNivelFormativo}</p>}{item.pessoaIndicadaApostolados && <p><b>Apostolados:</b> {item.pessoaIndicadaApostolados}</p>}{item.pessoaIndicadaHabilidadesPerfil && <p><b>Habilidades/Perfil:</b> {item.pessoaIndicadaHabilidadesPerfil}</p>}</div>}
        {item.observacaoInicial && <p className="solicitacao-detalhe"><b>Observação inicial:</b> {item.observacaoInicial}</p>}
        {item.feedback && <div className="solicitacao-feedback"><MessageSquareText size={17}/><div><strong>Retorno da equipe de formação</strong><p>{item.feedback}</p></div></div>}
        {item.historico && item.historico.length > 0 && <details className="solicitacao-detalhes-historico"><summary>Ver histórico de atualizações ({item.historico.length})</summary><ol>{item.historico.map((evento, indice) => <li key={`${item.id}-${indice}`}><strong>{textoStatusSolicitacao(evento.status)}</strong><span>{formatarDataSolicitacao(evento.em)} · {evento.alteradoPorNome}</span>{evento.observacao && <p>{evento.observacao}</p>}</li>)}</ol></details>}
      </article>)}</div>}
    </section>
  </div>;
}
