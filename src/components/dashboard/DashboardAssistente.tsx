"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import Link from "next/link";
import {
  AlertCircle,
  ArrowUpRight,
  BriefcaseBusiness,
  CheckCircle2,
  ClipboardList,
  Clock3,
  Filter,
  Loader2,
  RefreshCw,
  Users,
} from "lucide-react";

import { useAutenticacao } from "@/contexts/ContextoAutenticacao";
import { listarMissoes } from "@/services/estrutura.service";
import { listarSolicitacoes } from "@/services/solicitacoes.service";
import type { Missao } from "@/types/missao";
import type { Regional } from "@/types/regional";
import { listarRegionais } from "@/services/estrutura.service";
import type { Solicitacao } from "@/types/solicitacao";
import {
  classeStatusSolicitacao,
  formatarDataSolicitacao,
  textoStatusSolicitacao,
  textoTipoSolicitacao,
} from "@/components/solicitacoes/formatacao";

export function DashboardAssistente() {
  const { usuario, carregando: carregandoUsuario } = useAutenticacao();
  const [missoes, setMissoes] = useState<Missao[]>([]);
  const [regionais, setRegionais] = useState<Regional[]>([]);
  const [regionalFiltro, setRegionalFiltro] = useState("");
  const [solicitacoes, setSolicitacoes] = useState<Solicitacao[]>([]);
  const [missaoFiltro, setMissaoFiltro] = useState("");
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");
  const [atualizadoEm, setAtualizadoEm] = useState<Date | null>(null);

  const carregar = useCallback(async () => {
    if (!usuario || usuario.perfil !== "assistente_formacao") return;
    setCarregando(true);
    setErro("");
    try {
      const [listaMissoes, listaSolicitacoes, listaRegionais] = await Promise.all([
        listarMissoes(usuario),
        listarSolicitacoes(usuario, missaoFiltro || undefined),
        listarRegionais(usuario),
      ]);
      setMissoes(listaMissoes);
      setRegionais(listaRegionais);
      setSolicitacoes(listaSolicitacoes);
      setAtualizadoEm(new Date());
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Não foi possível carregar os dados do painel.");
    } finally {
      setCarregando(false);
    }
  }, [usuario, missaoFiltro]);

  useEffect(() => {
    if (!carregandoUsuario && usuario) void carregar();
  }, [carregandoUsuario, usuario, carregar]);

  const solicitacoesVisiveis = useMemo(() => solicitacoes.filter(item => !regionalFiltro || missoes.some(m => m.id === item.missaoId && m.regionalId === regionalFiltro)), [solicitacoes, regionalFiltro, missoes]);
  const novas = useMemo(
    () => solicitacoesVisiveis.filter((item) => item.status === "pendente"),
    [solicitacoesVisiveis]
  );
  const emAndamento = useMemo(
    () => solicitacoesVisiveis.filter((item) => item.status === "pendente" || item.status === "em_analise"),
    [solicitacoesVisiveis]
  );
  const recentes = solicitacoesVisiveis.slice(0, 6);

  if (carregandoUsuario || !usuario) {
    return <div className="estado-vazio"><Loader2 className="girando" size={24} /><p>Carregando painel...</p></div>;
  }

  return (
    <div className="dashboard-pagina">
      <section className="boas-vindas-dashboard">
        <div>
          <span className="sobretitulo-pagina">GESTÃO DA FORMAÇÃO</span>
          <h1 className="titulo-pagina">Dashboard</h1>
          <p className="descricao-pagina">Acompanhe as solicitações recebidas e a estrutura das missões.</p>
        </div>
        <span className="selo-administrador"><Users size={17} /> Assistente de Formação</span>
      </section>

      <section className="grade-indicadores grade-indicadores-quatro">
        <article className="cartao-indicador cartao-indicador-alerta">
          <div className="indicador-topo"><span className="indicador-icone"><AlertCircle size={19} /></span><strong className="indicador-numero-dashboard">{carregando ? "—" : novas.length}</strong></div>
          <strong className="indicador-titulo">Novas solicitações</strong>
          <span className="indicador-descricao">Aguardando primeira análise</span>
        </article>
        <article className="cartao-indicador">
          <div className="indicador-topo"><span className="indicador-icone"><Clock3 size={19} /></span><strong className="indicador-numero-dashboard">{carregando ? "—" : emAndamento.length}</strong></div>
          <strong className="indicador-titulo">Em andamento</strong>
          <span className="indicador-descricao">Pendentes ou em análise</span>
        </article>
        <article className="cartao-indicador">
          <div className="indicador-topo"><span className="indicador-icone"><ClipboardList size={19} /></span><strong className="indicador-numero-dashboard">{carregando ? "—" : solicitacoesVisiveis.length}</strong></div>
          <strong className="indicador-titulo">Solicitações</strong>
          <span className="indicador-descricao">Registros no filtro atual</span>
        </article>
        <article className="cartao-indicador">
          <div className="indicador-topo"><span className="indicador-icone"><BriefcaseBusiness size={19} /></span><strong className="indicador-numero-dashboard">{carregando ? "—" : missoes.filter(m => !regionalFiltro || m.regionalId === regionalFiltro).length}</strong></div>
          <strong className="indicador-titulo">Missões</strong>
          <span className="indicador-descricao">Missões cadastradas</span>
        </article>
      </section>

      <section className="secao-dashboard">
        <div className="cabecalho-secao-dashboard">
          <div><h2>Acompanhamento de solicitações</h2><p>As solicitações pendentes aparecem primeiro para facilitar o acompanhamento.</p></div>
          <div className="dashboard-acoes-topo">
            <button type="button" className="botao-atualizar-dashboard" onClick={() => void carregar()} disabled={carregando} aria-label="Atualizar painel"><RefreshCw size={16} className={carregando ? "girando" : ""} /> Atualizar</button>
            <Link href="/assistente/solicitacoes" className="link-proxima-etapa">Ver todas <ArrowUpRight size={16} /></Link>
          </div>
        </div>

        <div className="filtro-missao filtro-missao-dashboard">
          <Filter size={18} />
          <label htmlFor="filtro-regional-dashboard">Regional</label>
          <select id="filtro-regional-dashboard" value={regionalFiltro} onChange={(e) => { setRegionalFiltro(e.target.value); setMissaoFiltro(""); }}>
            <option value="">Todas as Regionais</option>{regionais.map((r) => <option key={r.id} value={r.id}>{r.nome}</option>)}
          </select>
          <label htmlFor="filtro-missao-dashboard">Missão</label>
          <select id="filtro-missao-dashboard" value={missaoFiltro} onChange={(e) => setMissaoFiltro(e.target.value)}>
            <option value="">Todas as missões</option>
            {missoes.filter(m => !regionalFiltro || m.regionalId === regionalFiltro).map((missao) => <option key={missao.id} value={missao.id}>{missao.nome}</option>)}
          </select>
          {atualizadoEm && <span className="ajuda-filtro">Atualizado às {atualizadoEm.toLocaleTimeString("pt-BR", { hour: "2-digit", minute: "2-digit" })}</span>}
        </div>

        {erro && <div className="mensagem-erro-dashboard" role="alert">{erro}</div>}

        {carregando ? (
          <div className="estado-vazio"><Loader2 className="girando" size={24} /><strong>Atualizando solicitações...</strong></div>
        ) : recentes.length === 0 ? (
          <div className="estado-vazio"><span className="estado-vazio-icone"><ClipboardList size={23} /></span><strong>Nenhuma solicitação encontrada</strong><p>Quando um Formador Comunitário cadastrar uma solicitação, ela aparecerá nesta área.</p></div>
        ) : (
          <div className="dashboard-solicitacoes-lista">
            {recentes.map((item) => (
              <article className={`dashboard-solicitacao-item ${item.status === "pendente" ? "dashboard-solicitacao-pendente" : ""}`} key={item.id}>
                <div className="dashboard-solicitacao-conteudo">
                  <div className="dashboard-solicitacao-titulo"><strong>{textoTipoSolicitacao(item.tipo)}</strong><span className={classeStatusSolicitacao(item.status)}>{textoStatusSolicitacao(item.status)}</span></div>
                  <p><b>Solicitante:</b> {item.solicitanteNome}{(item.pessoaIndicadaNome || item.nomeIndicado) ? ` · Indicação: ${item.pessoaIndicadaNome || item.nomeIndicado}` : ""}</p>
                  <small>Enviada em {formatarDataSolicitacao(item.criadoEm)}</small>
                </div>
                {item.status === "pendente" && <span className="dashboard-solicitacao-alerta"><AlertCircle size={15} /> Nova</span>}
              </article>
            ))}
            <div className="dashboard-lista-rodape"><span>Exibindo {recentes.length} de {solicitacoesVisiveis.length} solicitações</span><Link href="/assistente/solicitacoes">Abrir gerenciamento <ArrowUpRight size={15} /></Link></div>
          </div>
        )}
      </section>

      <section className="secao-dashboard">
        <div className="cabecalho-secao-dashboard"><div><h2>Cadastros e estrutura</h2><p>Acesse os cadastros sob sua responsabilidade.</p></div></div>
        <div className="grade-atalhos">
          <Link className="cartao-atalho" href="/assistente/missoes"><span className="atalho-icone"><BriefcaseBusiness size={20}/></span><span className="atalho-textos"><strong>Missões</strong><small>Cadastrar e gerenciar missões</small></span><ArrowUpRight size={17}/></Link>
          <Link className="cartao-atalho" href="/assistente/casas"><span className="atalho-icone"><CheckCircle2 size={20}/></span><span className="atalho-textos"><strong>Casas comunitárias</strong><small>Organizar as casas das missões</small></span><ArrowUpRight size={17}/></Link>
          <Link className="cartao-atalho" href="/assistente/formadores"><span className="atalho-icone"><Users size={20}/></span><span className="atalho-textos"><strong>Formadores</strong><small>Cadastrar e vincular formadores</small></span><ArrowUpRight size={17}/></Link>
        </div>
      </section>
    </div>
  );
}
