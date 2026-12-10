// Solo copia archivos estáticos. No compila ni necesita paquetes.
import {cp,mkdir} from 'node:fs/promises';
import path from 'node:path';
const root=path.resolve(import.meta.dirname,'..');
const destination=path.join(root,'public');
await mkdir(destination,{recursive:true});
for(const file of ['index.html','styles.css','i18n.json','manifest.webmanifest','sw.js','_headers','js','data','images'])await cp(path.join(root,file),path.join(destination,file),{recursive:true});
console.log('Archivos estáticos preparados en public/');
