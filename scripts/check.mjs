import {readFile,access,readdir} from 'node:fs/promises';
import path from 'node:path';
const root=path.resolve(import.meta.dirname,'..'),errors=[];
const assert=(ok,message)=>{if(!ok)errors.push(message);};
const load=async file=>JSON.parse(await readFile(path.join(root,file),'utf8'));
const full=s=>typeof s==='string'&&s.trim().length>0;
const catalog=await load('data/catalog.json');
const stages=new Set(catalog.stages.map(s=>s.id));assert(stages.size===catalog.stages.length,'Fases duplicadas');
const nounIds=new Set(),names=new Set(),cardIds=new Set();let nounCount=0,houseCount=0,cardCount=0;
let photoBytes=0,photoCount=0;
function jpegSize(buffer){for(let i=2;i<buffer.length-8;){if(buffer[i++]!==255)continue;let marker=buffer[i++];while(marker===255)marker=buffer[i++];if(marker===217||marker===218)break;const length=buffer.readUInt16BE(i);if([192,193,194].includes(marker))return {width:buffer.readUInt16BE(i+5),height:buffer.readUInt16BE(i+3)};if(length<2)break;i+=length;}return null;}
async function checkSvg(file,where){const svg=await readFile(path.join(root,file),'utf8');assert(!/<text|<script|<foreignObject|https?:\/\//i.test(svg.replace('http://www.w3.org/2000/svg','')),where+': SVG debe ser autónomo sin texto');}
for(const file of catalog.nounFiles){
 const list=await load(file);assert(Array.isArray(list),file+': no es una lista');
 for(const w of list){
  nounCount++;if(['casa','aula'].includes(w.category))houseCount++;
  const where=file+': '+w.word;
  for(const k of ['id','word','plural','translation','category','lesson','example','rule','ruleId','emoji','source'])assert(full(w[k]),where+': falta '+k);
  assert(!nounIds.has(w.id),where+': id duplicado');assert(!names.has(w.word.toLocaleLowerCase('de-DE')),where+': palabra duplicada');nounIds.add(w.id);names.add(w.word.toLocaleLowerCase('de-DE'));
  assert(Array.isArray(w.articles)&&w.articles.length>0&&w.articles.every(a=>['der','das','die'].includes(a))&&new Set(w.articles).size===w.articles.length,where+': artículos no válidos');
  assert(Array.isArray(w.pluralForms)&&(w.singularOnly?w.pluralForms.length===0:w.pluralForms.length>0)&&w.pluralForms.every(full),where+': plurales no válidos');assert(w.singularOnly||w.pluralForms.includes(w.plural),where+': plural principal no coincide');
  assert(Array.isArray(w.aliases)&&w.aliases.every(full),where+': alias no válido');assert(typeof w.verification?.grammar==='string',where+': falta estado de revisión');
  const expected=w.word.toLowerCase().replaceAll('ä','ae').replaceAll('ö','oe').replaceAll('ü','ue').replaceAll('ß','ss');
  const photo=w.imageStyle==='generated-photo';
  assert(w.image===(photo?'images/photos/'+expected+'.jpg':'images/'+expected+'.svg'),where+': nombre de imagen no válido');
  try{
   if(photo){
    const bytes=await readFile(path.join(root,w.image));photoBytes+=bytes.length;photoCount++;
    assert(bytes[0]===255&&bytes[1]===216&&bytes.at(-2)===255&&bytes.at(-1)===217,where+': JPEG no válido');
    const size=jpegSize(bytes);assert(size&&size.width===512&&size.height===512,where+': la foto debe medir 512 × 512');
    assert(bytes.length<160*1024,where+': foto demasiado pesada para uso móvil');
    assert(w.fallbackImage==='images/'+expected+'.svg',where+': falta SVG de respaldo');await checkSvg(w.fallbackImage,where);
   }else await checkSvg(w.image,where);
   if(w.imageContext!==undefined)assert(full(w.imageContext),where+': contexto de imagen vacío');
  }catch{assert(false,where+': imagen inexistente o ilegible');}
 }
}
assert(photoBytes<12*1024*1024,'El conjunto fotográfico supera 12 MB');
if(photoCount)console.log(`${photoCount} fotos JPEG de 512 × 512 · ${(photoBytes/1024/1024).toFixed(2)} MB en total · respaldos SVG presentes.`);
assert(nounCount>=80,'Se necesitan 80 sustantivos');assert(houseCount>=80,'Se necesitan 80 sustantivos de casa y aula');
const perStage=Object.fromEntries([...stages].map(s=>[s,0]));perStage.p1=nounCount;
for(const file of catalog.lessonFiles){const l=await load(file);for(const k of ['id','title','notes','stage'])assert(full(l[k]),file+': falta '+k);assert(stages.has(l.stage),file+': fase desconocida');assert(Array.isArray(l.cards)&&l.cards.length>0,file+': sin tarjetas');for(const c of l.cards){cardCount++;perStage[l.stage]++;assert(!cardIds.has(c.id),'Tarjeta duplicada: '+c.id);cardIds.add(c.id);assert(['choice','text','order','writing'].includes(c.type),c.id+': tipo no válido');if(c.visual){assert(c.visual.type==='color'?/^#[0-9a-f]{6}$/i.test(c.visual.color):c.visual.type==='text'?full(c.visual.text):c.visual.type==='bells'&&Array.isArray(c.visual.rows)&&c.visual.rows.length>0,c.id+': visual no válido');}if('transcript' in c)assert(full(c.transcript),c.id+': transcript vacío');for(const k of ['id','prompt','explanation','speech','errorType'])assert(full(c[k]),c.id+': falta '+k);if('listen' in c)assert(full(c.listen),c.id+': listen vacío');assert(['nombre','articulo','plural','verbo','frase'].includes(c.errorType),c.id+': tipo de error no válido');assert(Array.isArray(c.answers)&&c.answers.length&&c.answers.every(full),c.id+': faltan respuestas');if(c.type==='choice'){assert((c.options.length>=3&&c.options.length<=4)||(c.options.length===2&&c.options.includes('Richtig')&&c.options.includes('Falsch')),c.id+': se requieren 3–4 opciones (o Richtig/Falsch)');assert(new Set(c.options).size===c.options.length,c.id+': opciones duplicadas');assert(c.answers.some(a=>c.options.includes(a)),c.id+': falta la respuesta correcta entre las opciones');}if(c.type==='order'){assert(Array.isArray(c.tokens)&&c.tokens.length>1,c.id+': faltan palabras');assert(c.answers.includes(c.tokens.join(' ')),c.id+': orden sin respuesta coincidente');}}}
for(const [stage,count] of Object.entries(perStage))assert(count>=10,stage+': no permite examen de 10 tarjetas');
const verbIds=new Set();for(const file of catalog.verbFiles){for(const v of await load(file)){assert(!verbIds.has(v.id),'Verbo duplicado: '+v.id);verbIds.add(v.id);assert(full(v.id)&&full(v.translation)&&full(v.ruleId)&&v.forms.length===6&&v.forms.every(full),v.id+': tabla incompleta');}}
const locale=await load('i18n.json');assert(locale.es,'Falta español');
const flatten=(obj,prefix='')=>Object.entries(obj).flatMap(([k,v])=>typeof v==='object'?flatten(v,prefix+k+'.'):[prefix+k]);const keys=new Set(flatten(locale.es));for(const file of ['js/app.js']){const code=await readFile(path.join(root,file),'utf8');for(const m of code.matchAll(/\b(?:t|e|button|toast)\('([a-zA-Z][\w.-]*)'/g))if(!m[1].endsWith('.'))assert(keys.has(m[1]),file+': clave i18n ausente '+m[1]);}
const manifest=await load('manifest.webmanifest');for(const icon of manifest.icons)await access(path.join(root,icon.src));
async function jsonFiles(dir){return (await Promise.all((await readdir(path.join(root,dir),{withFileTypes:true})).map(d=>d.isDirectory()?jsonFiles(dir+'/'+d.name):d.name.endsWith('.json')?[dir+'/'+d.name]:[]))).flat();}
const referenced=new Set([...catalog.nounFiles,...catalog.verbFiles,...catalog.lessonFiles,'data/catalog.json','data/sources.json']);for(const file of await jsonFiles('data')){await load(file);assert(referenced.has(file),'JSON fuera del catálogo: '+file);}
if(errors.length){console.error(errors.join('\n'));process.exitCode=1;}else console.log(`OK · ${nounCount} sustantivos (${houseCount} casa/aula), ${cardCount} ejercicios, ${verbIds.size} verbos, ${stages.size} escalones; JSON, imágenes e i18n válidos.`);
