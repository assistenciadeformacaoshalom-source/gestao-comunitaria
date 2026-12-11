import {
  addDoc,
  arrayUnion,
  collection,
  doc,
  getDocs,
  orderBy,
  query,
  serverTimestamp,
  updateDoc,
  where,
  type DocumentData,
  type Query,
} from "firebase/firestore";

import { db } from "@/lib/firebase";
import { Usuario } from "@/types/usuario";
import {
  AtualizacaoSolicitacao,
  NovaSolicitacao,
  Solicitacao,
} from "@/types/solicitacao";

export async function criarSolicitacao(
  usuario: Usuario,
  dados: NovaSolicitacao
): Promise<string> {
  if (
    !usuario.ativo ||
    usuario.perfil !== "formador_comunitario" ||
    !usuario.missaoId ||
    !usuario.casaComunitariaId
  ) {
    throw new Error("Somente um Formador Comunitário com vínculo ativo pode enviar solicitações.");
  }

  if (!["coordenadora_residencia_feminina", "coordenador_residencia_masculina", "coordenacao_alimentacao", "formador_assistente", "formador_postulantes", "economo_casa"].includes(dados.tipo)) {
    throw new Error("Tipo de solicitação inválido.");
  }

  const resultado = await addDoc(collection(db, "solicitacoes"), {
    tipo: dados.tipo,
    solicitanteUid: usuario.uid,
    solicitanteNome: usuario.nome,
    missaoId: usuario.missaoId,
    casaComunitariaId: usuario.casaComunitariaId,
    pessoaAtualNome: dados.pessoaAtualNome.trim(),
    pessoaAtualNivelFormativo: dados.pessoaAtualNivelFormativo,
    motivoMudanca: dados.motivoMudanca,
    motivoMudancaOutro: dados.motivoMudanca === "Outro" ? dados.motivoMudancaOutro?.trim() || "" : "",
    pessoaIndicadaNome: dados.pessoaIndicadaNome?.trim() || "",
    pessoaIndicadaNivelFormativo: dados.pessoaIndicadaNivelFormativo || "",
    pessoaIndicadaApostolados: dados.pessoaIndicadaApostolados?.trim() || "",
    pessoaIndicadaHabilidadesPerfil: dados.pessoaIndicadaHabilidadesPerfil?.trim() || "",
    status: "pendente",
    feedback: "",
    historico: [],
    criadoEm: serverTimestamp(),
    atualizadoEm: serverTimestamp(),
  });

  return resultado.id;
}

export async function listarSolicitacoes(
  usuario: Usuario,
  missaoId?: string
): Promise<Solicitacao[]> {
  if (!usuario.ativo) {
    throw new Error("Usuário inativo.");
  }

  const referencia = collection(db, "solicitacoes");
  let consulta: Query<DocumentData>;

  if (usuario.perfil === "formador_comunitario") {
    consulta = query(
      referencia,
      where("solicitanteUid", "==", usuario.uid),
      orderBy("criadoEm", "desc")
    );
  } else if (["assistente_formacao", "administrador"].includes(usuario.perfil) && missaoId) {
    consulta = query(
      referencia,
      where("missaoId", "==", missaoId),
      orderBy("criadoEm", "desc")
    );
  } else if (
    usuario.perfil === "assistente_formacao" ||
    usuario.perfil === "administrador"
  ) {
    consulta = query(referencia, orderBy("criadoEm", "desc"));
  } else {
    throw new Error("Perfil sem permissão para consultar solicitações.");
  }

  const resultado = await getDocs(consulta);
  return resultado.docs.map((item) => ({
    id: item.id,
    ...item.data(),
  })) as Solicitacao[];
}

export async function atualizarSolicitacao(
  usuario: Usuario,
  solicitacaoId: string,
  dados: AtualizacaoSolicitacao
): Promise<void> {
  if (
    !usuario.ativo ||
    !["administrador", "assistente_formacao"].includes(usuario.perfil)
  ) {
    throw new Error("Somente a equipe de formação pode atualizar solicitações.");
  }

  const atualizacao: Record<string, unknown> = {
    status: dados.status,
    feedback: dados.feedback?.trim() || "",
    atualizadoEm: serverTimestamp(),
    historico: arrayUnion({
      status: dados.status,
      observacao: dados.observacaoHistorico?.trim() || "",
      alteradoPorUid: usuario.uid,
      alteradoPorNome: usuario.nome,
      em: new Date(),
    }),
  };

  await updateDoc(doc(db, "solicitacoes", solicitacaoId), atualizacao);
}
