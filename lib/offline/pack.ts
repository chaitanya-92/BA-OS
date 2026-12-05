import { z } from "zod";

const text = z.string().trim().min(1);
const question = z.object({
  id: text, exam: text, subject: text, chapter: text, prompt: text,
  passage: z.string().optional(), options: z.array(text).min(2).max(8),
  correctIndex: z.number().int().nonnegative(), explanation: text,
  sourceKind: z.enum(["original_practice", "official_exam", "memory_based", "licensed"]),
  sourceReference: text, year: z.number().int().optional(), shift: z.string().optional(),
  verification: z.enum(["unreviewed", "verified", "source_key_only"])
}).superRefine((q, ctx) => {
  if (q.correctIndex >= q.options.length) ctx.addIssue({code:"custom",message:"Answer index out of range"});
  if (new Set(q.options).size !== q.options.length) ctx.addIssue({code:"custom",message:"Duplicate options"});
  if (["official_exam","memory_based"].includes(q.sourceKind) && !q.year) ctx.addIssue({code:"custom",message:"PYQ year required"});
});
const lesson = z.object({id:text, exam:text, subject:text, chapter:text, title:text, content:text, sourceReference:text});
export const packSchema = z.object({version:z.literal(1), id:text, title:text, lessons:z.array(lesson), questions:z.array(question)}).superRefine((p,ctx)=>{
  for(const entries of [p.lessons,p.questions]) if(new Set(entries.map(x=>x.id)).size!==entries.length) ctx.addIssue({code:"custom",message:"Duplicate content IDs"});
});
export type StudyPack = z.infer<typeof packSchema>;
export type StudyQuestion = StudyPack["questions"][number];
export const starterPack: StudyPack = {
  version:1,id:"cet-varc-starter",title:"MAH MBA CET · VARC starter",
  lessons:[{id:"sva-1",exam:"MAH MBA CET",subject:"VARC",chapter:"Grammar",title:"Subject–verb agreement",content:"A singular subject normally takes a singular verb. In the simple present, a third-person singular subject takes a verb ending in -s or -es. Intervening phrases do not change the subject: The list of items is ready.",sourceReference:"Original instructional content"}],
  questions:[{id:"sva-q1",exam:"MAH MBA CET",subject:"VARC",chapter:"Grammar",prompt:"The list of items ___ on the desk.",options:["are","is","were","have"],correctIndex:1,explanation:"The subject is the singular noun list, not items; use is.",sourceKind:"original_practice",sourceReference:"Original starter example",verification:"unreviewed"}]
};
