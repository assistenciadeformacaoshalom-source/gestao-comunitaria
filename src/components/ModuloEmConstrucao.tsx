import Link from "next/link";
import { ArrowLeft, Construction } from "lucide-react";

export function ModuloEmConstrucao({ titulo, descricao }: { titulo: string; descricao: string }) {
  return (
    <div className="dashboard-pagina">
      <div className="cabecalho-modulo"><div><span className="sobretitulo-pagina">GESTÃO COMUNITÁRIA</span><h1 className="titulo-pagina">{titulo}</h1><p className="descricao-pagina">{descricao}</p></div></div>
      <section className="estado-vazio estado-modulo"><span className="estado-vazio-icone"><Construction size={24}/></span><strong>Módulo preparado para implementação</strong><p>A navegação e o controle de perfil já estão estruturados. O cadastro e a consulta de dados serão conectados ao Firebase na próxima etapa.</p><Link href="/" className="link-proxima-etapa"><ArrowLeft size={16}/> Voltar ao dashboard</Link></section>
    </div>
  );
}
