import Link from "next/link";
import { AlertCircle, Building2, BriefcaseBusiness, ClipboardList, Users, ArrowUpRight, Filter } from "lucide-react";

export const instant = false;
export default function DashboardAssistente() {
  return (
    <div className="dashboard-pagina">
      <section className="boas-vindas-dashboard">
        <div><span className="sobretitulo-pagina">GESTÃO DA FORMAÇÃO</span><h1 className="titulo-pagina">Dashboard</h1><p className="descricao-pagina">Gerencie a estrutura comunitária e acompanhe as solicitações das missões.</p></div>
        <span className="selo-administrador"><Users size={17} /> Assistente de Formação</span>
      </section>
      <section className="grade-indicadores grade-indicadores-quatro">
        {[
          { titulo: "Novas solicitações", icone: AlertCircle, destaque: true },
          { titulo: "Pendentes", icone: ClipboardList },
          { titulo: "Missões", icone: BriefcaseBusiness },
          { titulo: "Formadores", icone: Users },
        ].map(({ titulo, icone: Icone, destaque }) => <article className={`cartao-indicador ${destaque ? "cartao-indicador-alerta" : ""}`} key={titulo}><div className="indicador-topo"><span className="indicador-icone"><Icone size={19} /></span><span className="indicador-sem-dado">—</span></div><strong className="indicador-titulo">{titulo}</strong><span className="indicador-descricao">Aguardando integração dos dados</span></article>)}
      </section>
      <section className="secao-dashboard">
        <div className="cabecalho-secao-dashboard"><div><h2>Acompanhamento de solicitações</h2><p>As novas e pendentes terão destaque nesta área.</p></div><Link href="/assistente/solicitacoes" className="link-proxima-etapa">Ver solicitações <ArrowUpRight size={16} /></Link></div>
        <div className="filtro-missao"><Filter size={18} /><label htmlFor="filtro-missao">Filtrar por missão</label><select id="filtro-missao" defaultValue="" disabled><option value="">Todas as missões</option></select><span className="ajuda-filtro">As opções serão carregadas após a integração dos cadastros.</span></div>
        <div className="estado-vazio"><span className="estado-vazio-icone"><ClipboardList size={23} /></span><strong>Nenhuma solicitação carregada</strong><p>Quando as solicitações forem conectadas ao Firebase, as novas e pendentes aparecerão em destaque aqui.</p></div>
      </section>
      <section className="secao-dashboard"><div className="cabecalho-secao-dashboard"><div><h2>Cadastros e estrutura</h2><p>Acesse os cadastros sob sua responsabilidade.</p></div></div><div className="grade-atalhos">
        <Link className="cartao-atalho" href="/assistente/missoes"><span className="atalho-icone"><BriefcaseBusiness size={20}/></span><span className="atalho-textos"><strong>Missões</strong><small>Cadastrar e gerenciar missões</small></span><ArrowUpRight size={17}/></Link>
        <Link className="cartao-atalho" href="/assistente/casas"><span className="atalho-icone"><Building2 size={20}/></span><span className="atalho-textos"><strong>Casas comunitárias</strong><small>Organizar as casas das missões</small></span><ArrowUpRight size={17}/></Link>
        <Link className="cartao-atalho" href="/assistente/formadores"><span className="atalho-icone"><Users size={20}/></span><span className="atalho-textos"><strong>Formadores</strong><small>Cadastrar e vincular formadores</small></span><ArrowUpRight size={17}/></Link>
      </div></section>
    </div>
  );
}
