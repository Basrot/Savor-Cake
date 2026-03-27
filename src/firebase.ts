import { initializeApp } from "firebase/app";
import { getAuth } from "firebase/auth";
import { getFirestore, doc, getDocFromServer } from "firebase/firestore";
import { getStorage } from "firebase/storage";

// Import the Firebase configuration
import firebaseConfig from '../firebase-applet-config.json';

// Initialize Firebase SDK
const app = initializeApp(firebaseConfig);
export const xacThuc = getAuth(app);
export const duLieu = getFirestore(app, firebaseConfig.firestoreDatabaseId);
export const khoLuuTru = getStorage(app);

// Test connection to Firestore
async function testConnection() {
  try {
    await getDocFromServer(doc(duLieu, 'test', 'connection'));
    console.log("Kết nối Firestore thành công!");
  } catch (error: any) {
    if (error.message?.includes('the client is offline') || error.code === 'unavailable') {
      console.error("LỖI KẾT NỐI: Firestore đang ở trạng thái Offline. Nguyên nhân có thể do:");
      console.error("1. Bạn chưa nhấn nút 'Create database' trong Firebase Console.");
      console.error("2. Cấu hình Project ID hoặc API Key trong firebase-applet-config.json bị sai.");
    }
  }
}
testConnection();

// Error handling for Firestore operations
export enum OperationType {
  CREATE = 'create',
  UPDATE = 'update',
  DELETE = 'delete',
  LIST = 'list',
  GET = 'get',
  WRITE = 'write',
}

export interface FirestoreErrorInfo {
  error: string;
  operationType: OperationType;
  path: string | null;
  authInfo: {
    userId: string | undefined;
    email: string | null | undefined;
    emailVerified: boolean | undefined;
    isAnonymous: boolean | undefined;
    tenantId: string | null | undefined;
    providerInfo: {
      providerId: string;
      displayName: string | null;
      email: string | null;
      photoUrl: string | null;
    }[];
  }
}

export function handleFirestoreError(error: unknown, operationType: OperationType, path: string | null) {
  const errInfo: FirestoreErrorInfo = {
    error: error instanceof Error ? error.message : String(error),
    authInfo: {
      userId: xacThuc.currentUser?.uid,
      email: xacThuc.currentUser?.email,
      emailVerified: xacThuc.currentUser?.emailVerified,
      isAnonymous: xacThuc.currentUser?.isAnonymous,
      tenantId: xacThuc.currentUser?.tenantId,
      providerInfo: xacThuc.currentUser?.providerData.map(provider => ({
        providerId: provider.providerId,
        displayName: provider.displayName,
        email: provider.email,
        photoUrl: provider.photoURL
      })) || []
    },
    operationType,
    path
  }
  console.error('Firestore Error: ', JSON.stringify(errInfo));
  throw new Error(JSON.stringify(errInfo));
}
