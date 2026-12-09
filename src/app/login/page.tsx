
"use client";

import { useEffect, useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Church, Users, LockKeyhole } from "lucide-react";

import { entrar } from "@/services/autenticacao.service";

export default function PaginaLogin() {
  const router = useRouter();

  const [email, setEmail] = useState("");
  const [senha, setSenha] = useState("");
  const [erro, setErro] = useState("");
  const [carregando, setCarregando] = useState(false);
  const [ano, setAno] = useState("");

  useEffect(() => {
    setAno(new Date().getFullYear().toString());
  }, []);

  async function realizarLogin(e: React.FormEvent) {
    e.preventDefault();

    setErro("");
    setCarregando(true);

    try {
      const usuario = await entrar(email, senha);

      if (usuario.perfil === "administrador") {
        router.push("/admin");
      } else if (usuario.perfil === "assistente_formacao") {
        router.push("/assistente");
      } else {
        router.push("/formador");
      }

    } catch {
      setErro(
        "Não foi possível realizar o acesso. Verifique seu e-mail e senha ou procure o administrador."
      );
    } finally {
      setCarregando(false);
    }
  }

  return (
    <main className="login-pagina">

      {/* PAINEL INSTITUCIONAL */}

      <section className="login-apresentacao">

        <div className="login-marca">
          <div className="login-marca-icone">
            <Church size={27} />
          </div>

          <div>
            <strong>Gestão Comunitária</strong>
            <div className="login-selo">
              MISSÕES E FORMAÇÃO
            </div>
          </div>
        </div>

        <div className="login-conteudo">

          <span className="login-selo">
            ORGANIZAÇÃO · SERVIÇO · COMUNIDADE
          </span>

          <h1 className="titulo-institucional">
            Organizar para servir. 
            <br />
            Servir para transformar.
          </h1>

          <p>
            Uma plataforma integrada para acompanhar
            as missões, fortalecer as casas comunitárias
            e organizar os processos de formação.
          </p>

          <div className="flex items-center gap-3 mt-8 text-sm text-emerald-100">
            <Users size={20} />
            <span>Conectando pessoas e comunidades</span>
          </div>

        </div>

        <div className="login-selo">
          PLATAFORMA DE GESTÃO INSTITUCIONAL
        </div>

      </section>

      {/* FORMULÁRIO DE ACESSO */}

      <section className="login-formulario-area">

        <div className="login-formulario">

          <div className="mb-9">
            <div className="login-marca-icone mb-7">
              <LockKeyhole size={24} />
            </div>

            <h2 className="titulo-institucional">
              Bem-vindo(a)!
            </h2>

            <p className="login-subtitulo">
              Entre com suas credenciais para acessar
              a plataforma.
            </p>
          </div>

          <form onSubmit={realizarLogin}>

            <div className="campo-grupo">
              <label htmlFor="email">
                E-mail
              </label>

              <input
                id="email"
                type="email"
                required
                autoComplete="username"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="seu@email.com"
              />
            </div>

            <div className="campo-grupo">
              <label htmlFor="senha">
                Senha
              </label>

              <input
                id="senha"
                type="password"
                required
                autoComplete="current-password"
                value={senha}
                onChange={(e) => setSenha(e.target.value)}
                placeholder="Digite sua senha"
              />
            </div>

            {erro && (
              <div className="login-erro" role="alert">
                {erro}
              </div>
            )}

            <button
              type="submit"
              disabled={carregando}
              className="login-botao"
            >
              {carregando
                ? "Verificando acesso..."
                : "Entrar na plataforma"}
            </button>

          </form>

          <Link
            href="/recuperar-senha"
            className="login-link"
          >
            Esqueci minha senha
          </Link>

          <div className="login-rodape">
            Gestão Comunitária © {ano}
            <br />
            Acesso exclusivo a usuários autorizados.
          </div>

        </div>

      </section>

    </main>
  );
}
