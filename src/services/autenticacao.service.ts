
import {
  signInWithEmailAndPassword,
  signOut,
  sendPasswordResetEmail,
  User
} from "firebase/auth";

import {
  doc,
  getDoc
} from "firebase/firestore";

import { auth, db } from "@/lib/firebase";
import { Usuario } from "@/types/usuario";

export async function entrar(
  email: string,
  senha: string
) {
  const credencial = await signInWithEmailAndPassword(
    auth,
    email,
    senha
  );

  const documento = await getDoc(
    doc(db, "usuarios", credencial.user.uid)
  );

  if (!documento.exists()) {
    await signOut(auth);
    throw new Error("Perfil de usuário não encontrado.");
  }

  const usuario = documento.data() as Usuario;

  if (!usuario.ativo) {
    await signOut(auth);
    throw new Error("Usuário inativo. Procure o administrador.");
  }

  return usuario;
}

export async function sair() {
  await signOut(auth);
}

export async function recuperarSenha(email: string) {
  await sendPasswordResetEmail(auth, email);
}

export async function buscarUsuario(
  usuarioFirebase: User
): Promise<Usuario | null> {
  const documento = await getDoc(
    doc(db, "usuarios", usuarioFirebase.uid)
  );

  if (!documento.exists()) return null;

  return {
    ...documento.data(),
    uid: usuarioFirebase.uid
  } as Usuario;
}
