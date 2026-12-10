export const TYPES=['nombre','articulo','plural','verbo','frase'];
export const INTERVALS=[0,864e5,3*864e5,7*864e5,14*864e5];
export const normalize=(s,caseSensitive=false)=>String(s??'').normalize('NFC').trim().replace(/\s+/g,' ')[caseSensitive?'toString':'toLocaleLowerCase']('de-DE');
export function matches(input,answers,caseSensitive=false){
  const clean=s=>normalize(s,caseSensitive).replace(/[.!?…]+$/u,'').replace(/[’‘]/g,"'");
  return answers.some(a=>clean(a)===clean(input));
}
export function shuffle(items){return [...items].map(x=>[Math.random(),x]).sort((a,b)=>a[0]-b[0]).map(x=>x[1]);}
export function dayKey(date=new Date()){return `${date.getFullYear()}-${String(date.getMonth()+1).padStart(2,'0')}-${String(date.getDate()).padStart(2,'0')}`;}
export function initialState(){return {version:1,cards:{},errors:{},exams:{},stats:{der:{correct:0,total:0},das:{correct:0,total:0},die:{correct:0,total:0}},days:{},settings:{voice:true,effects:true,speed:.8},streak:0,lastDay:null};}
export function updateLeitner(previous,correct,now=Date.now(),known=false){const box=correct||known?Math.min(5,(previous?.box||1)+1):1;return {box,due:now+(correct||known?INTERVALS[box-1]:120000),correct:(previous?.correct||0)+(correct?1:0),total:(previous?.total||0)+(known?0:1)};}
export function unlocked(stageIndex,stages,state){return stageIndex===0||Boolean(state.exams[stages[stageIndex-1].id]?.passed);}
export function currentStreak(state,date=new Date()){const yesterday=new Date(date);yesterday.setDate(yesterday.getDate()-1);return [dayKey(date),dayKey(yesterday)].includes(state.lastDay)?state.streak:0;}
export function reviewOrder(pool,cards,now=Date.now()){const seen=pool.filter(u=>cards[u.key]),fresh=pool.filter(u=>!cards[u.key]);const due=shuffle(seen.filter(u=>cards[u.key].due<=now)).sort((a,b)=>cards[a.key].due-cards[b.key].due),later=shuffle(seen.filter(u=>cards[u.key].due>now)).sort((a,b)=>cards[a.key].due-cards[b.key].due);return [...due,...shuffle(fresh),...later];}
export function recordDay(state){const today=dayKey();if(state.lastDay!==today){const yesterday=new Date();yesterday.setDate(yesterday.getDate()-1);state.streak=state.lastDay===dayKey(yesterday)?state.streak+1:1;state.lastDay=today;}state.days[today]=(state.days[today]||0)+1;}
export function validateCustom(words){
 if(!Array.isArray(words)||words.length>2000)throw Error('format');
 const ids=new Set();
 return words.map(w=>{
  if(!w||typeof w.word!=='string'||!w.word.trim()||w.word.length>80||!Array.isArray(w.articles)||!w.articles.length||w.articles.some(a=>!['der','das','die'].includes(a))||typeof w.translation!=='string'||!w.translation.trim()||typeof w.example!=='string'||!w.example.trim()||typeof w.rule!=='string'||!w.rule.trim()||!Array.isArray(w.pluralForms)||w.pluralForms.some(p=>typeof p!=='string'||!p.trim())||(!w.singularOnly&&!w.pluralForms.length))throw Error('format');
  const id='custom-'+normalize(w.word).replace(/[^\p{L}\p{N}-]/gu,'-');if(ids.has(id))throw Error('duplicate');ids.add(id);
  return {id,word:w.word.trim(),articles:[...new Set(w.articles)],plural:w.pluralForms[0]||'—',pluralForms:w.pluralForms,singularOnly:Boolean(w.singularOnly),translation:w.translation,example:w.example,rule:w.rule,ruleId:'personal',category:'personal',lesson:String(w.lesson||'personal').slice(0,80),photoId:null,emoji:'📷',image:null,aliases:[],verification:{grammar:'pending',translation:'pending',curriculum:'custom'}};
 });
}
export function parseClassList(text,t){
 return text.split(/\r?\n/).filter(x=>x.trim()).map((line,i)=>{const m=line.trim().match(/^(der|das|die)\s+([^,]+),\s*(?:die\s+)?([^,]+),\s*(.+)$/u);if(!m){const error=Error(t('pasteError',{line:i+1}));error.name='ClassListError';throw error;}return {word:m[2].trim(),articles:[m[1]],pluralForms:m[3].trim()==='—'?[]:m[3].trim().split('/').map(s=>s.trim().replace(/^die\s+/,'')),singularOnly:m[3].trim()==='—',translation:m[4].trim(),example:t('personalExample',{word:m[2].trim()}),rule:t('personalRule'),lesson:'personal'};});
}
