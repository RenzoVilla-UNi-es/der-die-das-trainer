import {test,expect} from '@playwright/test';
import {readFile} from 'node:fs/promises';
import {initialState,matches,updateLeitner,parseClassList,currentStreak,reviewOrder,dayKey,reviewWriting} from '../js/core.js';
const catalog=JSON.parse(await readFile('data/catalog.json','utf8'));
const nouns=(await Promise.all(catalog.nounFiles.map(async f=>JSON.parse(await readFile(f,'utf8'))))).flat();
const lessons=await Promise.all(catalog.lessonFiles.map(async f=>JSON.parse(await readFile(f,'utf8'))));
const cards=new Map(lessons.flatMap(l=>l.cards.map(c=>[c.id,c])));
const browserErrors=new WeakMap();
test.beforeEach(async({page})=>{const errors=[];browserErrors.set(page,errors);page.on('pageerror',err=>errors.push(err.message));page.on('console',message=>{if(message.type()==='error')errors.push(message.text());});await page.addInitScript(()=>{if(globalThis.speechSynthesis){speechSynthesis.speak=()=>{};speechSynthesis.cancel=()=>{};speechSynthesis.resume=()=>{};}});});
test.afterEach(async({page})=>{expect(browserErrors.get(page)).toEqual([]);});
async function seed(page,stage='p1'){
 const state=initialState();let previous=true;for(const s of catalog.stages){if(s.id===stage)previous=false;if(previous)state.exams[s.id]={passed:true,score:8};}
 await page.addInitScript(saved=>{if(!localStorage.getItem('ddd-test-seeded')){localStorage.setItem('ddd-trainer-v1',JSON.stringify({state:saved,words:[]}));localStorage.setItem('ddd-test-seeded','true');}},state);
}
async function boot(page){await page.goto('/');await expect(page.locator('.hero .lockup')).toBeVisible();}
async function answerCurrent(page,wrong=false){
 // Cada tarjeta tiene su id en el progreso, pero el enunciado o imagen resuelve qué datos usar.
 const image=page.locator('[data-photo]');
 if(await image.count()){
  const id=await image.getAttribute('data-photo'),w=nouns.find(w=>w.id===id);
  if(await page.getByText('1 · ¿Qué es?',{exact:true}).isVisible()){
   await page.locator('[data-action="name"]').filter({hasText:new RegExp('^'+w.word+'$')}).click();
   await expect(page.getByText('2 · ¿Qué artículo?',{exact:true})).toBeVisible();
  }
  await page.locator(`[data-action="article"][data-value="${wrong?['der','das','die'].find(a=>!w.articles.includes(a)):w.articles[0]}"]`).click();
 }else{
  const heading=await page.locator('.study-card h2').innerText();
  const plural=nouns.find(w=>heading===`¿Cuál es el plural de «${w.word}»?`);
  if(plural){const value=wrong?(await page.locator('[data-action="answer"]').allTextContents()).find(x=>!plural.pluralForms.includes(x)):plural.plural;await page.locator('[data-action="answer"]').filter({hasText:new RegExp('^'+value+'$')}).click();}
  else{
   const available=await page.locator('[data-action="answer"]').allTextContents();const tagged=page.locator('.study-card[data-card]');
   let card=await tagged.count()?cards.get(await tagged.getAttribute('data-card')):[...cards.values()].find(c=>c.prompt===heading&&(c.type!=='choice'||c.answers.some(a=>available.includes(a))));
   if(card?.type==='order'&&!await tagged.count()){const actual=(await page.locator('[data-action="token"]').allTextContents()).sort().join('|');card=[...cards.values()].find(c=>c.type==='order'&&[...c.tokens].sort().join('|')===actual);}
   if(!card)throw Error('Enunciado desconocido: '+heading);
   if(card.type==='choice'){const value=wrong?available.find(x=>!card.answers.includes(x)):card.answers[0];await page.locator(`[data-action="answer"]`).filter({hasText:new RegExp('^'+value.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'$')}).click();}
   else if(card.type==='order'){for(const token of card.tokens){await page.locator('[data-action="token"]:not([disabled])').filter({hasText:new RegExp('^'+token.replace(/[.*+?^${}()|[\]\\]/g,'\\$&')+'$')}).first().click();}await page.locator('[data-action="order-check"]').click();}
   else if(card.type==='writing'){await page.locator('#writing-input').fill(wrong?'ich wohne in lima':card.answers[0]);await page.locator('[data-action="submit"]').click();}
   else{await page.locator('#answer-input').fill(wrong?'respuesta incorrecta':card.answers[0]);await page.locator('[data-action="submit"]').click();}
  }
 }
 await expect(page.getByText('3 · Corrección',{exact:true})).toBeVisible();
}
test('reglas de respuesta y Leitner',()=>{
 expect(matches(' TISCH ',['Tisch'])).toBe(true);expect(matches('Tur',['Tür'])).toBe(false);expect(matches('sie',['Sie'],true)).toBe(false);
 expect(updateLeitner({box:4,correct:4,total:4},true,0)).toEqual({box:5,due:1209600000,correct:5,total:5});expect(updateLeitner({box:5},false,0).box).toBe(1);
 expect(parseClassList('der Tisch, die Tische, mesa',x=>x)[0].pluralForms).toEqual(['Tische']);
});
test('racha caducada y repasos vencidos antes que tarjetas nuevas',()=>{
 const now=new Date(2026,11,10,12),state={streak:5,lastDay:dayKey(new Date(2026,11,9))};expect(currentStreak(state,now)).toBe(5);expect(currentStreak({streak:5,lastDay:'2026-12-01'},now)).toBe(0);
 const pool=['nueva1','nueva2','vencida','pronto','antigua'].map(key=>({key})),cards={vencida:{due:900},antigua:{due:100},pronto:{due:5000}};
 expect(reviewOrder(pool,cards,1000).map(u=>u.key).filter(k=>!k.startsWith('nueva'))).toEqual(['antigua','vencida','pronto']);
 expect(reviewOrder(pool,cards,1000).slice(2,4).map(u=>u.key).sort()).toEqual(['nueva1','nueva2']);
});
test('práctica repite una vez la tarjeta fallada sin cambiar el progreso; teclado y enlace de salto',async({page})=>{
 const state=initialState();state.errors['plural:tisch']={plural:{active:true,count:1,label:'Tisch',stage:'p1'}};
 await page.addInitScript(state=>{if(!localStorage.getItem('ddd-test-seeded')){localStorage.setItem('ddd-trainer-v1',JSON.stringify({state,words:[]}));localStorage.setItem('ddd-test-seeded','true');}},state);await boot(page);
 await page.goto('/#errors');await page.locator('#error-filter').selectOption('plural');await page.locator('[data-action="review-errors"]').click();
 await page.locator('.skip').focus();await page.keyboard.press('Enter');await expect(page.locator('.study-card h2')).toContainText('Tisch');
 await answerCurrent(page,true);await page.locator('#main').focus();await page.keyboard.press('Enter');
 await expect(page.locator('.notice')).toContainText('Otra vez');await expect(page.locator('.study-card h2')).toContainText('Tisch');
 const options=await page.locator('.options [data-action]').allTextContents();await page.keyboard.press(String(options.indexOf('Tische')+1));
 await expect(page.locator('.feedback')).toContainText('¡Bien!');await page.keyboard.press('Enter');
 await expect(page.getByRole('heading',{name:'Un paso más, hecho.'})).toBeVisible();await expect(page.locator('.summary-grid')).toContainText('0');
 const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('ddd-trainer-v1')).state);expect(saved.cards['plural:tisch'].box).toBe(1);expect(saved.errors['plural:tisch'].plural.active).toBe(true);
});
test('plural dominado se escribe; inicio y camino muestran repasos y dominio',async({page})=>{
 const state=initialState();state.cards['plural:tisch']={box:3,due:0,correct:2,total:2};state.errors['plural:tisch']={plural:{active:true,count:1,label:'Tisch',stage:'p1'}};
 await page.addInitScript(state=>{if(!localStorage.getItem('ddd-test-seeded')){localStorage.setItem('ddd-trainer-v1',JSON.stringify({state,words:[]}));localStorage.setItem('ddd-test-seeded','true');}},state);await boot(page);
 await expect(page.locator('.due-line')).toHaveText('1 repaso pendiente hoy');await expect(page.locator('.week .day')).toHaveCount(7);
 await page.goto('/#path');await expect(page.locator('.mastery-line').first()).toContainText('Vistas: 1 · Dominadas: 1');
 await page.goto('/#errors');await page.locator('#error-filter').selectOption('plural');await page.locator('[data-action="review-errors"]').click();
 await expect(page.locator('#answer-input')).toBeFocused();await page.locator('#answer-input').fill('die Tische');await page.keyboard.press('Enter');
 await expect(page.locator('.feedback')).toContainText('¡Bien!');
 const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('ddd-trainer-v1')).state);expect(saved.cards['plural:tisch'].box).toBe(4);
});
test('tres pasos, pistas, errores separados y persistencia',async({page})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await boot(page);
 await page.locator('[data-action="nouns"]').click();await page.getByRole('button',{name:'Prefiero escribir',exact:true}).click();
 await page.locator('#answer-input').fill('NO');await page.locator('[data-action="submit"]').click();await expect(page.locator('#hint')).toContainText('Primera letra');
 await page.locator('#answer-input').fill('NO');await page.locator('[data-action="submit"]').click();await expect(page.locator('#hint')).toContainText('letras');
 await page.locator('#answer-input').fill('NO');await page.locator('[data-action="submit"]').click();await expect(page.getByText('2 · ¿Qué artículo?',{exact:true})).toBeVisible();
 await page.locator('[data-action="article"]').first().click();await expect(page.getByText('3 · Corrección',{exact:true})).toBeVisible();await expect(page.locator('.plural')).toBeVisible();
 await page.locator('[data-action="finish"]').click();await expect(page.getByRole('heading',{name:'Un paso más, hecho.'})).toBeVisible();
 await page.getByRole('link',{name:'Mis errores',exact:true}).click();await expect(page.locator('[data-action="review-errors"]')).toBeVisible();
 await page.reload();await expect(page.locator('#error-filter')).toBeVisible();expect(errors).toEqual([]);
 expect(await page.evaluate(()=>document.documentElement.scrollWidth<=window.innerWidth)).toBe(true);
});
test('mini-exámenes abren las 4 fases y comprueban los 6 escalones de frases',async({page})=>{
 test.setTimeout(120000);
 const errors=[];page.on('pageerror',e=>errors.push(e.message));await boot(page);
 for(const stage of catalog.stages){
  await page.goto('/#path');await page.locator(`[data-action="exam"][data-stage="${stage.id}"]`).click();
  for(let i=0;i<10;i++){await answerCurrent(page,stage.id==='p1'&&i<2);await page.locator('[data-action="next"]').click();}
  await expect(page.getByText('¡Examen aprobado!',{exact:true})).toBeVisible();
 }
 const saved=await page.evaluate(()=>JSON.parse(localStorage.getItem('ddd-trainer-v1')));expect(Object.values(saved.state.exams).every(e=>e.passed)).toBe(true);expect(errors).toEqual([]);
});
test('examen suspendido e incompleto mantienen la fase bloqueada',async({page})=>{
 await boot(page);await page.goto('/#path');await page.locator('[data-action="exam"][data-stage="p1"]').click();await page.locator('[data-action="finish"]').click();await expect(page.getByText('Examen incompleto: termina las 10 tarjetas para aprobar.')).toBeVisible();await page.goto('/#path');await expect(page.locator('[data-action="start"][data-stage="p2"]')).toBeDisabled();
 await page.locator('[data-action="exam"][data-stage="p1"]').click();for(let i=0;i<10;i++){await answerCurrent(page,i<3);await page.locator('[data-action="next"]').click();}await expect(page.getByText('Sigue practicando: necesitas 8 de 10.')).toBeVisible();await page.goto('/#path');await expect(page.locator('[data-action="start"][data-stage="p2"]')).toBeDisabled();
});
test('repaso de plural resuelve solo el error pendiente',async({page})=>{
 const state=initialState();state.errors['plural:tisch']={plural:{active:true,count:1,label:'Tisch',stage:'p1'}};
 await page.addInitScript(state=>localStorage.setItem('ddd-trainer-v1',JSON.stringify({state,words:[]})),state);await boot(page);await page.goto('/#errors');await page.locator('#error-filter').selectOption('plural');await page.locator('[data-action="review-errors"]').click();await expect(page.locator('.study-card h2')).toContainText('Tisch');await answerCurrent(page);await page.locator('[data-action="next"]').click();await page.getByRole('link',{name:'Mis errores',exact:true}).click();await page.locator('#error-filter').selectOption('plural');await expect(page.getByText('No tienes errores pendientes de este tipo.')).toBeVisible();
});
test('verbos: significado antes de conjugación y reglas visibles',async({page})=>{
 await seed(page,'p2');await boot(page);await page.goto('/#lesson/11-verbos');await page.locator('#verb-filter').selectOption('heißen');await page.locator('[data-action="lesson-start"]').click();await expect(page.locator('.study-card h2')).toHaveText('¿Qué significa heißen?');await answerCurrent(page);await page.locator('[data-action="next"]').click();await expect(page.locator('.study-card h2')).toHaveText('ich ___ (heißen)');await page.locator('#answer-input').fill('heiße');await page.locator('[data-action="submit"]').click();await expect(page.locator('.rule')).toContainText('du añade -t');
});
test('personalización, foto IndexedDB y JSON exportado',async({page})=>{
 await boot(page);await page.goto('/#words');await page.locator('#class-list').fill('der Test, die Tests, prueba');await page.locator('[data-action="paste"]').click();await expect(page.getByText('1 palabra personal',{exact:true})).toBeVisible();
 await page.locator('#photo-form select').selectOption('custom-test');await page.locator('#photo-form input[type="file"]').setInputFiles('images/icon-192.png');await page.locator('[data-action="save-photo"]').click();await expect(page.locator('#toast')).toHaveText('Foto guardada en este dispositivo');
 const downloadPromise=page.waitForEvent('download');await page.locator('[data-action="export-words"]').click();const download=await downloadPromise;const exported=JSON.parse(await readFile(await download.path(),'utf8'));expect(exported.words[0].word).toBe('Test');expect(exported.photos[0].data).toContain('data:image/jpeg;base64,');
 await page.locator('#import-words').setInputFiles({name:'invalid.json',mimeType:'application/json',buffer:Buffer.from('{}')});await expect(page.locator('#toast')).toContainText('No se ha importado');
});
test('fotos locales y respaldo visual de dos niveles',async({page})=>{
 await boot(page);await page.locator('[data-action="nouns"]').click();
 const image=page.locator('[data-photo] img');await expect(image).toHaveAttribute('src',/images\/photos\/.+\.jpg$/);
 await expect.poll(()=>image.evaluate(img=>img.complete&&img.naturalWidth===512)).toBe(true);
 await image.evaluate(img=>img.dispatchEvent(new Event('error')));
 await expect(image).toHaveAttribute('src',/images\/.+\.svg$/);
 await expect.poll(()=>image.evaluate(img=>img.complete&&img.naturalWidth>0)).toBe(true);
 await image.evaluate(img=>img.dispatchEvent(new Event('error')));
 await expect(image).toBeHidden();await expect(page.locator('[data-photo] .emoji')).toBeVisible();
});
test('offline real: recarga y práctica con todas las imágenes y lecciones en caché',async({page,context})=>{
 const errors=[];page.on('pageerror',e=>errors.push(e.message));page.on('console',m=>{if(m.type()==='error')errors.push(m.text());});await seed(page,'p4');await boot(page);await expect(page.locator('#connection')).toHaveText('Lista sin conexión',{timeout:30000});await page.evaluate(()=>navigator.serviceWorker.ready);await context.setOffline(true);await page.reload();await expect(page.locator('#connection')).toHaveText('Sin conexión');
 await page.locator('[data-action="nouns"]').click();await expect(page.locator('[data-photo] img')).toBeVisible();await expect.poll(()=>page.locator('[data-photo] img').evaluate(img=>img.complete&&img.naturalWidth>0)).toBe(true);await answerCurrent(page);await page.locator('[data-action="finish"]').click();
 for(const id of ['11-verbos','13-orden','18-formularios']){await page.goto('/#lesson/'+id);await page.locator('[data-action="lesson-start"]').click();await answerCurrent(page);await page.locator('[data-action="finish"]').click();}
 const counts=await page.evaluate(async()=>{const key=(await caches.keys()).find(k=>k.startsWith('ddd-trainer-'));const cache=await caches.open(key);return (await cache.keys()).length;});expect(counts).toBeGreaterThan(150);expect(errors).toEqual([]);
});

