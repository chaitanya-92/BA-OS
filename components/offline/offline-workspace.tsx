"use client";
import { useEffect, useState } from "react";
import { packSchema, starterPack, type StudyPack } from "@/lib/offline/pack";
import { getPacks, getAttempts, savePack, saveAttempt, type Attempt } from "@/lib/offline/storage";
export function OfflineWorkspace(){
 const [packs,setPacks]=useState<StudyPack[]>([]);
 const [attempts,setAttempts]=useState<Attempt[]>([]);
 const [active,setActive]=useState("");
 const [query,setQuery]=useState("");
 const [answers,setAnswers]=useState<Record<string,number>>({});
 const [error,setError]=useState("");
 const [ready,setReady]=useState(false);
 const [busy,setBusy]=useState(false);
 useEffect(()=>{let live=true;Promise.all([getPacks(),getAttempts()]).then(async ([p,a])=>{
 if(!p.length){await savePack(starterPack);p=[starterPack];}
 if(live){setPacks(p);setAttempts(a);setActive(p[0]?.id??"");setReady(true);}
 }).catch(e=>{if(live)setError(String(e));});return()=>{live=false;};},[]);
 const pack=packs.find(p=>p.id===active);
 const matches=(s:string)=>s.toLowerCase().includes(query.toLowerCase());
 async function importFile(file:File){
 setBusy(true);setError("");
 try{if(file.size>50*1024*1024)throw new Error("Pack exceeds 50 MB.");const p=packSchema.parse(JSON.parse(await file.text()));if(packs.some(x=>x.id===p.id))throw new Error("Pack ID already exists. Use a new ID for a revised pack.");await savePack(p);setPacks(await getPacks());setActive(p.id);setAnswers({});}catch(e){setError(String(e));}finally{setBusy(false);}
 }
 async function answer(id:string,index:number,correctIndex:number){
 if(!pack||busy||answers[id]!==undefined)return;
 setBusy(true);setError("");const a={packId:pack.id,questionId:id,correct:index===correctIndex,at:Date.now()};
 try{await saveAttempt(a);setAnswers(old=>({...old,[id]:index}));setAttempts(old=>[...old,a]);}catch(e){setError(String(e));}finally{setBusy(false);}
 }
 return <main className="page-shell py-10 space-y-6">
 <div><p className="text-sm opacity-70">Local study workspace</p><h1 className="text-3xl font-bold">Offline Study</h1><p>Imported content and practice history are stored on this device. The web app shell must still be available.</p></div>
 {error&&<p role="alert" className="text-red-700">{error}</p>}
 <div className="flex flex-wrap items-center gap-3"><label className="btn btn-outline">Import JSON study pack<input type="file" accept=".json,application/json" className="sr-only" disabled={!ready||busy} onChange={e=>{const f=e.target.files?.[0];e.target.value="";if(f)void importFile(f);}}/></label>
 <select aria-label="Study pack" className="select" value={active} disabled={busy} onChange={e=>{setActive(e.target.value);setAnswers({});}}>{packs.map(p=><option key={p.id} value={p.id}>{p.title}</option>)}</select>
 <input className="input" placeholder="Search chapters or questions" value={query} onChange={e=>setQuery(e.target.value)}/>
 <button className="btn btn-ghost" disabled={busy} onClick={()=>setAnswers({})}>Reset practice view</button></div>
 <p>{attempts.length} attempts · {attempts.filter(a=>a.correct).length} correct</p>
 {!ready&&!error&&<p>Opening local storage…</p>}
 {pack&&<div className="grid gap-6 lg:grid-cols-2"><section className="space-y-3"><h2 className="text-xl font-semibold">Lessons</h2>{pack.lessons.filter(l=>matches(l.chapter+" "+l.title+" "+l.content)).map(l=><article key={l.id} className="rounded-xl border border-[var(--line)] p-5"><p className="text-xs opacity-70">{l.exam} · {l.subject} · {l.chapter}</p><h3 className="font-semibold">{l.title}</h3><p className="whitespace-pre-wrap">{l.content}</p><p className="text-xs opacity-70">{l.sourceReference}</p></article>)}</section>
 <section className="space-y-3"><h2 className="text-xl font-semibold">Practice & PYQs</h2>{pack.questions.filter(q=>matches(q.chapter+" "+q.prompt+" "+q.sourceKind)).map(q=><article key={q.id} className="rounded-xl border border-[var(--line)] p-5 space-y-2"><p className="text-xs opacity-70">{q.chapter} · {q.sourceKind} · {q.year??"Practice"} · {q.verification}</p>{q.passage&&<p className="whitespace-pre-wrap">{q.passage}</p>}<h3 className="font-semibold">{q.prompt}</h3>{q.options.map((o,i)=><button key={i} className="btn btn-outline w-full justify-start h-auto min-h-10 whitespace-normal text-left" disabled={busy||answers[q.id]!==undefined} onClick={()=>void answer(q.id,i,q.correctIndex)}>{String.fromCharCode(65+i)}. {o}</button>)}{answers[q.id]!==undefined&&<div role="status"><strong>{answers[q.id]===q.correctIndex?"Correct":"Incorrect"} · Answer: {q.options[q.correctIndex]}</strong><p>{q.explanation}</p></div>}<p className="text-xs opacity-70">{q.sourceReference}</p></article>)}</section></div>}
 </main>;
}
