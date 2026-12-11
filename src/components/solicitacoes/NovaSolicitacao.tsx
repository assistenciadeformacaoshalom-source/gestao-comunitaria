"use client";

import { FormEvent, useEffect, useState } from "react";
import { CheckCircle2, ClipboardPlus, Loader2, Send } from "lucide-react";
import { useAutenticacao } from "@/contexts/ContextoAutenticacao";
import { criarSolicitacao } from "@/services/solicitacoes.service";
import { buscarCasaDoFormador, buscarMissaoDoFormador } from "@/services/estrutura.service";
import type { CasaComunitaria } from "@/types/casa-comunitaria";
import type { Missao } from "@/types/missao";
import type { NivelFormativo, MotivoMudanca, TipoSolicitacao } from "@/types/solicitacao";

const niveis: NivelFormativo[] = ["D2", "T1", "T2", "T3", "T4", "T5", "Permanente", "Definitivo"];
const motivos: MotivoMudanca[] = ["Enfermidade", "Não tem perfil", "Transferência", "Acúmulo de função", "Outro"];
const tipos: { valor: TipoSolicitacao; rotulo: string }[] = [
  { valor: "coordenadora_residencia_feminina", rotulo: "Coordenadora de Residência Feminina" },
  { valor: "coordenador_residencia_masculina", rotulo: "Coordenador de Residência Masculina" },
  { valor: "coordenacao_alimentacao", rotulo: "Coordenador(a) da Alimentação" },
  { valor: "formador_assistente", rotulo: "Formador(a) Assistente" },
  { valor: "formador_postulantes", rotulo: "Formador(a) dos Postulantes" },
  { valor: "economo_casa", rotulo: "Ecônomo(a) de Casa" },
];

