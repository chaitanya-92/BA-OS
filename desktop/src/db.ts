import Database from "@tauri-apps/plugin-sql";
import {packSchema, type StudyPack} from "../../lib/offline/pack";
export type Attempt={pack_id:string;question_id:string;correct:number;at:number};
let connection:Promise<Database>|undefined;
function db(){return connection??=Database.load("sqlite:mba-os.db");}
export async function packs(){const rows=await (await db()).select<{body:string}[]>("SELECT body FROM packs ORDER BY id");return rows.map(r=>packSchema.parse(JSON.parse(r.body)));}
export async function addPack(p:StudyPack){const clean=packSchema.parse(p);await (await db()).execute("INSERT INTO packs(id,body) VALUES ($1,$2)",[clean.id,JSON.stringify(clean)]);}
export async function attempts(){return (await db()).select<Attempt[]>("SELECT pack_id,question_id,correct,at FROM attempts ORDER BY id");}
export async function record(a:Attempt){await (await db()).execute("INSERT INTO attempts(pack_id,question_id,correct,at) VALUES ($1,$2,$3,$4)",[a.pack_id,a.question_id,a.correct,a.at]);}
export async function pref<T>(key:string,fallback:T):Promise<T>{const rows=await (await db()).select<{body:string}[]>("SELECT body FROM preferences WHERE key=$1",[key]);return rows.length?JSON.parse(rows[0].body) as T:fallback;}
export async function setPref(key:string,value:unknown){await (await db()).execute("INSERT INTO preferences(key,body) VALUES ($1,$2) ON CONFLICT(key) DO UPDATE SET body=excluded.body",[key,JSON.stringify(value)]);}
