"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { BriefcaseBusiness, CheckCircle2, CircleOff, Loader2, Pencil, Plus, Search, X } from "lucide-react";
import { useAutenticacao } from "@/contexts/ContextoAutenticacao";
import { atualizarMissao, criarMissao, listarMissoes } from "@/services/estrutura.service";
import type { Missao } from "@/types/missao";
import type { Regional } from "@/types/regional";
import { listarRegionais } from "@/services/estrutura.service";

export function GestaoMissoes() {
  const { usuario } = useAutenticacao();
  const [missoes, setMissoes] = useState<Missao[]>([]);
  const [regionais, setRegionais] = useState<Regional[]>([]);
  const [regionalId, setRegionalId] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [modalAberto, setModalAberto] = useState(false);
  const [edicao, setEdicao] = useState<Missao | null>(null);
  const [nome, setNome] = useState("");
  const [descricao, setDescricao] = useState("");
  const [ativa, setAtiva] = useState(true);
  const [busca, setBusca] = useState("");
  const [filtroRegional, setFiltroRegional] = useState("todas");
  const [erro, setErro] = useState("");
  const [mensagem, setMensagem] = useState("");

  const carregar = useCallback(async () => {
    if (!usuario) return;
    setCarregando(true);
    setErro("");
    try { const [lista, listaRegionais] = await Promise.all([listarMissoes(usuario), listarRegionais(usuario)]); setMissoes(lista); setRegionais(listaRegionais); }
    catch (e) { setErro(e instanceof Error ? e.message : "Não foi possível carregar as missões."); }
    finally { setCarregando(false); }
  }, [usuario]);

  useEffect(() => { void carregar(); }, [carregar]);

  const filtradas = useMemo(() => {
    const termo = busca.trim().toLocaleLowerCase("pt-BR");
    return missoes.filter((m) => (filtroRegional === "todas" || m.regionalId === filtroRegional) && (!termo || m.nome.toLocaleLowerCase("pt-BR").includes(termo) || (m.descricao || "").toLocaleLowerCase("pt-BR").includes(termo)));
  }, [missoes, busca, filtroRegional]);

  function abrirNova() { setEdicao(null); setNome(""); setDescricao(""); setRegionalId(regionais.find(r => r.ativa)?.id || ""); setAtiva(true); setErro(""); setModalAberto(true); }
  function abrirEdicao(m: Missao) { setEdicao(m); setNome(m.nome); setDescricao(m.descricao || ""); setRegionalId(m.regionalId || ""); setAtiva(m.ativa); setErro(""); setModalAberto(true); }

  async function salvar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (!usuario) return;
    if (!nome.trim() || !regionalId) { setErro("Informe o nome da missão e selecione uma Regional."); return; }
    setSalvando(true); setErro("");
    try {
      if (edicao) await atualizarMissao(usuario, edicao.id, { nome, descricao, ativa, regionalId });
      else await criarMissao(usuario, { nome, descricao, ativa, regionalId });
      setModalAberto(false); setMensagem(edicao ? "Missão atualizada com sucesso." : "Missão cadastrada com sucesso.");
      await carregar();
    } catch (e) { setErro(e instanceof Error ? e.message : "Não foi possível salvar a missão."); }
    finally { setSalvando(false); }
  }

  async function alternarAtiva(m: Missao) {
    if (!usuario) return;
    setErro(""); setMensagem("");
    try { await atualizarMissao(usuario, m.id, { ativa: !m.ativa }); setMensagem(`Missão ${m.ativa ? "inativada" : "reativada"} com sucesso.`); await carregar(); }
    catch (e) { setErro(e instanceof Error ? e.message : "Não foi possível alterar a situação."); }
  }

  return <div className="dashboard-pagina">
    <section className="boas-vindas-dashboard estrutura-boas-vindas">
      <div><span className="sobretitulo-pagina">ESTRUTURA DA COMUNIDADE</span><h1 className="titulo-pagina">Missões</h1><p className="descricao-pagina">Cadastre, consulte e mantenha atualizadas as missões da comunidade.</p></div>
      <button className="botao-primario-estrutura" onClick={abrirNova}><Plus size={17}/> Nova missão</button>
    </section>
    <section className="estrutura-resumo"><div className="estrutura-resumo-icone"><BriefcaseBusiness size={20}/></div><div><strong>{missoes.length}</strong><span>{missoes.length === 1 ? "missão cadastrada" : "missões cadastradas"}</span></div><div className="estrutura-resumo-divisor"/><div><strong>{missoes.filter(m => m.ativa).length}</strong><span>ativas</span></div><div><strong>{missoes.filter(m => !m.ativa).length}</strong><span>inativas</span></div></section>
    {mensagem && <p className="estrutura-alerta sucesso"><CheckCircle2 size={16}/>{mensagem}<button onClick={() => setMensagem("")} aria-label="Fechar aviso"><X size={15}/></button></p>}
    {erro && !modalAberto && <p className="estrutura-alerta erro">{erro}</p>}
    <section className="estrutura-painel">
      <div className="estrutura-painel-topo"><div><h2>Missões cadastradas</h2><p>Consulte os registros e atualize suas informações.</p></div><div className="estrutura-filtros"><select aria-label="Filtrar por Regional" value={filtroRegional} onChange={e=>setFiltroRegional(e.target.value)}><option value="todas">Todas as Regionais</option>{regionais.map(r=><option key={r.id} value={r.id}>{r.nome}</option>)}</select><label className="estrutura-busca"><Search size={16}/><input value={busca} onChange={e => setBusca(e.target.value)} placeholder="Buscar missão..."/></label></div></div>
      {carregando ? <div className="estrutura-carregando"><Loader2 className="girando" size={22}/> Carregando missões...</div> : filtradas.length === 0 ? <div className="estado-vazio"><span className="estado-vazio-icone"><BriefcaseBusiness size={23}/></span><strong>{busca ? "Nenhuma missão encontrada" : "Nenhuma missão cadastrada"}</strong><p>{busca ? "Tente alterar o termo da busca." : "Cadastre a primeira missão para começar a organizar a estrutura comunitária."}</p></div> : <div className="estrutura-tabela-wrap"><table className="estrutura-tabela"><thead><tr><th>Missão</th><th>Regional</th><th>Descrição</th><th>Situação</th><th className="coluna-acoes">Ações</th></tr></thead><tbody>{filtradas.map(m => <tr key={m.id}><td><strong>{m.nome}</strong></td><td>{regionais.find(r => r.id === m.regionalId)?.nome || "Pendente de vínculo"}</td><td>{m.descricao || <span className="texto-secundario">Sem descrição</span>}</td><td><span className={`estrutura-status ${m.ativa ? "status-ativa" : "status-inativa"}`}>{m.ativa ? "Ativa" : "Inativa"}</span></td><td><div className="estrutura-acoes"><button className="botao-icone-estrutura" onClick={() => abrirEdicao(m)} title="Editar missão" aria-label={`Editar ${m.nome}`}><Pencil size={16}/></button><button className="botao-texto-estrutura" onClick={() => void alternarAtiva(m)}>{m.ativa ? <><CircleOff size={15}/> Inativar</> : <><CheckCircle2 size={15}/> Reativar</>}</button></div></td></tr>)}</tbody></table></div>}
    </section>
    {modalAberto && <div className="estrutura-modal-fundo" role="presentation" onMouseDown={e => { if (e.target === e.currentTarget) setModalAberto(false); }}><section className="estrutura-modal" role="dialog" aria-modal="true" aria-labelledby="titulo-modal-missao"><div className="estrutura-modal-topo"><div><span className="sobretitulo-pagina">CADASTRO</span><h2 id="titulo-modal-missao">{edicao ? "Editar missão" : "Nova missão"}</h2></div><button className="botao-icone-estrutura" onClick={() => setModalAberto(false)} aria-label="Fechar"><X size={19}/></button></div><form onSubmit={salvar} className="estrutura-formulario"><label>Regional vinculada <span>*</span><select value={regionalId} onChange={e => setRegionalId(e.target.value)} required><option value="">Selecione uma Regional</option>{regionais.filter(r => r.ativa || r.id === regionalId).map(r => <option key={r.id} value={r.id}>{r.nome}</option>)}</select></label><label>Nome da missão <span>*</span><input value={nome} onChange={e => setNome(e.target.value)} maxLength={120} required placeholder="Ex.: Missão de Fortaleza"/></label><label>Descrição <textarea value={descricao} onChange={e => setDescricao(e.target.value)} rows={3} maxLength={500} placeholder="Informações complementares (opcional)"/></label><label className="estrutura-check"><input type="checkbox" checked={ativa} onChange={e => setAtiva(e.target.checked)}/> Missão ativa</label>{erro && <p className="estrutura-alerta erro">{erro}</p>}<div className="estrutura-modal-acoes"><button type="button" className="botao-secundario-estrutura" onClick={() => setModalAberto(false)}>Cancelar</button><button type="submit" className="botao-primario-estrutura" disabled={salvando || regionais.filter(r => r.ativa).length === 0}>{salvando && <Loader2 className="girando" size={16}/>} {salvando ? "Salvando..." : "Salvar missão"}</button></div></form></section></div>}
  </div>;
}