export function NovaSolicitacao() {
  const { usuario } = useAutenticacao();
  const [tipo, setTipo] = useState<TipoSolicitacao>("coordenadora_residencia_feminina");
  const [pessoaAtualNome, setPessoaAtualNome] = useState("");
  const [pessoaAtualNivelFormativo, setPessoaAtualNivelFormativo] = useState<NivelFormativo | "">("");
  const [motivoMudanca, setMotivoMudanca] = useState<MotivoMudanca | "">("");
  const [motivoMudancaOutro, setMotivoMudancaOutro] = useState("");
  const [pessoaIndicadaNome, setPessoaIndicadaNome] = useState("");
  const [pessoaIndicadaNivelFormativo, setPessoaIndicadaNivelFormativo] = useState<NivelFormativo | "">("");
  const [pessoaIndicadaApostolados, setPessoaIndicadaApostolados] = useState("");
  const [pessoaIndicadaHabilidadesPerfil, setPessoaIndicadaHabilidadesPerfil] = useState("");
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
        const [m, c] = await Promise.all([buscarMissaoDoFormador(usuario), buscarCasaDoFormador(usuario)]);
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
    const indicacaoIniciada = Boolean(pessoaIndicadaNome.trim() || pessoaIndicadaNivelFormativo || pessoaIndicadaApostolados.trim() || pessoaIndicadaHabilidadesPerfil.trim());
    if (indicacaoIniciada && (!pessoaIndicadaNome.trim() || !pessoaIndicadaNivelFormativo || !pessoaIndicadaApostolados.trim() || !pessoaIndicadaHabilidadesPerfil.trim())) {
      setErro("Para registrar uma indicação, preencha nome, nível formativo, apostolados e habilidades/perfil. Se não houver indicação, deixe toda a seção em branco.");
      return;
    }
    setSalvando(true); setErro(""); setSucesso("");
    try {
      await criarSolicitacao(usuario, {
        tipo,
        pessoaAtualNome,
        pessoaAtualNivelFormativo: pessoaAtualNivelFormativo as NivelFormativo,
        motivoMudanca: motivoMudanca as MotivoMudanca,
        motivoMudancaOutro,
        pessoaIndicadaNome,
        pessoaIndicadaNivelFormativo: pessoaIndicadaNivelFormativo || undefined,
        pessoaIndicadaApostolados,
        pessoaIndicadaHabilidadesPerfil,
      });
      setPessoaAtualNome(""); setPessoaAtualNivelFormativo(""); setMotivoMudanca(""); setMotivoMudancaOutro("");
      setPessoaIndicadaNome(""); setPessoaIndicadaNivelFormativo(""); setPessoaIndicadaApostolados(""); setPessoaIndicadaHabilidadesPerfil("");
      setSucesso("Solicitação enviada com sucesso! Ela já está disponível para a equipe de formação.");
    } catch (e) { setErro(e instanceof Error ? e.message : "Não foi possível enviar sua solicitação."); }
    finally { setSalvando(false); }
  }

  return <div className="dashboard-pagina">
    <section className="boas-vindas-dashboard"><div><span className="sobretitulo-pagina">ACOMPANHAMENTO DA COMUNIDADE</span><h1 className="titulo-pagina">Nova solicitação</h1><p className="descricao-pagina">Registre uma necessidade da sua casa comunitária para avaliação da equipe de formação.</p></div></section>
    {carregandoVinculo ? <div className="estrutura-carregando"><Loader2 className="girando" size={22}/> Carregando seus vínculos...</div> : !missao || !casa ? <div className="estrutura-alerta erro">Seu usuário ainda não possui uma missão e uma casa comunitária válidas. Solicite à Assistência de Formação que confira seu cadastro.</div> : <>
      <section className="solicitacao-vinculo"><div><span>MISSÃO</span><strong>{missao.nome}</strong></div><div><span>CASA COMUNITÁRIA</span><strong>{casa.nome}</strong></div></section>
      <section className="solicitacao-form-card">
        <div className="solicitacao-form-intro"><span className="solicitacao-form-icone"><ClipboardPlus size={23}/></span><div><h2>Dados da solicitação</h2><p>Informe quem exerce atualmente a função e, se houver, os dados da pessoa indicada.</p></div></div>
        <form onSubmit={enviar} className="estrutura-formulario solicitacao-formulario">
          <label>Tipo de solicitação <span>*</span><select required value={tipo} onChange={e => setTipo(e.target.value as TipoSolicitacao)}>{tipos.map(t => <option key={t.valor} value={t.valor}>{t.rotulo}</option>)}</select></label>
          <h3 className="solicitacao-secao-titulo">Pessoa que atualmente exerce a função</h3>
          <label>Nome completo <span>*</span><input required value={pessoaAtualNome} onChange={e => setPessoaAtualNome(e.target.value)} maxLength={140} placeholder="Nome da pessoa atualmente na função"/></label>
          <label>Nível formativo <span>*</span><select required value={pessoaAtualNivelFormativo} onChange={e => setPessoaAtualNivelFormativo(e.target.value as NivelFormativo | "")}><option value="">Selecione o nível formativo</option>{niveis.map(n => <option key={n} value={n}>{n}</option>)}</select></label>
          <label>Motivo da mudança <span>*</span><select required value={motivoMudanca} onChange={e => {setMotivoMudanca(e.target.value as MotivoMudanca | "");setMotivoMudancaOutro("");}}><option value="">Selecione o motivo</option>{motivos.map(m => <option key={m} value={m}>{m}</option>)}</select></label>
          {motivoMudanca === "Outro" && <label>Descreva o motivo <span>*</span><textarea required value={motivoMudancaOutro} onChange={e => setMotivoMudancaOutro(e.target.value)} rows={3} maxLength={1000} placeholder="Descreva o outro motivo da mudança"/> </label>}
          <div className="solicitacao-indicacao-opcional"><h3 className="solicitacao-secao-titulo">Pessoa indicada <small>(opcional)</small></h3><p>Se ainda não houver indicação, deixe todos os campos desta seção em branco. Ao iniciar o preenchimento, complete as quatro informações.</p></div>
          <label>Nome completo da pessoa indicada<input value={pessoaIndicadaNome} onChange={e => setPessoaIndicadaNome(e.target.value)} maxLength={140} placeholder="Nome da pessoa indicada"/></label>
          <label>Nível formativo<select value={pessoaIndicadaNivelFormativo} onChange={e => setPessoaIndicadaNivelFormativo(e.target.value as NivelFormativo | "")}><option value="">Selecione o nível formativo</option>{niveis.map(n => <option key={n} value={n}>{n}</option>)}</select></label>
          <label>Apostolados<textarea value={pessoaIndicadaApostolados} onChange={e => setPessoaIndicadaApostolados(e.target.value)} rows={3} maxLength={1500} placeholder="Informe os apostolados da pessoa indicada"/></label>
          <label>Habilidades/Perfil<textarea value={pessoaIndicadaHabilidadesPerfil} onChange={e => setPessoaIndicadaHabilidadesPerfil(e.target.value)} rows={4} maxLength={2000} placeholder="Descreva habilidades e características do perfil da pessoa indicada"/></label>
          {erro && <p className="estrutura-alerta erro">{erro}</p>}
          {sucesso && <p className="estrutura-alerta sucesso"><CheckCircle2 size={17}/>{sucesso}</p>}
          <div className="solicitacao-form-acoes"><p>Após o envio, você poderá acompanhar o andamento pelo menu <strong>Histórico</strong>.</p><button className="botao-primario-estrutura" type="submit" disabled={salvando}>{salvando ? <Loader2 className="girando" size={17}/> : <Send size={16}/>} {salvando ? "Enviando..." : "Enviar solicitação"}</button></div>
        </form>
      </section>
    </>}
  </div>;
}
