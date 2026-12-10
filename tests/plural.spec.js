import {test,expect} from '@playwright/test';
import {readFile} from 'node:fs/promises';
import {umlaut,pluralDistractors,pluralPattern} from '../js/core.js';
const catalog=JSON.parse(await readFile('data/catalog.json','utf8'));
const nouns=(await Promise.all(catalog.nounFiles.map(async f=>JSON.parse(await readFile(f,'utf8'))))).flat();
const low=s=>s.toLocaleLowerCase('de-DE');
test('Umlaut solo donde el alemán lo admite',()=>{
 expect(umlaut('Apfel')).toBe('Äpfel');expect(umlaut('Haus')).toBe('Häus');expect(umlaut('Garten')).toBe('Gärten');
 for(const w of ['Sofa','Laptop','Wohnung','Karton','Toaster','Ei','Tisch'])expect(umlaut(w)).toBeNull();
});
test('distractores de plural: misma palabra, nunca un plural válido',()=>{
 for(const w of nouns.filter(n=>!n.singularOnly)){
  for(let i=0;i<5;i++){
   const d=pluralDistractors(w),blocked=[...w.pluralForms,...(w.notPluralDistractors||[])].map(low);
   expect(d.length,w.word).toBe(3);expect(new Set(d.map(low)).size,w.word).toBe(3);
   for(const x of d){expect(blocked,w.word+' → '+x).not.toContain(low(x));const base=t=>low(t).replace(/[äöü]/g,c=>({ä:'a',ö:'o',ü:'u'})[c]);expect(base(x)[0],w.word+' → '+x).toBe(base(w.word)[0]);}
  }
 }
 const ei=nouns.find(n=>n.word==='Ei');expect(pluralDistractors(ei,3,()=>0.5).map(low)).not.toContain('eier');
 expect(pluralDistractors(nouns.find(n=>n.word==='Bank')).map(low)).not.toContain('bänke');
});
test('patrón del plural para explicar la corrección',()=>{
 expect(pluralPattern('Ei','Eier')).toEqual({type:'suffix',suffix:'er'});
 expect(pluralPattern('Stuhl','Stühle')).toEqual({type:'umlautSuffix',suffix:'e'});
 expect(pluralPattern('Apfel','Äpfel')).toEqual({type:'umlaut'});
 expect(pluralPattern('Lehrer','Lehrer')).toEqual({type:'same'});
 expect(pluralPattern('Zahnpasta','Zahnpasten')).toBeNull();
});
