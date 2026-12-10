"""Genera datos y SVG originales; no se necesita para ejecutar la app."""
import json, pathlib

ROOT = pathlib.Path(__file__).resolve().parents[1]
# palabra | artículo | plural(es) | español | categoría | ejemplo | dibujo
RAW = '''Tisch|der|Tische|mesa|casa|Der Tisch ist groß.|table
Stuhl|der|Stühle|silla|casa|Der Stuhl ist frei.|chair
Sessel|der|Sessel|sillón|casa|Der Sessel ist bequem.|armchair
Schrank|der|Schränke|armario|casa|Der Schrank ist weiß.|wardrobe
Kühlschrank|der|Kühlschränke|nevera|casa|Der Kühlschrank ist voll.|fridge
Herd|der|Herde|cocina (aparato)|casa|Der Herd ist neu.|stove
Sofa|das|Sofas|sofá|casa|Das Sofa ist bequem.|sofa
Bett|das|Betten|cama|casa|Das Bett ist groß.|bed
Regal|das|Regale|estantería|casa|Das Regal ist leer.|shelf
Bild|das|Bilder|cuadro; imagen|casa|Das Bild ist schön.|picture
Fenster|das|Fenster|ventana|casa|Das Fenster ist offen.|window
Lampe|die|Lampen|lámpara|casa|Die Lampe ist an.|lamp
Tür|die|Türen|puerta|casa|Die Tür ist zu.|door
Uhr|die|Uhren|reloj|casa|Die Uhr ist neu.|clock
Spülmaschine|die|Spülmaschinen|lavavajillas|casa|Die Spülmaschine ist voll.|dishwasher
Mikrowelle|die|Mikrowellen|microondas|casa|Die Mikrowelle ist neu.|microwave
Waschmaschine|die|Waschmaschinen|lavadora|casa|Die Waschmaschine ist an.|washer
Teppich|der|Teppiche|alfombra|casa|Der Teppich ist weich.|rug
Fernseher|der|Fernseher|televisor|casa|Der Fernseher ist aus.|tv
Wohnung|die|Wohnungen|vivienda; piso|casa|Die Wohnung ist klein.|apartment
Küche|die|Küchen|cocina (habitación)|casa|Die Küche ist sauber.|kitchen
Bad|das|Bäder|baño|casa|Das Bad ist klein.|bath
Zimmer|das|Zimmer|habitación|casa|Das Zimmer ist hell.|room
Balkon|der|Balkone/Balkons|balcón|casa|Der Balkon ist klein.|balcony
Garten|der|Gärten|jardín|casa|Der Garten ist schön.|garden
Buch|das|Bücher|libro|aula|Das Buch ist interessant.|book
Heft|das|Hefte|cuaderno|aula|Das Heft ist neu.|notebook
Kuli|der|Kulis|bolígrafo (coloquial)|aula|Der Kuli ist hier.|pen
Kugelschreiber|der|Kugelschreiber|bolígrafo|aula|Der Kugelschreiber ist neu.|pen
Stift|der|Stifte|lápiz; instrumento para escribir|aula|Der Stift ist hier.|marker
Bleistift|der|Bleistifte|lápiz|aula|Der Bleistift ist lang.|pencil
Radiergummi|der/das|Radiergummis|goma de borrar|aula|Der Radiergummi ist klein.|eraser
Lineal|das|Lineale|regla (instrumento)|aula|Das Lineal ist lang.|ruler
Tasche|die|Taschen|bolso; bolsa|aula|Die Tasche ist schwer.|bag
Brille|die|Brillen|gafas|aula|Die Brille ist hier.|glasses
Handy|das|Handys|teléfono móvil|aula|Das Handy ist neu.|phone
Laptop|der/das|Laptops|ordenador portátil|aula|Der Laptop ist teuer.|laptop
Tablet|das|Tablets|tableta electrónica|aula|Das Tablet ist neu.|tablet
Tafel|die|Tafeln|pizarra|aula|Die Tafel ist sauber.|board
Schlüssel|der|Schlüssel|llave|aula|Der Schlüssel ist hier.|key
Flasche|die|Flaschen|botella|aula|Die Flasche ist leer.|bottle
Tasse|die|Tassen|taza|aula|Die Tasse ist voll.|cup
Zettel|der|Zettel|papelito; nota|aula|Der Zettel ist hier.|note
Wörterbuch|das|Wörterbücher|diccionario|aula|Das Wörterbuch hilft mir.|dictionary
Schere|die|Scheren|tijeras|aula|Die Schere ist hier.|scissors
Jacke|die|Jacken|chaqueta|aula|Die Jacke ist warm.|jacket
Blume|die|Blumen|flor|aula|Die Blume ist schön.|flower
Kasse|die|Kassen|caja (para cobrar)|trabajo|Die Kasse ist offen.|register
Beleg|der|Belege|comprobante; recibo|trabajo|Hier ist der Beleg.|receipt
Ausweis|der|Ausweise|documento de identidad|trabajo|Hier ist mein Ausweis.|idcard
Karte|die|Karten|tarjeta|trabajo|Ich zahle mit Karte.|card
Paket|das|Pakete|paquete|trabajo|Das Paket ist schwer.|parcel
Karton|der|Kartons/Kartone|caja de cartón|trabajo|Der Karton ist leer.|box
Lager|das|Lager|almacén|trabajo|Das Lager ist voll.|warehouse
Rechnung|die|Rechnungen|factura|trabajo|Hier ist die Rechnung.|invoice
Kunde|der|Kunden|cliente (hombre)|trabajo|Der Kunde zahlt bar.|customer
Kundin|die|Kundinnen|clienta|trabajo|Die Kundin zahlt bar.|customer
Tüte|die|Tüten|bolsa|trabajo|Möchten Sie eine Tüte?|paperbag
Preis|der|Preise|precio|trabajo|Der Preis ist gut.|tag
Ware|die|Waren|mercancía|trabajo|Die Ware ist im Lager.|goods
Lieferung|die|Lieferungen|entrega; envío|trabajo|Die Lieferung kommt heute.|delivery
Bahnhof|der|Bahnhöfe|estación de tren|ciudad|Der Bahnhof ist dort.|station
Bus|der|Busse|autobús|ciudad|Der Bus kommt gleich.|bus
Haltestelle|die|Haltestellen|parada (transporte)|ciudad|Die Haltestelle ist dort.|stop
Termin|der|Termine|cita|ciudad|Ich habe einen Termin.|calendar
Arzt|der|Ärzte|médico (hombre)|ciudad|Der Arzt ist hier.|doctor
Apotheke|die|Apotheken|farmacia|ciudad|Die Apotheke ist offen.|pharmacy
Supermarkt|der|Supermärkte|supermercado|ciudad|Der Supermarkt ist groß.|market
Bäckerei|die|Bäckereien|panadería|ciudad|Die Bäckerei ist offen.|bakery
Bank|die|Banken|banco (entidad financiera)|ciudad|Die Bank ist offen.|bank
Post|die|—|correos; oficina de correos|ciudad|Die Post ist offen.|post
Käse|der|Käse|queso|comida|Der Käse ist lecker.|cheese
Brötchen|das|Brötchen|panecillo|comida|Das Brötchen ist frisch.|roll
Apfel|der|Äpfel|manzana|comida|Der Apfel ist frisch.|apple
Brot|das|Brote|pan|comida|Das Brot ist frisch.|bread
Ei|das|Eier|huevo|comida|Das Ei ist frisch.|egg
Wasser|das|—|agua|comida|Das Wasser ist kalt.|water
Auto|das|Autos|coche|ciudad|Das Auto ist neu.|car
Fahrrad|das|Fahrräder|bicicleta|ciudad|Das Fahrrad ist neu.|bike
Haus|das|Häuser|casa|casa|Das Haus ist klein.|house
Montag|der|Montage|lunes|tiempo|Am Montag lerne ich.|day
Januar|der|Januare|enero|tiempo|Im Januar ist es kalt.|month
Sommer|der|Sommer|verano|tiempo|Im Sommer ist es warm.|sun
Spiegel|der|Spiegel|espejo|casa|Der Spiegel ist sauber.|mirror
Dusche|die|Duschen|ducha|casa|Die Dusche ist neu.|shower
Toilette|die|Toiletten|inodoro; aseo|casa|Die Toilette ist sauber.|toilet
Waschbecken|das|Waschbecken|lavabo|casa|Das Waschbecken ist sauber.|sink
Handtuch|das|Handtücher|toalla|casa|Das Handtuch ist weich.|towel
Seife|die|Seifen|jabón|casa|Die Seife ist hier.|soap
Zahnbürste|die|Zahnbürsten|cepillo de dientes|casa|Die Zahnbürste ist neu.|toothbrush
Zahnpasta|die|Zahnpasten|pasta de dientes|casa|Die Zahnpasta ist hier.|toothpaste
Kamm|der|Kämme|peine|casa|Der Kamm ist hier.|comb
Föhn|der|Föhne|secador de pelo|casa|Der Föhn ist neu.|dryer
Messer|das|Messer|cuchillo|casa|Das Messer ist scharf.|knife
Gabel|die|Gabeln|tenedor|casa|Die Gabel ist sauber.|fork
Löffel|der|Löffel|cuchara|casa|Der Löffel ist hier.|spoon
Teller|der|Teller|plato|casa|Der Teller ist leer.|plate
Glas|das|Gläser|vaso|casa|Das Glas ist leer.|glass
Topf|der|Töpfe|olla|casa|Der Topf ist groß.|pot
Pfanne|die|Pfannen|sartén|casa|Die Pfanne ist heiß.|pan
Schüssel|die|Schüsseln|cuenco; bol|casa|Die Schüssel ist voll.|bowl
Wasserkocher|der|Wasserkocher|hervidor de agua|casa|Der Wasserkocher ist an.|kettle
Toaster|der|Toaster|tostadora|casa|Der Toaster ist neu.|toaster
Kaffeemaschine|die|Kaffeemaschinen|cafetera|casa|Die Kaffeemaschine ist an.|coffee
Besen|der|Besen|escoba|casa|Der Besen ist hier.|broom
Eimer|der|Eimer|cubo|casa|Der Eimer ist leer.|bucket
Staubsauger|der|Staubsauger|aspiradora|casa|Der Staubsauger ist neu.|vacuum
Kissen|das|Kissen|cojín; almohada|casa|Das Kissen ist weich.|pillow
Decke|die|Decken|manta|casa|Die Decke ist warm.|blanket
Kommode|die|Kommoden|cómoda|casa|Die Kommode ist neu.|dresser
Vorhang|der|Vorhänge|cortina|casa|Der Vorhang ist lang.|curtain
Drucker|der|Drucker|impresora|aula|Der Drucker ist neu.|printer
Ordner|der|Ordner|archivador|aula|Der Ordner ist voll.|binder
Papier|das|Papiere|papel|aula|Das Papier ist weiß.|papers
Rucksack|der|Rucksäcke|mochila|aula|Der Rucksack ist schwer.|backpack'''

