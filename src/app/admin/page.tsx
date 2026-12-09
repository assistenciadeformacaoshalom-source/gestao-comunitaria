import Link from "next/link";
import {
  ArrowUpRight,
  Building2,
  ClipboardList,
  Users,
  BriefcaseBusiness,
  ShieldCheck,
  UserRound,
  Settings,
} from "lucide-react";

const indicadores = [
  { titulo: "Missões", descricao: "Missões cadastradas", icone: BriefcaseBusiness },
  { titulo: "Casas comunitárias", descricao: "Casas cadastradas", icone: Building2 },
  { titulo: "Formadores", descricao: "Formadores ativos", icone: Users },
  { titulo: "Solicitações", descricao: "Solicitações registradas", icone: ClipboardList },
];

const atalhos = [
  { titulo: "Gerenciar usuários", descricao: "Perfis, acessos e situação dos usuários", href: "/admin/usuarios", icone: UserRound },
  { titulo: "Missões", descricao: "Consultar e organizar as missões", href: "/admin/missoes", icone: BriefcaseBusiness },
  { titulo: "Casas comunitárias", descricao: "Acessar os cadastros das casas", href: "/admin/casas", icone: Building2 },
  { titulo: "Solicitações", descricao: "Acompanhar as solicitações do sistema", href: "/admin/solicitacoes", icone: ClipboardList },
];

export default function DashboardAdministrador() {
  return (
    <div className="dashboard-pagina">
      <section className="boas-vindas-dashboard">
        <div>
          <span className="sobretitulo-pagina">VISÃO GERAL</span>
          <h1 className="titulo-pagina">Dashboard</h1>
          <p className="descricao-pagina">Acompanhe a estrutura e a organização da Gestão Comunitária.</p>
        </div>
        <div className="selo-administrador"><ShieldCheck size={17} /> Painel do Administrador</div>
      </section>

      <section className="faixa-introducao">
        <div className="faixa-introducao-icone"><ShieldCheck size={23} /></div>
        <div>
          <strong>Bem-vindo ao ambiente administrativo</strong>
          <p>Este é o espaço central para administrar usuários, missões, casas comunitárias e solicitações.</p>
        </div>
      </section>

      <section className="secao-dashboard">
        <div className="cabecalho-secao-dashboard">
          <div><h2>Indicadores gerais</h2><p>Resumo dos registros da plataforma</p></div>
          <span className="rotulo-em-preparacao">Aguardando integração dos dados</span>
        </div>
        <div className="grade-indicadores">
          {indicadores.map(({ titulo, descricao, icone: Icone }) => (
            <article className="cartao-indicador" key={titulo}>
              <div className="indicador-topo"><span className="indicador-icone"><Icone size={19} /></span><span className="indicador-sem-dado">—</span></div>
              <strong className="indicador-titulo">{titulo}</strong>
              <span className="indicador-descricao">{descricao}</span>
            </article>
          ))}
        </div>
      </section>

      <section className="secao-dashboard">
        <div className="cabecalho-secao-dashboard">
          <div><h2>Acessos rápidos</h2><p>Atalhos para as principais áreas administrativas</p></div>
        </div>
        <div className="grade-atalhos">
          {atalhos.map(({ titulo, descricao, href, icone: Icone }) => (
            <Link className="cartao-atalho" href={href} key={href}>
              <span className="atalho-icone"><Icone size={20} /></span>
              <span className="atalho-textos"><strong>{titulo}</strong><small>{descricao}</small></span>
              <ArrowUpRight size={17} className="atalho-seta" />
            </Link>
          ))}
        </div>
      </section>

      <section className="bloco-proximas-etapas">
        <div className="proximas-etapas-cabecalho"><div><span className="sobretitulo-pagina">CONTINUIDADE DO PROJETO</span><h2>Estrutura pronta para crescer</h2></div><Settings size={21} /></div>
        <p>Os módulos de cadastro e gerenciamento serão conectados às coleções do Firebase na próxima etapa, preservando as permissões de cada perfil.</p>
        <Link href="/admin/usuarios" className="link-proxima-etapa">Ir para usuários <ArrowUpRight size={16} /></Link>
      </section>
    </div>
  );
}
