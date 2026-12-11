"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import {
  Activity,
  Bell,
  Building2,
  ChevronDown,
  ClipboardList,
  Home,
  LayoutDashboard,
  LogOut,
  Menu,
  Settings,
  ShieldCheck,
  Users,
  UserRound,
  X,
  BriefcaseBusiness,
  MapPinned,
  History,
  PlusCircle,
} from "lucide-react";
import { useAutenticacao } from "@/contexts/ContextoAutenticacao";
import type { PerfilUsuario } from "@/types/usuario";

type ItemMenu = {
  titulo: string;
  href: string;
  icone: typeof LayoutDashboard;
};

const configuracaoPerfil: Record<PerfilUsuario, { titulo: string; descricao: string; base: string; menu: ItemMenu[] }> = {
  administrador: {
    titulo: "Administrador",
    descricao: "Administração geral da plataforma",
    base: "/admin",
    menu: [
      { titulo: "Dashboard", href: "/admin", icone: LayoutDashboard },
      { titulo: "Regionais", href: "/admin/regionais", icone: MapPinned },
      { titulo: "Missões", href: "/admin/missoes", icone: BriefcaseBusiness },
      { titulo: "Casas comunitárias", href: "/admin/casas", icone: Building2 },
      { titulo: "Formadores", href: "/admin/formadores", icone: Users },
      { titulo: "Solicitações", href: "/admin/solicitacoes", icone: ClipboardList },
      { titulo: "Funções", href: "/admin/funcoes", icone: ShieldCheck },
      { titulo: "Usuários", href: "/admin/usuarios", icone: UserRound },
      { titulo: "Configurações", href: "/admin/configuracoes", icone: Settings },
    ],
  },
  assistente_formacao: {
    titulo: "Assistente de Formação",
    descricao: "Gestão de missões, casas e solicitações",
    base: "/assistente",
    menu: [
      { titulo: "Dashboard", href: "/assistente", icone: LayoutDashboard },
      { titulo: "Regionais", href: "/assistente/regionais", icone: MapPinned },
      { titulo: "Missões", href: "/assistente/missoes", icone: BriefcaseBusiness },
      { titulo: "Casas comunitárias", href: "/assistente/casas", icone: Building2 },
      { titulo: "Formadores", href: "/assistente/formadores", icone: Users },
      { titulo: "Solicitações", href: "/assistente/solicitacoes", icone: ClipboardList },
    ],
  },
  formador_comunitario: {
    titulo: "Formador Comunitário",
    descricao: "Acompanhamento das solicitações da comunidade",
    base: "/formador",
    menu: [
      { titulo: "Dashboard", href: "/formador", icone: LayoutDashboard },
      { titulo: "Nova solicitação", href: "/formador/solicitacoes", icone: PlusCircle },
      { titulo: "Histórico", href: "/formador/historico", icone: History },
    ],
  },
};

function iniciais(nome: string) {
  return nome
    .trim()
    .split(/\s+/)
    .slice(0, 2)
    .map((parte) => parte[0]?.toLocaleUpperCase("pt-BR"))
    .join("") || "GC";
}

