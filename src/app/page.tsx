"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAutenticacao } from "@/contexts/ContextoAutenticacao";

const destinoPorPerfil = {
  administrador: "/admin",
  assistente_formacao: "/assistente",
  formador_comunitario: "/formador",
} as const;

export default function Home() {
  const { usuario, carregando } = useAutenticacao();
  const router = useRouter();

  useEffect(() => {
    if (carregando) return;
    router.replace(usuario ? destinoPorPerfil[usuario.perfil] : "/login");
  }, [usuario, carregando, router]);

  return (
    <main className="estado-carregamento">
      <span className="indicador-carregamento" />
      <p>Direcionando para seu ambiente...</p>
    </main>
  );
}