def slug(s):
    for a,b in [('ä','ae'),('ö','oe'),('ü','ue'),('ß','ss')]: s=s.lower().replace(a,b)
    return s

COMPOUNDS={'Kühlschrank':'Schrank (der)','Spülmaschine':'Maschine (die)','Waschmaschine':'Maschine (die)','Mikrowelle':'Welle (die)','Kugelschreiber':'Schreiber (der)','Bleistift':'Stift (der)','Wörterbuch':'Buch (das)','Haltestelle':'Stelle (die)','Supermarkt':'Markt (der)','Fahrrad':'Rad (das)','Bahnhof':'Hof (der)'}
words=[]
for row in RAW.splitlines():
    name,articles,plurals,es,cat,example,kind=row.split('|')
    rule='Sin regla: hay que memorizarla. '+f'Repite «{articles.split("/")[0]} {name}» e imagina el objeto.'
    rule_id='memoria'
    if name in COMPOUNDS:
        rule=f'Las palabras compuestas toman el artículo de la última palabra: {COMPOUNDS[name]}.'; rule_id='compuesta'
    elif name.endswith(('ung','heit','keit','tät','schaft','ion')) and articles=='die':
        rule='Los sufijos -ung, -heit, -keit, -tät, -schaft e -ion son femeninos: die.'; rule_id='sufijo-femenino'
    elif name.endswith(('chen','lein')):
        rule='Los diminutivos con -chen o -lein llevan das.'; rule_id='diminutivo'
    elif name in ['Montag','Januar','Sommer']:
        rule='Los días, meses y estaciones llevan der.'; rule_id='tiempo'
    elif name in ['Fernseher']:
        rule='Muchos nombres de personas o aparatos acabados en -er llevan der; no es una regla universal.'; rule_id='er'
    elif name=='Käse':
        rule='Excepción: termina en -e, pero es der Käse. Truco: imagina el queso con un sombrero de «der».'; rule_id='excepcion-e'
    elif name=='Kunde':
        rule='Excepción a la pista -e: der Kunde nombra a un cliente hombre. Acusativo: den Kunden.'; rule_id='excepcion-e'
    elif name=='Kundin':
        rule='Los nombres de personas femeninas con -in llevan die.'; rule_id='in'
    elif name.endswith('e') and articles=='die':
        rule='La terminación -e suele indicar die, pero tiene excepciones: der Käse y der Kunde.'; rule_id='e'
    elif name=='Bäckerei':
        rule='Los nombres con el sufijo -ei suelen llevar die.'; rule_id='ei'
    if '/' in articles: rule+=' Se aceptan ambos artículos: '+articles+'.'
    words.append(dict(id=slug(name),word=name,articles=articles.split('/'),plural=plurals.split('/')[0],pluralForms=[] if plurals=='—' else plurals.split('/'),singularOnly=plurals=='—',translation=es,category=cat,lesson={'casa':'1','aula':'2','trabajo':'3','ciudad':'4','comida':'5','tiempo':'6'}[cat],photoId=None,example=example,rule=rule,ruleId=rule_id,exception=name in ['Käse','Kunde'],image='images/'+slug(name)+'.svg',emoji={'casa':'🏠','aula':'📚','trabajo':'📦','ciudad':'🏙️','comida':'🍽️','tiempo':'📅'}[cat],aliases={'Kuli':['Kugelschreiber'],'Kugelschreiber':['Kuli']}.get(name,[]),illustration=kind,source='https://de.wiktionary.org/wiki/'+name,verification={'grammar':'pending','translation':'editorial','curriculum':'custom'}))