async function focusCard(page,lessonId,cardId){
 // Todas las tarjetas de la lección salvo una quedan para más adelante: la práctica empieza justo con esa.
 const state=initialState();for(const s of catalog.stages)if(s.id!=='p4')state.exams[s.id]={passed:true,score:8};
 for(const c of lessons.find(l=>l.id===lessonId).cards)if(c.id!==cardId)state.cards[c.id]={box:1,due:9e15,correct:0,total:0};
 await page.addInitScript(saved=>localStorage.setItem('ddd-trainer-v1',JSON.stringify({state:saved,words:[]})),state);
 await boot(page);await page.goto('/#lesson/'+lessonId);await page.locator('[data-action="lesson-start"]').click();
 await expect(page.locator(`.study-card[data-card="${cardId}"]`)).toBeVisible();
}
const newLessons=['22-acusativo-completo','23-verbos-personas','24-preguntas-respuestas','25-mehrfamilienhaus','26-wohnung-suchen','27-adjetivos-opinion','28-farben','29-horen','30-mayusculas-puntuacion','31-meine-wohnung','32-frases-utiles'];
test('las lecciones 22–32 están en el catálogo, cargan y se pueden practicar',async({page})=>{
 test.setTimeout(120000);
 for(const id of newLessons)expect(catalog.lessonFiles).toContain(`data/lessons/${id}.json`);
 await seed(page,'p4');await boot(page);
 for(const id of newLessons){
  await page.goto('/#lesson/'+id);await expect(page.locator('.notes')).toBeVisible();await page.locator('[data-action="lesson-start"]').click();
  for(let i=0;i<3;i++){await answerCurrent(page);await expect(page.locator('.feedback')).toContainText('¡Bien!');if(i<2)await page.locator('[data-action="next"]').click();}
  await page.locator('[data-action="finish"]').click();
 }
});
test('panel de timbres: cuatro filas, ático arriba y planta baja abajo',async({page})=>{
 await focusCard(page,'25-mehrfamilienhaus','25-mehrfamilienhaus-001');
 const bells=page.locator('.bells');await expect(bells).toBeVisible();await expect(bells.locator('.bell-row')).toHaveCount(4);
 await expect(bells.locator('.bell-row').first()).toContainText('Kaya');await expect(bells.locator('.bell-row').last()).toContainText('Schulz');await expect(bells.locator('.bell-row').last()).toContainText('Moreno');
 const box=async name=>(await bells.getByText(name,{exact:true}).boundingBox());
 expect((await box('Schulz')).x).toBeLessThan((await box('Moreno')).x);expect((await box('Kaya')).y).toBeLessThan((await box('Schulz')).y);
 await page.locator('[data-action="answer"]').filter({hasText:/^Familie Schulz$/}).click();
 await expect(page.locator('.feedback')).toContainText('¡Bien!');await expect(page.locator('.rule, .explanation, .correction').first()).toContainText('Erdgeschoss');
});
test('redacción guiada: corrige los errores y acepta el modelo',async({page})=>{
 const model=cards.get('31-meine-014').answers[0];
 expect(reviewWriting(model,25).issues).toEqual([]);
 const flawed=reviewWriting('ich wohne in Lima, im Dritten stock. Meine wohnnung ist Hell. Sie hat 2 Zimmer: ein Wohnzimmer, ein Küche und ein Bad. Wir haben ein Balkon',0);
 expect(flawed.corrected).toContain('im dritten Stock');expect(flawed.corrected).toContain('eine Küche');expect(flawed.corrected).toContain('einen Balkon');expect(flawed.corrected).toContain('Sie hat 1 Zimmer');expect(flawed.corrected.endsWith('.')).toBe(true);
 await focusCard(page,'31-meine-wohnung','31-meine-014');
 await expect(page.locator('#writing-input')).toHaveValue('Ich wohne in ');
 await page.locator('#writing-input').fill('Ich wohne in Lima, im dritten Stock. Meine Wohnung ist hell. Sie hat zwei Zimmer: ein Wohnzimmer, ein Schlafzimmer und ein Küche. Wir haben ein Balkon. Die Küche ist klein und modern');
 await page.locator('[data-action="submit"]').click();
 const review=page.locator('.writing-review');await expect(review).toBeVisible();await expect(review).toContainText('eine Küche');await expect(review).toContainText('einen Balkon');await expect(review).toContainText(model);
});
test('signos exactos y colores: mayúsculas y puntuación cuentan solo donde se pide',()=>{
 expect(matches('Wie wohnen Sie?',['Wie wohnen Sie?'],false,true)).toBe(true);expect(matches('wie wohnen Sie?',['Wie wohnen Sie?'],false,true)).toBe(false);expect(matches('Wie wohnen Sie.',['Wie wohnen Sie?'],false,true)).toBe(false);
 expect(matches('Wie wohnen Sie ?',['Wie wohnen Sie?'],false,true)).toBe(true);expect(matches('wie wohnen sie',['Wie wohnen Sie?'])).toBe(true);
 for(const c of lessons.find(l=>l.id==='28-farben').cards)if(c.visual)expect(c.visual.color).toMatch(/^#[0-9a-f]{6}$/i);
 for(const c of lessons.find(l=>l.id==='29-horen').cards){expect(c.listen).toBeTruthy();expect(c.transcript).toBe(c.listen);expect(c.options).toEqual(['Richtig','Falsch']);}
});
