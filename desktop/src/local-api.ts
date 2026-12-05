import type { StudyPack } from "../../lib/offline/pack";
export function localRequest(packs: StudyPack[]): typeof fetch {
 const entries=packs.flatMap(p=>[...p.lessons,...p.questions]);
 const unique=<T,>(rows:T[],key:(row:T)=>string)=>Array.from(new Map(rows.map(row=>[key(row),row])).values());
 const topic=(subject:string,chapter:string)=>JSON.stringify([subject,chapter]);
 const section=(exam:string,subject:string)=>JSON.stringify([exam,subject]);
 const catalogue={exams:unique(entries.map(e=>({id:e.exam,name:e.exam,slug:e.exam})),x=>x.id),subjects:unique(entries.map(e=>({id:e.subject,name:e.subject,slug:e.subject})),x=>x.id),topics:unique(entries.map(e=>({id:topic(e.subject,e.chapter),subjectId:e.subject,name:e.chapter,slug:e.chapter})),x=>x.id),sections:unique(entries.map(e=>({id:section(e.exam,e.subject),examId:e.exam,name:e.subject})),x=>x.id)};
 const resources=packs.flatMap(p=>p.lessons.map(l=>({id:JSON.stringify([p.id,l.id]),subjectId:l.subject,topicId:topic(l.subject,l.chapter),title:l.title,slug:l.id,kind:"note",content:l.content,externalUrl:null,sourceReference:l.sourceReference})));
 const questions=packs.flatMap(p=>p.questions.filter(q=>q.sourceKind==="official_exam"||q.sourceKind==="memory_based").map(q=>({id:JSON.stringify([p.id,q.id]),examId:q.exam,examSectionId:section(q.exam,q.subject),subjectId:q.subject,topicId:topic(q.subject,q.chapter),examYear:q.year??null,examSlot:q.shift??null,questionType:"mcq_single",difficulty:"unrated",prompt:[q.passage,q.prompt].filter(Boolean).join("\n\n"),verificationStatus:q.verification,createdAt:"",options:q.options.map((o,i)=>({id:String(i),optionKey:String.fromCharCode(65+i),content:o,isCorrect:i===q.correctIndex})),solutions:[{methodName:q.sourceKind==="memory_based"?"Memory-based question":"Official exam question",content:q.explanation+"\nSource: "+q.sourceReference,answerText:q.options[q.correctIndex],answerVerification:q.verification}]})));
 return async (input,init)=>{
  if(init?.signal?.aborted)throw new DOMException("Aborted","AbortError");
  const u=new URL(typeof input==="string"?input:input instanceof URL?input.href:input.url,"http://local.invalid");
  const json=(value:unknown,status=200)=>new Response(JSON.stringify(value),{status,headers:{"Content-Type":"application/json"}});
  if(u.pathname==="/api/catalog")return json(catalogue);
  if(u.pathname==="/api/resources")return json({items:resources,counts:{total:resources.length}});
  if(u.pathname==="/api/questions"){
   const f=u.searchParams;const rows=questions.filter(q=>(!f.get("q")||q.prompt.toLowerCase().includes(f.get("q")!.toLowerCase()))&&(!f.get("year")||String(q.examYear)===f.get("year"))&&(!f.get("difficulty")||q.difficulty===f.get("difficulty"))&&(!f.get("examId")||q.examId===f.get("examId"))&&(!f.get("sectionId")||q.examSectionId===f.get("sectionId"))&&(!f.get("subjectId")||q.subjectId===f.get("subjectId"))&&(!f.get("topicId")||q.topicId===f.get("topicId")));
   const offset=Number(f.get("offset")??0),limit=Number(f.get("limit")??20);
   return json({items:rows.slice(offset,offset+limit),pagination:{total:rows.length,hasMore:offset+limit<rows.length}});
  }
  if(u.pathname.startsWith("/api/questions/")){const id=decodeURIComponent(u.pathname.slice("/api/questions/".length));const q=questions.find(q=>q.id===id);return json(q??{error:"Not found"},q?200:404);}
  return json({error:"Unavailable offline"},404);
 };
}