(ROOT/'data/nouns').mkdir(parents=True,exist_ok=True)
EMOJIS=dict(zip(['table','chair','armchair','wardrobe','fridge','stove','sofa','bed','shelf','picture','window','lamp','door','clock','dishwasher','microwave','washer','rug','tv','apartment','kitchen','bath','room','balcony','garden','book','notebook','pen','marker','pencil','eraser','ruler','bag','glasses','phone','laptop','tablet','board','key','bottle','cup','note','dictionary','scissors','jacket','flower','register','receipt','idcard','card','parcel','box','warehouse','invoice','customer','paperbag','tag','goods','delivery','station','bus','stop','calendar','doctor','pharmacy','market','bakery','bank','post','cheese','roll','apple','bread','egg','water','car','bike','house','day','month','sun'],['🪑','🪑','🛋️','🚪','🧊','🍳','🛋️','🛏️','📚','🖼️','🪟','💡','🚪','🕒','🍽️','♨️','🧺','▱','📺','🏢','🍳','🛁','🏠','🏢','🌳','📕','📓','🖊️','🖍️','✏️','▰','📏','👜','👓','📱','💻','📱','▭','🔑','🍾','☕','📄','📚','✂️','🧥','🌼','🧾','🧾','🪪','💳','📦','📦','🏭','📃','🛒','🛍️','🏷️','📦','🚚','🚉','🚌','🚏','📅','🩺','💊','🛒','🥐','🏦','✉️','🧀','🥖','🍎','🍞','🥚','💧','🚗','🚲','🏠','📅','🗓️','☀️']))
EMOJIS.update(dict(zip(['mirror','shower','toilet','sink','towel','soap','toothbrush','toothpaste','comb','dryer','knife','fork','spoon','plate','glass','pot','pan','bowl','kettle','toaster','coffee','broom','bucket','vacuum','pillow','blanket','dresser','curtain','printer','binder','papers','backpack'],['🪞','🚿','🚽','🚰','🧻','🧼','🪥','🪥','🪮','💨','🔪','🍴','🥄','🍽️','🥛','🍲','🍳','🥣','🫖','🍞','☕','🧹','🪣','🧹','🛏️','🛏️','🗄️','🪟','🖨️','🗂️','📄','🎒'])))
for w in words:
    w['emoji']=EMOJIS[w['illustration']]
    if w['word']=='Tür':
        w['exception']=True
        w['rule']='Sin regla: hay que memorizarla. Die Tür no tiene una terminación que prediga su artículo. Truco: «die Tür» abre la puerta. No es una excepción a -e: no termina en -e.'
    if w['word'] in ['Messer','Fenster','Zimmer']:
        w['exception']=True
        w['rule']='Sin regla: hay que memorizarla. Termina en -er, pero no es un nombre de persona ni una pista segura: '+w['articles'][0]+' '+w['word']+'.'
