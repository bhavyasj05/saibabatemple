// Run only by a project owner after creating a Firebase Auth user and configuring ADC.
import { initializeApp,applicationDefault,cert } from "firebase-admin/app";
import { getAuth } from "firebase-admin/auth";
import { getFirestore,FieldValue } from "firebase-admin/firestore";
const projectId=process.env.FIREBASE_PROJECT_ID;
const email=process.argv[2];
if(!projectId||!email||process.argv[3]!=="--confirm"){console.error("Usage: node --env-file=.env.local scripts/bootstrap-admin.mjs <existing-auth-email> --confirm");process.exit(1);}
const clientEmail=process.env.FIREBASE_CLIENT_EMAIL,privateKey=process.env.FIREBASE_PRIVATE_KEY;
if(Boolean(clientEmail)!==Boolean(privateKey))throw new Error("Incomplete credential");
const app=initializeApp({projectId,credential:clientEmail&&privateKey?cert({projectId,clientEmail,privateKey:privateKey.replace(/\\n/g,"\n")}):applicationDefault()});
const user=await getAuth(app).getUserByEmail(email);
await getFirestore(app).collection("administrators").doc(user.uid).set({role:"super_admin",active:true,createdAt:FieldValue.serverTimestamp()},{merge:true});
console.log("Super admin access configured for UID",user.uid);
