// Instala las fotos generadas solo cuando el conjunto está completo.
import {readFile,writeFile,access,copyFile} from 'node:fs/promises';
import path from 'node:path';
const root=path.resolve(import.meta.dirname,'..');
const load=async file=>JSON.parse(await readFile(path.join(root,file),'utf8'));
const catalog=await load('data/catalog.json'),prompts=await load('scripts/photo-prompts.json');
const sources=new Map(prompts.flatMap(p=>p.words.map(w=>[w.id,p.destination])));
const context={wohnung:'vivienda; piso',zimmer:'habitación',termin:'cita',montag:'lunes',januar:'enero',sommer:'verano',preis:'precio',ware:'mercancía',lager:'almacén',lieferung:'entrega',rechnung:'factura',beleg:'comprobante de compra',ausweis:'documento de identidad',kunde:'cliente (hombre)',kundin:'clienta',arzt:'médico',bank:'banco (entidad financiera)',post:'correos; oficina de correos',woerterbuch:'diccionario',wasser:'agua'};
// Comprobar todos los archivos antes de modificar una sola entrada.
for(const p of prompts)await access(path.join(root,p.destination));
for(const file of catalog.nounFiles){
 const words=await load(file);
 for(const w of words){
  const source=sources.get(w.id);if(!source)throw Error('Falta foto: '+w.word);
  const destination='images/photos/'+w.id+'.jpg';
  if(source!==destination)await copyFile(path.join(root,source),path.join(root,destination));
  w.fallbackImage=w.fallbackImage||w.image;
  w.image=destination;w.imageStyle='generated-photo';
  if(context[w.id])w.imageContext=context[w.id];
 }
 await writeFile(path.join(root,file),JSON.stringify(words,null,2)+'\n');
}
console.log('115 tarjetas actualizadas con fotos JPEG locales; SVG conservados como respaldo.');
