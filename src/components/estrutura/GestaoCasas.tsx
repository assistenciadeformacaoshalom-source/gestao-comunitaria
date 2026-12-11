"use client";

import { FormEvent, useCallback, useEffect, useMemo, useState } from "react";
import { Building2, CheckCircle2, CircleOff, Loader2, Pencil, Plus, Search, X } from "lucide-react";
import { useAutenticacao } from "@/contexts/ContextoAutenticacao";
import { atualizarCasaComunitaria, criarCasaComunitaria, listarCasasDaMissao, listarMissoes } from "@/services/estrutura.service";
import type { CasaComunitaria } from "@/types/casa-comunitaria";
import type { Missao } from "@/types/missao";
import type { Regional } from "@/types/regional";
import { listarRegionais } from "@/services/estrutura.service";

export function GestaoCasas() {
  const { usuario } = useAutenticacao();
  const [casas, setCasas] = useState<CasaComunitaria[]>([]);
  const [missoes, setMissoes] = useState<Missao[]>([]);
  const [regionais, setRegionais] = useState<Regional[]>([]);
  const [filtroRegional, setFiltroRegional] = useState("todas");
  const [carregando, setCarregando] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [modalAberto, setModalAberto] = useState(false);
  const [edicao, setEdicao] = useState<CasaComunitaria | null>(null);
  const [nome, setNome] = useState("");
  const [missaoId, setMissaoId] = useState("");
  const [descricao, setDescricao] = useState("");
  const [ativa, setAtiva] = useState(true);
  const [busca, setBusca] = useState("");
  const [filtroMissao, setFiltroMissao] = useState("todas");
  const [erro, setErro] = useState("");
  const [mensagem, setMensagem] = useState("");

  const carregar = useCallback(async () => {
    if (!usuario) return;
    setCarregando(true); setErro("");
    try {
      const [listaMissoes, listaCasas, listaRegionais] = await Promise.all([listarMissoes(usuario), listarCasasDaMissao(usuario), listarRegionais(usuario)]);
      setMissoes(listaMissoes); setCasas(listaCasas); setRegionais(listaRegionais);
    } catch (e) { setErro(e instanceof Error ? e.message : "Não foi possível carregar as casas comunitárias."); }
    finally { setCarregando(false); }
  }, [usuario]);

  useEffect(() => { void carregar(); }, [carregar]);
  const nomeMissao = (id: string) => missoes.find(m => m.id === id)?.nome || "Missão não encontrada";
  const filtradas = useMemo(() => {
    const termo = busca.trim().toLocaleLowerCase("pt-BR");
    return casas.filter(c => (filtroRegional === "todas" || missoes.find(m => m.id === c.missaoId)?.regionalId === filtroRegional) && (filtroMissao === "todas" || c.missaoId === filtroMissao) && (!termo || c.nome.toLocaleLowerCase("pt-BR").includes(termo) || (c.descricao || "").toLocaleLowerCase("pt-BR").includes(termo) || nomeMissao(c.missaoId).toLocaleLowerCase("pt-BR").includes(termo)));
  }, [casas, busca, filtroMissao, filtroRegional, missoes]);

  function abrirNova() { setEdicao(null); setNome(""); setDescricao(""); setMissaoId(missoes[0]?.id || ""); setAtiva(true); setErro(""); setModalAberto(true); }
  function abrirEdicao(c: CasaComunitaria) { setEdicao(c); setNome(c.nome); setDescricao(c.descricao || ""); setMissaoId(c.missaoId); setAtiva(c.ativa); setErro(""); setModalAberto(true); }

  async function salvar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (!usuario) return;
    if (!nome.trim() || !missaoId) { setErro("Informe o nome da casa e selecione a missão correspondente."); return; }
    setSalvando(true); setErro("");
    try {
      if (edicao) await atualizarCasaComunitaria(usuario, edicao.id, { nome, missaoId, descricao, ativa });
      else await criarCasaComunitaria(usuario, { nome, missaoId, descricao, ativa });
      setModalAberto(false); setMensagem(edicao ? "Casa comunitária atualizada com sucesso." : "Casa comunitária cadastrada com sucesso."); await carregar();
    } catch (e) { setErro(e instanceof Error ? e.message : "Não foi possível salvar a casa comunitária."); }
    finally { setSalvando(false); }
  }

  async function alternarAtiva(c: CasaComunitaria) {
    if (!usuario) return;
    setErro(""); setMensagem("");
    try { await atualizarCasaComunitaria(usuario, c.id, { ativa: !c.ativa }); setMensagem(`Casa ${c.ativa ? "inativada" : "reativada"} com sucesso.`); await carregar(); }
    catch (e) { setErro(e instanceof Error ? e.message : "Não foi possível alterar a situação."); }
  }

  return <div className="dashboard-pagina">
    <section className="boas-vindas-dashboard estrutura-boas-vindas"><div><span className="sobretitulo-pagina">ESTRUTURA DA COMUNIDADE</span><h1 className="titulo-pagina">Casas comunitárias</h1><p className="descricao-pagina">Cadastre as casas e mantenha cada uma vinculada à sua missão.</p></div><button className="botao-primario-estrutura" onClick={abrirNova} disabled={missoes.length === 0}><Plus size={17}/> Nova casa</button></section>
    <section className="estrutura-resumo"><div className="estrutura-resumo-icone"><Building2 size={20}/></div><div><strong>{casas.length}</strong><span>{casas.length === 1 ? "casa cadastrada" : "casas cadastradas"}</span></div><div className="estrutura-resumo-divisor"/><div><strong>{casas.filter(c => c.ativa).length}</strong><span>ativas</span></div><div><strong>{casas.filter(c => !c.ativa).length}</strong><span>inativas</span></div></section>
    {mensagem && <p className="estrutura-alerta sucesso"><CheckCircle2 size={16}/>{mensagem}<button onClick={() => setMensagem("")} aria-label="Fechar aviso"><X size={15}/></button></p>}
    {erro && !modalAberto && <p className="estrutura-alerta erro">{erro}</p>}
    {!carregando && missoes.length === 0 && <p className="estrutura-alerta informacao">Cadastre primeiro uma missão para poder associar as casas comunitárias.</p>}
    <section className="estrutura-painel"><div className="estrutura-painel-topo"><div><h2>Casas cadastradas</h2><p>Consulte as casas e suas respectivas missões.</p></div><div className="estrutura-filtros"><select aria-label="Filtrar por Regional" value={filtroRegional} onChange={e => {setFiltroRegional(e.target.value);setFiltroMissao("todas");}}><option value="todas">Todas as Regionais</option>{regionais.map(r=><option key={r.id} value={r.id}>{r.nome}</option>)}</select><label className="estrutura-busca"><Search size={16}/><input value={busca} onChange={e => setBusca(e.target.value)} placeholder="Buscar casa..."/></label><select aria-label="Filtrar por missão" value={filtroMissao} onChange={e => setFiltroMissao(e.target.value)}><option value="todas">Todas as missões</option>{missoes.filter(m=>filtroRegional==="todas"||m.regionalId===filtroRegional).map(m => <option key={m.id} value={m.id}>{m.nome}</option>)}</select></div></div>
      {carregando ? <div className="estrutura-carregando"><Loader2 className="girando" size={22}/> Carregando casas...</div> : filtradas.length === 0 ? <div className="estado-vazio"><span className="estado-vazio-icone"><Building2 size={23}/></span><strong>{busca || filtroMissao !== "todas" ? "Nenhuma casa encontrada" : "Nenhuma casa cadastrada"}</strong><p>As casas comunitárias cadastradas aparecerão aqui, vinculadas às suas respectivas missões.</p></div> : <div className="estrutura-tabela-wrap"><table className="estrutura-tabela"><thead><tr><th>Casa comunitária</th><th>Missão</th><th>Descrição</th><th>Situação</th><th className="coluna-acoes">Ações</th></tr></thead><tbody>{filtradas.map(c => <tr key={c.id}><td><strong>{c.nome}</strong></td><td>{nomeMissao(c.missaoId)}</td><td>{c.descricao || <span className="texto-secundario">Sem descrição</span>}</td><td><span className={`estrutura-status ${c.ativa ? "status-ativa" : "status-inativa"}`}>{c.ativa ? "Ativa" : "Inativa"}</span></td><td><div className="estrutura-acoes"><button className="botao-icone-estrutura" onClick={() => abrirEdicao(c)} title="Editar casa" aria-label={`Editar ${c.nome}`}><Pencil size={16}/></button><button className="botao-texto-estrutura" onClick={() => void alternarAtiva(c)}>{c.ativa ? <><CircleOff size={15}/> Inativar</> : <><CheckCircle2 size={15}/> Reativar</>}</button></div></td></tr>)}</tbody></table></div>}
    </section>
    {modalAberto && <div className="estrutura-modal-fundo" role="presentation" onMouseDown={e => { if (e.target === e.currentTarget) setModalAberto(false); }}><section className="estrutura-modal" role="dialog" aria-modal="true" aria-labelledby="titulo-modal-casa"><div className="estrutura-modal-topo"><div><span className="sobretitulo-pagina">CADASTRO</span><h2 id="titulo-modal-casa">{edicao ? "Editar casa comunitária" : "Nova casa comunitária"}</h2></div><button className="botao-icone-estrutura" onClick={() => setModalAberto(false)} aria-label="Fechar"><X size={19}/></button></div><form onSubmit={salvar} className="estrutura-formulario"><label>Nome da casa comunitária <span>*</span><input value={nome} onChange={e => setNome(e.target.value)} maxLength={120} required placeholder="Ex.: Casa São José"/></label><label>Missão vinculada <span>*</span><select value={missaoId} onChange={e => setMissaoId(e.target.value)} required><option value="">Selecione uma missão</option>{missoes.filter(m=>filtroRegional==="todas"||m.regionalId===filtroRegional).map(m => <option key={m.id} value={m.id}>{m.nome}</option>)}</select></label><label>Descrição <textarea value={descricao} onChange={e => setDescricao(e.target.value)} rows={3} maxLength={500} placeholder="Informações complementares (opcional)"/></label><label className="estrutura-check"><input type="checkbox" checked={ativa} onChange={e => setAtiva(e.target.checked)}/> Casa comunitária ativa</label>{erro && <p className="estrutura-alerta erro">{erro}</p>}<div className="estrutura-modal-acoes"><button type="button" className="botao-secundario-estrutura" onClick={() => setModalAberto(false)}>Cancelar</button><button type="submit" className="botao-primario-estrutura" disabled={salvando || missoes.length === 0}>{salvando && <Loader2 className="girando" size={16}/>} {salvando ? "Salvando..." : "Salvar casa"}</button></div></form></section></div>}
  </div>;
}
