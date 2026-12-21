import "server-only";
import { getApps, initializeApp, applicationDefault, cert } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore } from "firebase-admin/firestore";
import { getStorage } from "firebase-admin/storage";

export function firebaseProjectId() {
  return process.env.FIREBASE_PROJECT_ID || process.env.GOOGLE_CLOUD_PROJECT || "";
}
export function firebaseConfigured() { return Boolean(firebaseProjectId()); }
export function adminApp() {
  const projectId = firebaseProjectId();
  if (!projectId) throw new Error("Firebase configuration missing");
  const existing = getApps().find(app=>app.name==="temple-server");
  if (existing) return existing;
  const clientEmail=process.env.FIREBASE_CLIENT_EMAIL;
  const privateKey=process.env.FIREBASE_PRIVATE_KEY;
  if(Boolean(clientEmail)!==Boolean(privateKey)) throw new Error("Incomplete service account configuration");
  return initializeApp({
    projectId,
    credential: clientEmail && privateKey ? cert({projectId,clientEmail,privateKey:privateKey.replace(/\\n/g,"\n")}) : applicationDefault(),
    ...(process.env.FIREBASE_STORAGE_BUCKET?{storageBucket:process.env.FIREBASE_STORAGE_BUCKET}:{})
  },"temple-server");
}
export function db() { return getFirestore(adminApp()); }
export function auth() { return getAuth(adminApp()); }
export function mediaBucket() {
  if(!process.env.FIREBASE_STORAGE_BUCKET) throw new Error("Storage bucket not configured");
  return getStorage(adminApp()).bucket(process.env.FIREBASE_STORAGE_BUCKET);
}
export function webConfig(){
  const apiKey=process.env.FIREBASE_WEB_API_KEY;
  const authDomain=process.env.FIREBASE_WEB_AUTH_DOMAIN;
  const projectId=firebaseProjectId();
  if(!apiKey||!authDomain||!projectId)return null;
  return {apiKey,authDomain,projectId,appId:process.env.FIREBASE_WEB_APP_ID||undefined};
}
