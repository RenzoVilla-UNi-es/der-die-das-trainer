import {initialState} from './core.js';
const KEY='ddd-trainer-v1';
let memory={state:initialState(),words:[]};
export function read(){try{const saved=JSON.parse(localStorage.getItem(KEY)||'null');if(validBackupState(saved?.state)&&Array.isArray(saved.words)){memory={state:{...initialState(),...saved.state,settings:{...initialState().settings,...saved.state.settings}},words:saved.words};}}catch{}return memory;}
export function save(state,words){memory={state,words};try{localStorage.setItem(KEY,JSON.stringify(memory));return true;}catch{return false;}}
export function validBackupState(s){
 const map=x=>x&&typeof x==='object'&&!Array.isArray(x);
 if(!s||s.version!==1||!['cards','errors','exams','stats','days'].every(k=>map(s[k]))||!map(s.settings))return false;
 if(!Object.values(s.cards).every(v=>map(v)&&Number.isInteger(v.box)&&v.box>=1&&v.box<=5&&Number.isFinite(v.due)&&Number.isFinite(v.correct)&&Number.isFinite(v.total)&&v.total>=v.correct&&v.correct>=0))return false;
 if(!Object.values(s.errors).every(v=>map(v)&&Object.values(v).every(e=>map(e)&&typeof e.active==='boolean'&&Number.isFinite(e.count))))return false;
 if(!Object.values(s.exams).every(v=>map(v)&&typeof v.passed==='boolean'&&Number.isFinite(v.score)))return false;
 return ['der','das','die'].every(a=>map(s.stats[a])&&Number.isFinite(s.stats[a].total)&&Number.isFinite(s.stats[a].correct))&&Object.values(s.days).every(n=>Number.isFinite(n)&&n>=0)&&Number.isFinite(s.streak)&&[.7,.8,.85,1].includes(s.settings.speed)&&typeof s.settings.voice==='boolean'&&typeof s.settings.effects==='boolean';
}
function db(){return new Promise((resolve,reject)=>{if(!globalThis.indexedDB)return reject(Error('unavailable'));const req=indexedDB.open('ddd-photos',1);req.onupgradeneeded=()=>req.result.createObjectStore('photos');req.onsuccess=()=>resolve(req.result);req.onerror=()=>reject(req.error);});}
async function operation(mode,callback){const conn=await db();return new Promise((resolve,reject)=>{const tx=conn.transaction('photos',mode);let value;const request=callback(tx.objectStore('photos'));request.onsuccess=()=>value=request.result;tx.oncomplete=()=>{conn.close();resolve(value);};tx.onerror=()=>{conn.close();reject(tx.error);};tx.onabort=()=>{conn.close();reject(tx.error);};});}
export const getPhoto=id=>operation('readonly',store=>store.get(id));
export const putPhoto=(id,blob)=>operation('readwrite',store=>store.put(blob,id));
export const removePhoto=id=>operation('readwrite',store=>store.delete(id));
export const allPhotos=()=>operation('readonly',store=>store.getAll()).then(async blobs=>{const keys=await operation('readonly',store=>store.getAllKeys());return Promise.all(blobs.map(async(b,i)=>({id:keys[i],data:await new Promise(r=>{const reader=new FileReader();reader.onload=()=>r(reader.result);reader.readAsDataURL(b);})})));});
export async function compressPhoto(file){if(!file||!['image/jpeg','image/png','image/webp'].includes(file.type)||file.size>8*1024*1024)throw Error('photo');const bitmap=await createImageBitmap(file).catch(()=>new Promise((resolve,reject)=>{const image=new Image();const url=URL.createObjectURL(file);image.onload=()=>{URL.revokeObjectURL(url);resolve(image);};image.onerror=()=>{URL.revokeObjectURL(url);reject(Error('photo'));};image.src=url;}));const scale=Math.min(1,1000/Math.max(bitmap.width,bitmap.height));const canvas=document.createElement('canvas');canvas.width=Math.round(bitmap.width*scale);canvas.height=Math.round(bitmap.height*scale);canvas.getContext('2d').drawImage(bitmap,0,0,canvas.width,canvas.height);bitmap.close?.();return new Promise((resolve,reject)=>canvas.toBlob(b=>b?resolve(b):reject(Error('photo')),'image/jpeg',.82));}