export function AreaComPerfil({
  perfilPermitido,
  children,
}: {
  perfilPermitido: PerfilUsuario;
  children: React.ReactNode;
}) {
  const { usuario, carregando, desconectar } = useAutenticacao();
  const router = useRouter();
  const pathname = usePathname();
  const [menuMobileAberto, setMenuMobileAberto] = useState(false);
  const [menuUsuarioAberto, setMenuUsuarioAberto] = useState(false);

  useEffect(() => {
    if (carregando) return;
    if (!usuario) {
      router.replace("/login");
      return;
    }
    if (usuario.perfil !== perfilPermitido) {
      router.replace(configuracaoPerfil[usuario.perfil].base);
    }
  }, [carregando, usuario, perfilPermitido, router]);

  const configuracao = useMemo(() => configuracaoPerfil[perfilPermitido], [perfilPermitido]);
  const nomeUsuario = usuario?.nome || "Usuário";
  const itemAtivo = (href: string) => href === configuracao.base
    ? pathname === href
    : pathname === href || pathname.startsWith(`${href}/`);

  async function sairDaConta() {
    await desconectar();
    router.replace("/login");
  }

  if (carregando || !usuario || usuario.perfil !== perfilPermitido) {
    return (
      <main className="estado-carregamento">
        <span className="indicador-carregamento" />
        <p>Preparando seu ambiente de trabalho...</p>
      </main>
    );
  }

  return (
    <div className="estrutura-app">
      {menuMobileAberto && (
        <button className="fundo-menu-mobile" aria-label="Fechar menu" onClick={() => setMenuMobileAberto(false)} />
      )}

      <aside className={`menu-lateral ${menuMobileAberto ? "menu-lateral-aberto" : ""}`}>
        <div className="marca-sistema">
          <div className="marca-simbolo"><Home size={22} strokeWidth={2.1} /></div>
          <div className="marca-textos">
            <strong>Gestão Comunitária</strong>
            <span>MISSÕES E FORMAÇÃO</span>
          </div>
          <button className="fechar-menu-mobile" aria-label="Fechar menu" onClick={() => setMenuMobileAberto(false)}><X size={20} /></button>
        </div>

        <div className="menu-legenda">MENU PRINCIPAL</div>
        <nav className="navegacao-principal" aria-label="Navegação principal">
          {configuracao.menu.map((item) => {
            const Icone = item.icone;
            return (
              <Link
                key={item.href}
                href={item.href}
                className={`item-navegacao ${itemAtivo(item.href) ? "item-navegacao-ativo" : ""}`}
                onClick={() => setMenuMobileAberto(false)}
                aria-current={itemAtivo(item.href) ? "page" : undefined}
              >
                <Icone size={18} strokeWidth={1.9} />
                <span>{item.titulo}</span>
                {itemAtivo(item.href) && <span className="marcador-ativo" />}
              </Link>
            );
          })}
        </nav>

        <div className="menu-lateral-rodape">
          <div className="cartao-ajuda">
            <div className="cartao-ajuda-icone"><Activity size={17} /></div>
            <strong>Gestão em comunidade</strong>
            <p>Um espaço integrado para fortalecer a missão e a formação.</p>
          </div>
          <div className="versao-sistema">GESTÃO COMUNITÁRIA · AMBIENTE INSTITUCIONAL</div>
        </div>
      </aside>

      <div className="conteudo-app">
        <header className="cabecalho-app">
          <div className="cabecalho-esquerda">
            <button className="botao-menu-mobile" aria-label="Abrir menu" onClick={() => setMenuMobileAberto(true)}><Menu size={21} /></button>
            <div>
              <p className="cabecalho-contexto">ESPAÇO DE TRABALHO</p>
              <p className="cabecalho-perfil">{configuracao.titulo}</p>
            </div>
          </div>
          <div className="cabecalho-acoes">
            <span className="botao-notificacao" aria-label="Notificações" title="Central de notificações em preparação"><Bell size={19} /><span /></span>
            <div className="separador-cabecalho" />
            <div className="area-usuario">
              <button className="botao-usuario" onClick={() => setMenuUsuarioAberto((aberto) => !aberto)} aria-expanded={menuUsuarioAberto}>
                <span className="avatar-usuario">{iniciais(nomeUsuario)}</span>
                <span className="dados-usuario"><strong>{nomeUsuario}</strong><small>{configuracao.titulo}</small></span>
                <ChevronDown size={16} className="seta-usuario" />
              </button>
              {menuUsuarioAberto && (
                <div className="menu-usuario-popover">
                  <div className="menu-usuario-email">{usuario.email}</div>
                  <button onClick={sairDaConta}><LogOut size={16} /> Sair da plataforma</button>
                </div>
              )}
            </div>
          </div>
        </header>

        <main className="pagina-conteudo">{children}</main>
      </div>
    </div>
  );
}
