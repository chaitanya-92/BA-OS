import { packSchema, type StudyPack } from "./pack";
export type Attempt = {packId:string; questionId:string; correct:boolean; at:number};
const DB = "mba-os-offline-v1";
function openDb():Promise<IDBDatabase>{
  return new Promise((resolve,reject)=>{
    const req=indexedDB.open(DB,1);
    req.onupgradeneeded=()=>{req.result.createObjectStore("packs",{keyPath:"id"});req.result.createObjectStore("attempts",{autoIncrement:true});};
    req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);
  });
}
async function write(store:string,value:unknown){
  const db=await openDb();
  try {await new Promise<void>((resolve,reject)=>{const tx=db.transaction(store,"readwrite");tx.objectStore(store).put(value);tx.oncomplete=()=>resolve();tx.onerror=()=>reject(tx.error);tx.onabort=()=>reject(tx.error);});} finally {db.close();}
}
async function read<T>(store:string):Promise<T[]>{
  const db=await openDb();
  try {return await new Promise<T[]>((resolve,reject)=>{const req=db.transaction(store,"readonly").objectStore(store).getAll();req.onsuccess=()=>resolve(req.result as T[]);req.onerror=()=>reject(req.error);});} finally {db.close();}
}
export const getPacks=()=>read<StudyPack>("packs");
export const getAttempts=()=>read<Attempt>("attempts");
export const savePack=(pack:unknown)=>write("packs",packSchema.parse(pack));
export const saveAttempt=(attempt:Attempt)=>write("attempts",attempt);
