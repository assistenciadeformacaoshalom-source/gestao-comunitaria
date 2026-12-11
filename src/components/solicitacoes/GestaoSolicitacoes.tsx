"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { CheckCircle2, ClipboardList, Loader2, MessageSquareText, Pencil, Search, X } from "lucide-react";
import { useAutenticacao } from "@/contexts/ContextoAutenticacao";
import { listarMissoes } from "@/services/estrutura.service";
import { atualizarSolicitacao, listarSolicitacoes } from "@/services/solicitacoes.service";
import type { Missao } from "@/types/missao";
import type { Regional } from "@/types/regional";
import { listarRegionais } from "@/services/estrutura.service";
import type { Solicitacao, StatusSolicitacao } from "@/types/solicitacao";
import { classeStatusSolicitacao, formatarDataSolicitacao, textoStatusSolicitacao, textoTipoSolicitacao } from "./formatacao";

const statusDisponiveis: StatusSolicitacao[] = ["pendente", "em_analise", "aprovada", "recusada", "concluida"];

export function GestaoSolicitacoes() {
  const { usuario } = useAutenticacao();
  const [itens, setItens] = useState<Solicitacao[]>([]);
  const [missoes, setMissoes] = useState<Missao[]>([]);
  const [regionais, setRegionais] = useState<Regional[]>([]);
  const [regionalFiltro, setRegionalFiltro] = useState("");
  const [missaoFiltro, setMissaoFiltro] = useState("");
  const [busca, setBusca] = useState("");
  const [statusFiltro, setStatusFiltro] = useState("todos");
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [mensagem, setMensagem] = useState("");
  const [edicao, setEdicao] = useState<Solicitacao | null>(null);
  const [status, setStatus] = useState<StatusSolicitacao>("pendente");
  const [feedback, setFeedback] = useState("");
  const [observacaoHistorico, setObservacaoHistorico] = useState("");
  const [salvando, setSalvando] = useState(false);

  const carregar = useCallback(async () => {
    if (!usuario) return;
    setCarregando(true); setErro("");
    try {
      const [solicitacoes, listaMissoes, listaRegionais] = await Promise.all([
        listarSolicitacoes(usuario, ["assistente_formacao", "administrador"].includes(usuario.perfil) ? missaoFiltro || undefined : undefined),
        listarMissoes(usuario),
        listarRegionais(usuario),
      ]);
      setItens(solicitacoes); setMissoes(listaMissoes); setRegionais(listaRegionais);
    } catch (e) { setErro(e instanceof Error ? e.message : "Não foi possível carregar as solicitações."); }
    finally { setCarregando(false); }
  }, [usuario, missaoFiltro]);

  useEffect(() => { void carregar(); }, [carregar]);

  const filtradas = useMemo(() => {
    const termo = busca.trim().toLocaleLowerCase("pt-BR");
    return itens.filter(item => {
      const nomeMissao = missoes.find(m => m.id === item.missaoId)?.nome || "";
      const correspondeBusca = !termo || [item.solicitanteNome, item.pessoaAtualNome || item.pessoaIndicadaNome || item.nomeIndicado || "", nomeMissao, textoTipoSolicitacao(item.tipo)].some(v => v.toLocaleLowerCase("pt-BR").includes(termo));
      const correspondeRegional = !regionalFiltro || missoes.find(m => m.id === item.missaoId)?.regionalId === regionalFiltro;
      return correspondeBusca && correspondeRegional && (statusFiltro === "todos" || item.status === statusFiltro);
    });
  }, [itens, busca, missoes, statusFiltro, regionalFiltro]);

  function abrirEdicao(item: Solicitacao) {
    setEdicao(item); setStatus(item.status); setFeedback(item.feedback || ""); setObservacaoHistorico(""); setErro("");
  }

  async function salvar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (!usuario || !edicao) return;
    setSalvando(true); setErro("");
    try {
      await atualizarSolicitacao(usuario, edicao.id, { status, feedback, observacaoHistorico });
      setEdicao(null); setMensagem("Solicitação atualizada com sucesso."); await carregar();
    } catch (e) { setErro(e instanceof Error ? e.message : "Não foi possível atualizar a solicitação."); }
    finally { setSalvando(false); }
  }

  const pendentes = itens.filter(i => i.status === "pendente").length;
  const emAnalise = itens.filter(i => i.status === "em_analise").length;

  return <div className="dashboard-pagina">
    <section className="boas-vindas-dashboard"><div><span className="sobretitulo-pagina">GESTÃO DA FORMAÇÃO</span><h1 className="titulo-pagina">Solicitações</h1><p className="descricao-pagina">Analise as solicitações das comunidades, atualize o andamento e registre os retornos.</p></div></section>
    <section className="estrutura-resumo"><div className="estrutura-resumo-icone"><ClipboardList size={21}/></div><div><strong>{itens.length}</strong><span>{itens.length === 1 ? "solicitação" : "solicitações"}</span></div><div className="estrutura-resumo-divisor"/><div><strong>{pendentes}</strong><span>pendentes</span></div><div><strong>{emAnalise}</strong><span>em análise</span></div></section>
    {mensagem && <p className="estrutura-alerta sucesso"><CheckCircle2 size={17}/>{mensagem}<button onClick={() => setMensagem("")} aria-label="Fechar aviso"><X size={15}/></button></p>}
    {erro && !edicao && <p className="estrutura-alerta erro">{erro}</p>}
    <section className="estrutura-painel"><div className="estrutura-painel-topo solicitacao-painel-topo"><div><h2>Solicitações recebidas</h2><p>As solicitações pendentes ficam destacadas para facilitar a identificação.</p></div><div className="solicitacao-filtros">
      {(usuario?.perfil === "assistente_formacao" || usuario?.perfil === "administrador") && <><select aria-label="Filtrar por Regional" value={regionalFiltro} onChange={e => {setRegionalFiltro(e.target.value);setMissaoFiltro("");}}><option value="">Todas as Regionais</option>{regionais.map(r=><option key={r.id} value={r.id}>{r.nome}</option>)}</select><select aria-label="Filtrar por missão" value={missaoFiltro} onChange={e => setMissaoFiltro(e.target.value)}><option value="">Todas as missões</option>{missoes.filter(m=>!regionalFiltro||m.regionalId===regionalFiltro).map(m => <option key={m.id} value={m.id}>{m.nome}</option>)}</select></>}
      <select aria-label="Filtrar por situação" value={statusFiltro} onChange={e => setStatusFiltro(e.target.value)}><option value="todos">Todas as situações</option>{statusDisponiveis.map(s => <option key={s} value={s}>{textoStatusSolicitacao(s)}</option>)}</select>
      <label className="estrutura-busca"><Search size={16}/><input value={busca} onChange={e => setBusca(e.target.value)} placeholder="Buscar solicitação..."/></label>
    </div></div>
    {carregando ? <div className="estrutura-carregando"><Loader2 className="girando" size={22}/> Carregando solicitações...</div> : filtradas.length === 0 ? <div className="estado-vazio"><span className="estado-vazio-icone"><ClipboardList size={23}/></span><strong>Nenhuma solicitação encontrada</strong><p>Quando houver solicitações, elas aparecerão nesta lista.</p></div> : <div className="estrutura-tabela-wrap"><table className="estrutura-tabela solicitacao-tabela"><thead><tr><th>Solicitante</th><th>Tipo</th><th>Missão</th><th>Data</th><th>Situação</th><th className="coluna-acoes">Ações</th></tr></thead><tbody>{filtradas.map(item => <tr key={item.id} className={item.status === "pendente" ? "solicitacao-linha-pendente" : ""}><td><strong>{item.solicitanteNome}</strong>{(item.pessoaIndicadaNome || item.nomeIndicado) && <small>Indicação: {item.pessoaIndicadaNome || item.nomeIndicado}</small>}</td><td>{textoTipoSolicitacao(item.tipo)}</td><td>{missoes.find(m => m.id === item.missaoId)?.nome || "—"}</td><td>{formatarDataSolicitacao(item.criadoEm)}</td><td><span className={classeStatusSolicitacao(item.status)}>{textoStatusSolicitacao(item.status)}</span></td><td><button className="botao-texto-estrutura" onClick={() => abrirEdicao(item)}><Pencil size={15}/> Analisar</button></td></tr>)}</tbody></table></div>}
    </section>
    {edicao && <div className="estrutura-modal-fundo" role="presentation" onMouseDown={e => { if (e.target === e.currentTarget && !salvando) setEdicao(null); }}><section className="estrutura-modal solicitacao-modal" role="dialog" aria-modal="true" aria-labelledby="titulo-modal-solicitacao"><div className="estrutura-modal-topo"><div><span className="sobretitulo-pagina">ANÁLISE DA SOLICITAÇÃO</span><h2 id="titulo-modal-solicitacao">{textoTipoSolicitacao(edicao.tipo)}</h2></div><button className="botao-icone-estrutura" onClick={() => setEdicao(null)} aria-label="Fechar"><X size={19}/></button></div>
      <div className="solicitacao-dados-modal"><div><span>Solicitante</span><strong>{edicao.solicitanteNome}</strong></div><div><span>Missão</span><strong>{missoes.find(m => m.id === edicao.missaoId)?.nome || "—"}</strong></div><div><span>Data de envio</span><strong>{formatarDataSolicitacao(edicao.criadoEm)}</strong></div>{(edicao.pessoaIndicadaNome || edicao.nomeIndicado) && <div><span>Pessoa indicada</span><strong>{edicao.pessoaIndicadaNome || edicao.nomeIndicado}</strong></div>}</div>
      {(edicao.pessoaAtualNome || edicao.motivoMudanca) && <div className="solicitacao-observacao-modal"><strong>Pessoa que atualmente exerce a função</strong><p><b>Nome:</b> {edicao.pessoaAtualNome || "—"}</p><p><b>Nível formativo:</b> {edicao.pessoaAtualNivelFormativo || "—"}</p><p><b>Motivo da mudança:</b> {edicao.motivoMudanca || "—"}{edicao.motivoMudanca === "Outro" && edicao.motivoMudancaOutro ? ` — ${edicao.motivoMudancaOutro}` : ""}</p></div>}
      {(edicao.pessoaIndicadaNome || edicao.nomeIndicado) && <div className="solicitacao-observacao-modal"><strong>Dados da pessoa indicada</strong><p><b>Nome:</b> {edicao.pessoaIndicadaNome || edicao.nomeIndicado}</p><p><b>Nível formativo:</b> {edicao.pessoaIndicadaNivelFormativo || "—"}</p><p><b>Apostolados:</b> {edicao.pessoaIndicadaApostolados || "—"}</p><p><b>Habilidades/Perfil:</b> {edicao.pessoaIndicadaHabilidadesPerfil || "—"}</p></div>}
      {edicao.observacaoInicial && <div className="solicitacao-observacao-modal"><strong>Observação do Formador</strong><p>{edicao.observacaoInicial}</p></div>}
      <form onSubmit={salvar} className="estrutura-formulario"><label>Atualizar situação <span>*</span><select value={status} onChange={e => setStatus(e.target.value as StatusSolicitacao)}>{statusDisponiveis.map(s => <option key={s} value={s}>{textoStatusSolicitacao(s)}</option>)}</select></label><label>Feedback para o Formador <small>(visível no histórico dele)</small><textarea value={feedback} onChange={e => setFeedback(e.target.value)} rows={4} maxLength={2000} placeholder="Registre um retorno ou orientação para o Formador..."/></label><label>Observação desta atualização <small>(opcional, compõe o histórico)</small><textarea value={observacaoHistorico} onChange={e => setObservacaoHistorico(e.target.value)} rows={2} maxLength={1000} placeholder="Ex.: Solicitação encaminhada para avaliação..."/></label>
        {erro && <p className="estrutura-alerta erro">{erro}</p>}<div className="estrutura-modal-acoes"><button type="button" className="botao-secundario-estrutura" onClick={() => setEdicao(null)} disabled={salvando}>Cancelar</button><button type="submit" className="botao-primario-estrutura" disabled={salvando}>{salvando ? <Loader2 className="girando" size={16}/> : <MessageSquareText size={16}/>} {salvando ? "Salvando..." : "Salvar atualização"}</button></div>
      </form>
    </section></div>}
  </div>;
}
