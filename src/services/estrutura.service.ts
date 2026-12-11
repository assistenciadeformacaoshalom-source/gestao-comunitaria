import {
  addDoc,
  collection,
  doc,
  getDoc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
} from "firebase/firestore";

import { db } from "@/lib/firebase";
import type { Regional, NovaRegional, AtualizacaoRegional } from "@/types/regional";
import { Usuario } from "@/types/usuario";
import {
  AtualizacaoMissao,
  Missao,
  NovaMissao,
} from "@/types/missao";
import {
  AtualizacaoCasaComunitaria,
  CasaComunitaria,
  NovaCasaComunitaria,
} from "@/types/casa-comunitaria";

function exigirGestor(usuario: Usuario) {
  if (
    !usuario.ativo ||
    !["administrador", "assistente_formacao"].includes(usuario.perfil)
  ) {
    throw new Error("Você não tem permissão para realizar esta operação.");
  }
}

function exigirFormadorVinculado(usuario: Usuario) {
  if (
    !usuario.ativo ||
    usuario.perfil !== "formador_comunitario" ||
    !usuario.missaoId ||
    !usuario.casaComunitariaId
  ) {
    throw new Error("O usuário não possui vínculo válido com uma missão e uma casa comunitária.");
  }
}


export async function listarRegionais(usuario: Usuario): Promise<Regional[]> {
  exigirGestor(usuario);
  const resultado = await getDocs(query(collection(db, "regionais"), orderBy("nome", "asc")));
  return resultado.docs.map((item) => ({ id: item.id, ...item.data() })) as Regional[];
}

export async function criarRegional(usuario: Usuario, dados: NovaRegional): Promise<string> {
  exigirGestor(usuario);
  const nome = dados.nome.trim();
  if (!nome) throw new Error("Informe o nome da Regional.");
  const resultado = await addDoc(collection(db, "regionais"), {
    nome, descricao: dados.descricao?.trim() || "", ativa: dados.ativa,
    criadoPorUid: usuario.uid, criadoEm: serverTimestamp(), atualizadoEm: serverTimestamp(),
  });
  return resultado.id;
}

export async function atualizarRegional(usuario: Usuario, regionalId: string, dados: AtualizacaoRegional): Promise<void> {
  exigirGestor(usuario);
  const atualizacao: Record<string, unknown> = { atualizadoEm: serverTimestamp() };
  if (dados.nome !== undefined) atualizacao.nome = dados.nome.trim();
  if (dados.descricao !== undefined) atualizacao.descricao = dados.descricao.trim();
  if (dados.ativa !== undefined) atualizacao.ativa = dados.ativa;
  await updateDoc(doc(db, "regionais", regionalId), atualizacao);
}

export async function listarMissoes(usuario: Usuario): Promise<Missao[]> {
  exigirGestor(usuario);

  const consulta = query(
    collection(db, "missoes"),
    orderBy("nome", "asc")
  );
  const resultado = await getDocs(consulta);

  return resultado.docs.map((item) => ({
    id: item.id,
    ...item.data(),
  })) as Missao[];
}

export async function buscarMissaoDoFormador(
  usuario: Usuario
): Promise<Missao | null> {
  exigirFormadorVinculado(usuario);

  const resultado = await getDoc(doc(db, "missoes", usuario.missaoId!));
  if (!resultado.exists()) return null;

  return { id: resultado.id, ...resultado.data() } as Missao;
}

export async function criarMissao(
  usuario: Usuario,
  dados: NovaMissao
): Promise<string> {
  exigirGestor(usuario);

  const nome = dados.nome.trim();
  if (!nome || !dados.regionalId) throw new Error("Informe o nome da missão e selecione uma Regional.");

  const resultado = await addDoc(collection(db, "missoes"), {
    nome,
    regionalId: dados.regionalId,
    descricao: dados.descricao?.trim() || "",
    ativa: dados.ativa,
    criadoPorUid: usuario.uid,
    criadoEm: serverTimestamp(),
    atualizadoEm: serverTimestamp(),
  });

  return resultado.id;
}

export async function atualizarMissao(
  usuario: Usuario,
  missaoId: string,
  dados: AtualizacaoMissao
): Promise<void> {
  exigirGestor(usuario);

  const atualizacao: Record<string, unknown> = {
    atualizadoEm: serverTimestamp(),
  };
  if (dados.nome !== undefined) atualizacao.nome = dados.nome.trim();
  if (dados.regionalId !== undefined) atualizacao.regionalId = dados.regionalId;
  if (dados.descricao !== undefined) atualizacao.descricao = dados.descricao.trim();
  if (dados.ativa !== undefined) atualizacao.ativa = dados.ativa;

  await updateDoc(doc(db, "missoes", missaoId), atualizacao);
}

export async function listarCasasDaMissao(
  usuario: Usuario,
  missaoId?: string
): Promise<CasaComunitaria[]> {
  exigirGestor(usuario);

  const referencia = collection(db, "casasComunitarias");
  const consulta = missaoId
    ? query(referencia, where("missaoId", "==", missaoId), orderBy("nome", "asc"))
    : query(referencia, orderBy("nome", "asc"));

  const resultado = await getDocs(consulta);
  return resultado.docs.map((item) => ({
    id: item.id,
    ...item.data(),
  })) as CasaComunitaria[];
}

export async function buscarCasaDoFormador(
  usuario: Usuario
): Promise<CasaComunitaria | null> {
  exigirFormadorVinculado(usuario);

  const resultado = await getDoc(
    doc(db, "casasComunitarias", usuario.casaComunitariaId!)
  );
  if (!resultado.exists()) return null;

  return { id: resultado.id, ...resultado.data() } as CasaComunitaria;
}

export async function criarCasaComunitaria(
  usuario: Usuario,
  dados: NovaCasaComunitaria
): Promise<string> {
  exigirGestor(usuario);

  const nome = dados.nome.trim();
  if (!nome || !dados.missaoId) {
    throw new Error("Informe o nome da casa e a missão à qual ela pertence.");
  }

  const resultado = await addDoc(collection(db, "casasComunitarias"), {
    nome,
    missaoId: dados.missaoId,
    descricao: dados.descricao?.trim() || "",
    ativa: dados.ativa,
    criadoPorUid: usuario.uid,
    criadoEm: serverTimestamp(),
    atualizadoEm: serverTimestamp(),
  });

  return resultado.id;
}

export async function atualizarCasaComunitaria(
  usuario: Usuario,
  casaId: string,
  dados: AtualizacaoCasaComunitaria
): Promise<void> {
  exigirGestor(usuario);

  const atualizacao: Record<string, unknown> = {
    atualizadoEm: serverTimestamp(),
  };
  if (dados.nome !== undefined) atualizacao.nome = dados.nome.trim();
  if (dados.missaoId !== undefined) atualizacao.missaoId = dados.missaoId;
  if (dados.descricao !== undefined) atualizacao.descricao = dados.descricao.trim();
  if (dados.ativa !== undefined) atualizacao.ativa = dados.ativa;

  await updateDoc(doc(db, "casasComunitarias", casaId), atualizacao);
}
