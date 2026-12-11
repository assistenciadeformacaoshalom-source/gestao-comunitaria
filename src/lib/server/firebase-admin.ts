import "server-only";
import { cert, getApps, initializeApp } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";

function obterAppAdmin() {
  if (getApps().length) return getApps()[0];
  const json = process.env.FIREBASE_SERVICE_ACCOUNT_KEY;
  if (!json) throw new Error("Configure FIREBASE_SERVICE_ACCOUNT_KEY no ambiente do servidor.");
  const credencial = JSON.parse(json) as { project_id: string; client_email: string; private_key: string };
  return initializeApp({ credential: cert({ projectId: credencial.project_id, clientEmail: credencial.client_email, privateKey: credencial.private_key.replace(/\\n/g, "\n") }) });
}
const app = obterAppAdmin();
export const adminAuth = getAuth(app);
export const adminDb = getFirestore(app);
