import Link from "next/link";
import { ClipboardList, History, PlusCircle, ArrowUpRight, Home, MapPin } from "lucide-react";

export default function DashboardFormador() {
  return (
    <div className="dashboard-pagina">
      <section className="boas-vindas-dashboard"><div><span className="sobretitulo-pagina">ESPAÇO DO FORMADOR</span><h1 className="titulo-pagina">Minhas solicitações</h1><p className="descricao-pagina">Cadastre solicitações e acompanhe o andamento dos pedidos da sua comunidade.</p></div><span className="selo-administrador"><Home size={17}/> Formador Comunitário</span></section>
      <section className="faixa-introducao"><div className="faixa-introducao-icone"><MapPin size={22}/></div><div><strong>Seu vínculo comunitário</strong><p>Missão e casa comunitária vinculadas ao seu cadastro serão exibidas aqui após a integração dos dados.</p></div></section>
      <section className="grade-indicadores grade-indicadores-duplo">
        <article className="cartao-indicador"><div className="indicador-topo"><span className="indicador-icone"><ClipboardList size={19}/></span><span className="indicador-sem-dado">—</span></div><strong className="indicador-titulo">Solicitações em andamento</strong><span className="indicador-descricao">Aguardando integração dos dados</span></article>
        <article className="cartao-indicador"><div className="indicador-topo"><span className="indicador-icone"><History size={19}/></span><span className="indicador-sem-dado">—</span></div><strong className="indicador-titulo">Total no histórico</strong><span className="indicador-descricao">Aguardando integração dos dados</span></article>
      </section>
      <section className="secao-dashboard"><div className="cabecalho-secao-dashboard"><div><h2>O que deseja fazer?</h2><p>Acesse suas solicitações e acompanhe as atualizações.</p></div></div><div className="grade-atalhos grade-atalhos-duplo">
        <Link className="cartao-atalho" href="/formador/solicitacoes"><span className="atalho-icone"><PlusCircle size={20}/></span><span className="atalho-textos"><strong>Nova solicitação</strong><small>Registrar um novo pedido para sua comunidade</small></span><ArrowUpRight size={17}/></Link>
        <Link className="cartao-atalho" href="/formador/historico"><span className="atalho-icone"><History size={20}/></span><span className="atalho-textos"><strong>Histórico de solicitações</strong><small>Consultar todos os pedidos já realizados</small></span><ArrowUpRight size={17}/></Link>
      </div></section>
    </div>
  );
}
