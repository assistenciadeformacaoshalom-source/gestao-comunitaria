
"use client";

import {
  createContext,
  useContext,
  useEffect,
  useState,
  ReactNode
} from "react";

import { onAuthStateChanged } from "firebase/auth";
import { auth } from "@/lib/firebase";

import { Usuario } from "@/types/usuario";
import { buscarUsuario, sair } from "@/services/autenticacao.service";

interface ContextoAutenticacaoTipo {
  usuario: Usuario | null;
  carregando: boolean;
  desconectar: () => Promise<void>;
}

const ContextoAutenticacao =
  createContext<ContextoAutenticacaoTipo | undefined>(undefined);

export function ProvedorAutenticacao({
  children
}: {
  children: ReactNode;
}) {
  const [usuario, setUsuario] = useState<Usuario | null>(null);
  const [carregando, setCarregando] = useState(true);

  useEffect(() => {
    const cancelar = onAuthStateChanged(auth, async (usuarioFirebase) => {
      try {
        if (usuarioFirebase) {
          const dados = await buscarUsuario(usuarioFirebase);

          if (dados?.ativo) {
            setUsuario(dados);
          } else {
            setUsuario(null);
            await sair();
          }
        } else {
          setUsuario(null);
        }
      } catch (erro) {
        console.error("Erro ao carregar usuário:", erro);
        setUsuario(null);
      } finally {
        setCarregando(false);
      }
    });

    return () => cancelar();
  }, []);

  async function desconectar() {
    await sair();
    setUsuario(null);
  }

  return (
    <ContextoAutenticacao.Provider
      value={{ usuario, carregando, desconectar }}
    >
      {children}
    </ContextoAutenticacao.Provider>
  );
}

export function useAutenticacao() {
  const contexto = useContext(ContextoAutenticacao);

  if (!contexto) {
    throw new Error(
      "useAutenticacao deve ser usado dentro do ProvedorAutenticacao"
    );
  }

  return contexto;
}
