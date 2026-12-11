import { NextRequest, NextResponse } from "next/server";
import { FieldValue } from "firebase-admin/firestore";
import { adminAuth, adminDb } from "@/lib/server/firebase-admin";

async function gestor(request: NextRequest) {
  const cabecalho = request.headers.get("authorization") || "";
  const token = cabecalho.startsWith("Bearer ") ? cabecalho.slice(7) : "";
  if (!token) throw new Error("Não autenticado.");
  const decodificado = await adminAuth.verifyIdToken(token);
  const perfil = await adminDb.collection("usuarios").doc(decodificado.uid).get();
  const dados = perfil.data();
  if (!dados || dados.ativo !== true || !["administrador", "assistente_formacao"].includes(dados.perfil)) throw new Error("Sem permissão para gerenciar Formadores.");
  return { uid: decodificado.uid, nome: String(dados.nome || "Equipe de Formação") };
}
async function validarVinculos(missaoId: string, casaComunitariaId: string) {
  if (!missaoId || !casaComunitariaId) throw new Error("Selecione a missão e a casa comunitária.");
  const [missao, casa] = await Promise.all([adminDb.collection("missoes").doc(missaoId).get(), adminDb.collection("casasComunitarias").doc(casaComunitariaId).get()]);
  if (!missao.exists || missao.data()?.ativa !== true) throw new Error("A missão selecionada não existe ou está inativa.");
  if (!casa.exists || casa.data()?.ativa !== true || casa.data()?.missaoId !== missaoId) throw new Error("A casa selecionada não pertence à missão ou está inativa.");
}
function erroResposta(error: unknown) { const msg = error instanceof Error ? error.message : "Erro interno."; const status = /autenticado|permissão|permissao/i.test(msg) ? 403 : 400; return NextResponse.json({ erro: msg }, { status }); }

export async function POST(request: NextRequest) {
 try {
  const autor = await gestor(request); const body = await request.json();
  const nome = String(body.nome || "").trim(); const email = String(body.email || "").trim().toLowerCase(); const senha = String(body.senha || ""); const missaoId = String(body.missaoId || ""); const casaComunitariaId = String(body.casaComunitariaId || "");
  if (!nome || !email || senha.length < 8) throw new Error("Informe nome, e-mail e uma senha inicial com pelo menos 8 caracteres.");
  await validarVinculos(missaoId, casaComunitariaId);
  const conta = await adminAuth.createUser({ email, password: senha, displayName: nome, disabled: false });
  try { await adminDb.collection("usuarios").doc(conta.uid).create({ uid: conta.uid, nome, email, perfil: "formador_comunitario", missaoId, casaComunitariaId, ativo: true, criadoPorUid: autor.uid, criadoPorNome: autor.nome, dataCadastro: FieldValue.serverTimestamp() }); }
  catch (e) { await adminAuth.deleteUser(conta.uid); throw e; }
  return NextResponse.json({ uid: conta.uid, mensagem: "Formador cadastrado com sucesso." }, { status: 201 });
 } catch (e) { return erroResposta(e); }
}

export async function PATCH(request: NextRequest) {
 try {
  const autor = await gestor(request); const body = await request.json(); const uid = String(body.uid || "");
  if (!uid) throw new Error("Identificador do Formador não informado.");
  const ref = adminDb.collection("usuarios").doc(uid); const snap = await ref.get(); const atual = snap.data();
  if (!snap.exists || atual?.perfil !== "formador_comunitario") throw new Error("Formador não encontrado.");
  const atualizacao: Record<string, unknown> = { atualizadoEm: FieldValue.serverTimestamp(), atualizadoPorUid: autor.uid };
  if (body.nome !== undefined) { const nome = String(body.nome).trim(); if (!nome) throw new Error("Informe o nome."); atualizacao.nome = nome; }
  if (body.email !== undefined) { const email = String(body.email).trim().toLowerCase(); if (!email) throw new Error("Informe o e-mail."); atualizacao.email = email; }
  const missaoId = body.missaoId !== undefined ? String(body.missaoId) : String(atual.missaoId || "");
  const casaId = body.casaComunitariaId !== undefined ? String(body.casaComunitariaId) : String(atual.casaComunitariaId || "");
  if (body.missaoId !== undefined || body.casaComunitariaId !== undefined) await validarVinculos(missaoId, casaId);
  if (body.missaoId !== undefined) atualizacao.missaoId = missaoId;
  if (body.casaComunitariaId !== undefined) atualizacao.casaComunitariaId = casaId;
  if (body.ativo !== undefined) { atualizacao.ativo = Boolean(body.ativo); await adminAuth.updateUser(uid, { disabled: !Boolean(body.ativo) }); }
  const authUpdate: { displayName?: string; email?: string } = {};
  if (body.nome !== undefined) authUpdate.displayName = String(body.nome).trim();
  if (body.email !== undefined) authUpdate.email = String(body.email).trim().toLowerCase();
  if (Object.keys(authUpdate).length) await adminAuth.updateUser(uid, authUpdate);
  await ref.update(atualizacao);
  return NextResponse.json({ mensagem: "Formador atualizado com sucesso." });
 } catch (e) { return erroResposta(e); }
}
