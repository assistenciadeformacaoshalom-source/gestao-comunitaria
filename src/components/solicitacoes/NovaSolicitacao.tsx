"use client";

import { FormEvent, useEffect, useState } from "react";
import { CheckCircle2, ClipboardPlus, Loader2, Send } from "lucide-react";
import { useAutenticacao } from "@/contexts/ContextoAutenticacao";
import { criarSolicitacao } from "@/services/solicitacoes.service";
import { buscarCasaDoFormador, buscarMissaoDoFormador } from "@/services/estrutura.service";
import type { CasaComunitaria } from "@/types/casa-comunitaria";
import type { Missao } from "@/types/missao";
import type { TipoSolicitacao } from "@/types/solicitacao";

export function NovaSolicitacao() {
  const { usuario } = useAutenticacao();
  const [tipo, setTipo] = useState<TipoSolicitacao>("novo_coordenador_casa");
  const [nomeIndicado, setNomeIndicado] = useState("");
  const [observacaoInicial, setObservacaoInicial] = useState("");
  const [missao, setMissao] = useState<Missao | null>(null);
  const [casa, setCasa] = useState<CasaComunitaria | null>(null);
  const [carregandoVinculo, setCarregandoVinculo] = useState(true);
  const [salvando, setSalvando] = useState(false);
  const [erro, setErro] = useState("");
  const [sucesso, setSucesso] = useState("");

  useEffect(() => {
    let ativo = true;
    async function carregarVinculos() {
      if (!usuario || usuario.perfil !== "formador_comunitario") return;
      setCarregandoVinculo(true);
      try {
        const [m, c] = await Promise.all([
          buscarMissaoDoFormador(usuario),
          buscarCasaDoFormador(usuario),
        ]);
        if (ativo) { setMissao(m); setCasa(c); }
      } catch (e) {
        if (ativo) setErro(e instanceof Error ? e.message : "Não foi possível consultar seus vínculos.");
      } finally { if (ativo) setCarregandoVinculo(false); }
    }
    void carregarVinculos();
    return () => { ativo = false; };
  }, [usuario]);

  async function enviar(evento: FormEvent<HTMLFormElement>) {
    evento.preventDefault();
    if (!usuario) return;
    setSalvando(true); setErro(""); setSucesso("");
    try {
      await criarSolicitacao(usuario, { tipo, nomeIndicado, observacaoInicial });
      setNomeIndicado(""); setObservacaoInicial("");
      setSucesso("Solicitação enviada com sucesso! Ela já está disponível para a equipe de formação.");
    } catch (e) {
      setErro(e instanceof Error ? e.message : "Não foi possível enviar sua solicitação.");
    } finally { setSalvando(false); }
  }

  return <div className="dashboard-pagina">
    <section className="boas-vindas-dashboard">
      <div><span className="sobretitulo-pagina">ACOMPANHAMENTO DA COMUNIDADE</span><h1 className="titulo-pagina">Nova solicitação</h1><p className="descricao-pagina">Registre uma necessidade da sua casa comunitária para avaliação da equipe de formação.</p></div>
    </section>
    {carregandoVinculo ? <div className="estrutura-carregando"><Loader2 className="girando" size={22}/> Carregando seus vínculos...</div> : !missao || !casa ? <div className="estrutura-alerta erro">Seu usuário ainda não possui uma missão e uma casa comunitária válidas. Solicite à Assistência de Formação que confira seu cadastro.</div> : <>
      <section className="solicitacao-vinculo">
        <div><span>MISSÃO</span><strong>{missao.nome}</strong></div>
        <div><span>CASA COMUNITÁRIA</span><strong>{casa.nome}</strong></div>
      </section>
      <section className="solicitacao-form-card">
        <div className="solicitacao-form-intro"><span className="solicitacao-form-icone"><ClipboardPlus size={23}/></span><div><h2>Dados da solicitação</h2><p>Preencha as informações abaixo. O nome indicado é opcional.</p></div></div>
        <form onSubmit={enviar} className="estrutura-formulario solicitacao-formulario">
          <label>Tipo de solicitação <span>*</span><select value={tipo} onChange={e => setTipo(e.target.value as TipoSolicitacao)}><option value="novo_coordenador_casa">Novo Coordenador de Casa</option><option value="novo_economo">Novo Ecônomo</option></select></label>
          <label>Nome da pessoa indicada <small>(opcional)</small><input value={nomeIndicado} onChange={e => setNomeIndicado(e.target.value)} maxLength={140} placeholder="Informe um nome, se já houver indicação"/></label>
          <label>Observações iniciais <small>(opcional)</small><textarea value={observacaoInicial} onChange={e => setObservacaoInicial(e.target.value)} rows={4} maxLength={1500} placeholder="Acrescente informações que possam ajudar na análise..."/></label>
          {erro && <p className="estrutura-alerta erro">{erro}</p>}
          {sucesso && <p className="estrutura-alerta sucesso"><CheckCircle2 size={17}/>{sucesso}</p>}
          <div className="solicitacao-form-acoes"><p>Após o envio, você poderá acompanhar o andamento pelo menu <strong>Histórico</strong>.</p><button className="botao-primario-estrutura" type="submit" disabled={salvando}>{salvando ? <Loader2 className="girando" size={17}/> : <Send size={16}/>} {salvando ? "Enviando..." : "Enviar solicitação"}</button></div>
        </form>
      </section>
    </>}
  </div>;
}
