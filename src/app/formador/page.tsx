"use client";

import Link from "next/link";
import { useCallback, useEffect, useMemo, useState } from "react";
import {
  AlertCircle,
  ArrowUpRight,
  Building2,
  CheckCircle2,
  ClipboardList,
  History,
  Home,
  Loader2,
  MapPin,
  PlusCircle,
  RefreshCw,
} from "lucide-react";

import { useAutenticacao } from "@/contexts/ContextoAutenticacao";
import {
  buscarCasaDoFormador,
  buscarMissaoDoFormador,
} from "@/services/estrutura.service";
import { listarSolicitacoes } from "@/services/solicitacoes.service";
import type { CasaComunitaria } from "@/types/casa-comunitaria";
import type { Missao } from "@/types/missao";
import type { Solicitacao } from "@/types/solicitacao";
import {
  classeStatusSolicitacao,
  formatarDataSolicitacao,
  textoStatusSolicitacao,
  textoTipoSolicitacao,
} from "@/components/solicitacoes/formatacao";

export default function DashboardFormador() {
  const { usuario } = useAutenticacao();
  const [itens, setItens] = useState<Solicitacao[]>([]);
  const [missao, setMissao] = useState<Missao | null>(null);
  const [casa, setCasa] = useState<CasaComunitaria | null>(null);
  const [carregando, setCarregando] = useState(true);
  const [erro, setErro] = useState("");

  const carregar = useCallback(async () => {
    if (!usuario) return;
    setCarregando(true);
    setErro("");
    try {
      const [solicitacoes, dadosMissao, dadosCasa] = await Promise.all([
        listarSolicitacoes(usuario),
        buscarMissaoDoFormador(usuario),
        buscarCasaDoFormador(usuario),
      ]);
      setItens(solicitacoes);
      setMissao(dadosMissao);
      setCasa(dadosCasa);
    } catch (e) {
      setErro(
        e instanceof Error
          ? e.message
          : "Não foi possível atualizar o dashboard. Tente novamente."
      );
    } finally {
      setCarregando(false);
    }
  }, [usuario]);

  useEffect(() => {
    void carregar();
  }, [carregar]);

  const emAndamento = useMemo(
    () => itens.filter((item) => item.status === "pendente" || item.status === "em_analise").length,
    [itens]
  );

  const recentes = useMemo(
    () => [...itens]
      .sort((a, b) => {
        const dataA = a.criadoEm instanceof Date
          ? a.criadoEm.getTime()
          : a.criadoEm?.toMillis?.() ?? 0;
        const dataB = b.criadoEm instanceof Date
          ? b.criadoEm.getTime()
          : b.criadoEm?.toMillis?.() ?? 0;
        return dataB - dataA;
      })
      .slice(0, 5),
    [itens]
  );

  return (
    <div className="dashboard-pagina">
      <section className="boas-vindas-dashboard">
        <div>
          <span className="sobretitulo-pagina">ESPAÇO DO FORMADOR</span>
          <h1 className="titulo-pagina">Minhas solicitações</h1>
          <p className="descricao-pagina">
            Cadastre solicitações e acompanhe o andamento dos pedidos da sua comunidade.
          </p>
        </div>
        <span className="selo-administrador"><Home size={17} /> Formador Comunitário</span>
      </section>

      <section className="faixa-introducao">
        <div className="faixa-introducao-icone"><MapPin size={22} /></div>
        <div>
          <strong>Seu vínculo comunitário</strong>
          <p>
            {missao?.nome || "Missão não identificada"} · {casa?.nome || "Casa comunitária não identificada"}
          </p>
        </div>
      </section>

      {erro && <p className="estrutura-alerta erro"><AlertCircle size={17} />{erro}</p>}

      <section className="grade-indicadores grade-indicadores-duplo">
        <article className="cartao-indicador">
          <div className="indicador-topo">
            <span className="indicador-icone"><ClipboardList size={19} /></span>
            <strong className="indicador-valor">{carregando ? "—" : emAndamento}</strong>
          </div>
          <strong className="indicador-titulo">Solicitações em andamento</strong>
          <span className="indicador-descricao">Pendentes ou em análise</span>
        </article>
        <article className="cartao-indicador">
          <div className="indicador-topo">
            <span className="indicador-icone"><History size={19} /></span>
            <strong className="indicador-valor">{carregando ? "—" : itens.length}</strong>
          </div>
          <strong className="indicador-titulo">Total no histórico</strong>
          <span className="indicador-descricao">Todas as solicitações realizadas</span>
        </article>
      </section>

      <section className="secao-dashboard">
        <div className="cabecalho-secao-dashboard">
          <div>
            <h2>Solicitações recentes</h2>
            <p>Acompanhe os últimos pedidos e os retornos da equipe de formação.</p>
          </div>
          <button type="button" className="botao-secundario-estrutura" onClick={() => void carregar()} disabled={carregando}>
            {carregando ? <Loader2 className="girando" size={16} /> : <RefreshCw size={16} />}
            Atualizar
          </button>
        </div>

        {carregando ? (
          <div className="estrutura-carregando"><Loader2 className="girando" size={22} /> Atualizando suas solicitações...</div>
        ) : recentes.length === 0 ? (
          <div className="estado-vazio">
            <span className="estado-vazio-icone"><ClipboardList size={23} /></span>
            <strong>Nenhuma solicitação realizada</strong>
            <p>Quando você enviar uma solicitação, ela aparecerá aqui.</p>
          </div>
        ) : (
          <div className="estrutura-tabela-wrap">
            <table className="estrutura-tabela">
              <thead>
                <tr><th>Solicitação</th><th>Data</th><th>Status</th></tr>
              </thead>
              <tbody>
                {recentes.map((item) => (
                  <tr key={item.id}>
                    <td>
                      <strong>{textoTipoSolicitacao(item.tipo)}</strong>
                      {(item.pessoaIndicadaNome || item.nomeIndicado) && <small className="dashboard-formador-indicado">Indicação: {item.pessoaIndicadaNome || item.nomeIndicado}</small>}
                    </td>
                    <td>{formatarDataSolicitacao(item.criadoEm)}</td>
                    <td><span className={classeStatusSolicitacao(item.status)}>{textoStatusSolicitacao(item.status)}</span></td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
        <div className="dashboard-formador-link-historico">
          <Link href="/formador/historico" className="link-proxima-etapa">Ver histórico completo <ArrowUpRight size={16} /></Link>
        </div>
      </section>

      <section className="secao-dashboard">
        <div className="cabecalho-secao-dashboard">
          <div><h2>O que deseja fazer?</h2><p>Acesse suas solicitações e acompanhe as atualizações.</p></div>
        </div>
        <div className="grade-atalhos grade-atalhos-duplo">
          <Link className="cartao-atalho" href="/formador/solicitacoes">
            <span className="atalho-icone"><PlusCircle size={20} /></span>
            <span className="atalho-textos"><strong>Nova solicitação</strong><small>Registrar um novo pedido para sua comunidade</small></span>
            <ArrowUpRight size={17} />
          </Link>
          <Link className="cartao-atalho" href="/formador/historico">
            <span className="atalho-icone"><History size={20} /></span>
            <span className="atalho-textos"><strong>Histórico de solicitações</strong><small>Consultar todos os pedidos já realizados</small></span>
            <ArrowUpRight size={17} />
          </Link>
        </div>
      </section>
    </div>
  );
}