for cat in sorted(set(w['category'] for w in words)):
    (ROOT/f'data/nouns/{cat}.json').write_text(json.dumps([w for w in words if w['category']==cat],ensure_ascii=False,indent=2)+'\n',encoding='utf-8')

VERBS='''wohnen|vivir|wohne,wohnst,wohnt,wohnen,wohnt,wohnen|regular
kommen|venir|komme,kommst,kommt,kommen,kommt,kommen|regular
machen|hacer|mache,machst,macht,machen,macht,machen|regular
lernen|aprender|lerne,lernst,lernt,lernen,lernt,lernen|regular
arbeiten|trabajar|arbeite,arbeitest,arbeitet,arbeiten,arbeitet,arbeiten|extra-e
heißen|llamarse|heiße,heißt,heißt,heißen,heißt,heißen|sibilante
sein|ser; estar|bin,bist,ist,sind,seid,sind|irregular
haben|tener|habe,hast,hat,haben,habt,haben|irregular
sprechen|hablar|spreche,sprichst,spricht,sprechen,sprecht,sprechen|e-i
essen|comer|esse,isst,isst,essen,esst,essen|e-i
lesen|leer|lese,liest,liest,lesen,lest,lesen|e-ie
sehen|ver|sehe,siehst,sieht,sehen,seht,sehen|e-ie
fahren|ir en vehículo|fahre,fährst,fährt,fahren,fahrt,fahren|a-ä
schlafen|dormir|schlafe,schläfst,schläft,schlafen,schlaft,schlafen|a-ä
nehmen|tomar|nehme,nimmst,nimmt,nehmen,nehmt,nehmen|nehmen
laufen|correr|laufe,läufst,läuft,laufen,lauft,laufen|au-äu
tragen|llevar|trage,trägst,trägt,tragen,tragt,tragen|a-ä
waschen|lavar|wasche,wäschst,wäscht,waschen,wascht,waschen|a-ä
tanzen|bailar|tanze,tanzt,tanzt,tanzen,tanzt,tanzen|sibilante'''
(ROOT/'data/verbs').mkdir(exist_ok=True)
(ROOT/'data/verbs/presente.json').write_text(json.dumps([dict(id=a,translation=b,forms=c.split(','),ruleId=d) for a,b,c,d in [l.split('|') for l in VERBS.splitlines()]],ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
