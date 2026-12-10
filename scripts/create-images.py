"""SVG geométricos originales, sin imágenes ni tipografía externas."""
import json, pathlib, struct, zlib
ROOT=pathlib.Path(__file__).resolve().parents[1]
def rect(x,y,w,h,r=6,fill='#d1c9bb'): return f'<rect x="{x}" y="{y}" width="{w}" height="{h}" rx="{r}" fill="{fill}"/>'
def line(x,y,a,b): return f'<path d="M{x} {y}L{a} {b}" fill="none"/>'
def circle(x,y,r,fill='#d1c9bb'): return f'<circle cx="{x}" cy="{y}" r="{r}" fill="{fill}"/>'
def path(d,fill='#d1c9bb'): return f'<path d="{d}" fill="{fill}"/>'
def book(extra=''): return rect(68,45,104,143)+line(83,46,83,187)+extra
def shop(extra): return rect(45,76,150,117)+rect(93,126,37,67,0,'#faf8f3')+path('M38 78L55 52H185L202 78Z')+extra
def paper(extra): return path('M76 37H163L181 57V199H76Z','#faf8f3')+extra
shapes={
'table':rect(40,84,160,20)+rect(52,104,12,86)+rect(176,104,12,86),
'chair':rect(75,41,90,78)+rect(65,118,110,18)+line(80,136,75,195)+line(160,136,165,195),
'armchair':rect(65,58,110,106,22)+rect(48,103,30,73,12)+rect(162,103,30,73,12)+rect(78,128,84,40)+line(72,176,72,192)+line(168,176,168,192),
'wardrobe':rect(56,36,128,166)+line(120,39,120,199)+line(109,108,109,131)+line(131,108,131,131),
'fridge':rect(69,29,102,181)+line(71,88,169,88)+line(153,48,153,69)+line(153,106,153,133),
'stove':rect(55,56,130,145)+rect(70,107,100,73)+circle(80,72,9)+circle(120,72,9)+circle(160,72,9)+line(82,122,158,122),
'sofa':rect(38,67,164,92,20)+rect(28,114,30,68,12)+rect(182,114,30,68,12)+rect(58,126,124,51)+line(120,129,120,174)+line(49,182,49,194)+line(191,182,191,194),
'bed':rect(41,58,158,136)+rect(53,71,61,36,10,'#faf8f3')+rect(125,71,61,36,10,'#faf8f3')+rect(42,112,156,76)+line(42,194,42,207)+line(198,194,198,207),
'shelf':rect(48,35,144,167)+line(52,87,188,87)+line(52,144,188,144)+rect(62,51,15,34,1)+rect(82,43,20,42,1)+rect(139,107,28,34,2),
'picture':rect(44,49,152,139,1)+rect(56,61,128,115,1,'#faf8f3')+circle(148,90,16)+path('M58 166L98 113L129 146L147 130L182 166Z'),
'window':rect(53,43,134,157,1)+rect(63,53,114,137,0,'#faf8f3')+line(120,54,120,189)+line(64,120,176,120)+line(43,201,197,201),
'lamp':path('M83 47H157L182 126H58Z')+line(120,127,120,192)+rect(83,192,74,13),
'door':rect(65,32,110,177,1)+rect(75,43,90,164,1)+circle(148,129,5),
'clock':circle(120,120,78,'#faf8f3')+line(120,67,120,121)+line(120,121,158,141)+circle(120,120,5),
'dishwasher':rect(57,36,126,167)+line(59,76,181,76)+rect(74,49,49,10)+rect(69,95,102,92,0,'#faf8f3')+line(74,151,166,151)+circle(94,135,17)+circle(143,135,17)+line(75,177,165,177),
'microwave':rect(30,65,180,112)+rect(43,80,123,81,4,'#faf8f3')+circle(188,109,9)+line(182,135,193,135),
'washer':rect(55,36,130,169)+line(57,76,183,76)+circle(120,136,43,'#faf8f3')+circle(120,136,31)+rect(70,50,45,9)+circle(163,55,7),
'rug':path('M66 51L194 69L174 191L46 173Z')+path('M79 70L176 83L162 173L65 160Z','#faf8f3')+line(49,178,42,190)+line(69,181,62,193)+line(168,47,169,60),
'tv':rect(35,55,170,113)+rect(45,65,150,93,2,'#9b968e')+line(105,170,92,195)+line(135,170,148,195)+line(83,195,157,195),
'apartment':rect(52,32,136,176)+rect(104,158,32,50,0,'#faf8f3')+''.join(rect(x,y,28,29,1,'#faf8f3') for y in [51,100] for x in [72,140]),
'kitchen':rect(35,94,170,103)+line(35,110,205,110)+line(88,111,88,195)+line(147,111,147,195)+rect(50,119,24,44)+path('M143 94V67Q143 48 162 48Q178 48 178 63','none')+rect(120,89,70,10),
'bath':path('M35 103H205L188 170Q120 197 52 170Z')+line(63,182,63,198)+line(176,182,176,198)+path('M61 102V61Q61 44 79 44Q94 44 94 61','none'),
'room':path('M43 55H197V192H43Z','#faf8f3')+path('M43 55L78 80H162L197 55M78 80V162L43 192M162 80V162L197 192M78 162H162','none')+rect(97,100,46,37,0),
'balcony':rect(63,30,114,137,0,'#faf8f3')+line(120,33,120,135)+rect(38,130,164,65,1)+''.join(line(x,133,x,193) for x in [60,85,110,135,160,185])+rect(30,196,180,12),
'garden':path('M36 172Q116 150 204 173V199H36Z')+line(74,172,74,99)+circle(74,78,35)+line(161,170,161,134)+circle(161,115,22)+path('M100 185L123 163L148 185Z','#faf8f3'),
'book':book(), 'dictionary':book(rect(107,73,40,74,2,'#faf8f3')+line(116,84,138,84)+line(116,98,138,98)+line(116,112,138,112)),
'notebook':rect(70,40,108,160)+''.join(circle(73,y,4,'#faf8f3') for y in range(56,192,22))+line(88,41,88,198),
'pen':path('M68 181L83 143L158 44L176 58L101 158Z')+line(83,143,101,158)+path('M158 44L168 31L186 45L176 58Z')+line(169,67,185,79)+line(185,79,159,113),
'marker':path('M68 183L91 136L158 45L184 64L116 156Z')+line(91,136,116,156)+path('M158 45L168 31L194 50L184 64Z'),
'pencil':path('M62 192L78 143L163 33L184 50L99 159Z')+line(78,143,99,159)+line(88,149,173,41)+path('M62 192L68 173L77 180Z','#49443f'),
'eraser':path('M48 143L111 64H171L196 98L131 177H73Z')+path('M48 143L78 105L162 140L131 177H73Z','#faf8f3'),
'ruler':path('M39 163L171 50L197 81L65 194Z')+''.join(line(60+i*15,146-i*13,68+i*15,155-i*13) for i in range(8)),
'bag':rect(53,83,134,117,18)+path('M85 83V59Q120 20 155 59V83','none')+rect(74,126,92,50),
'glasses':circle(70,132,34,'#faf8f3')+circle(170,132,34,'#faf8f3')+path('M104 126Q120 110 136 126M36 123L53 79H75M204 123L187 79H165','none'),
'phone':rect(76,29,88,181,14)+rect(85,49,70,135,3,'#faf8f3')+circle(120,197,4),
'laptop':rect(48,47,144,105)+rect(59,58,122,82,1,'#faf8f3')+path('M48 153L26 188H214L192 153Z')+line(99,177,141,177),
'tablet':rect(48,38,144,167,12)+rect(59,49,122,133,2,'#faf8f3')+circle(120,193,4),
'board':rect(30,48,180,117,2)+line(120,167,120,199)+line(120,167,77,202)+line(120,167,163,202)+rect(39,156,162,9),
'key':circle(85,83,34)+circle(85,83,12,'#faf8f3')+path('M106 108L180 182L195 167L180 152L170 162L155 147L165 137L139 111Z'),
'bottle':path('M103 35H137V70Q158 86 158 109V197H82V109Q82 86 103 70Z')+rect(101,30,38,12)+rect(83,116,74,48,1,'#faf8f3'),
'cup':path('M60 70H160V160Q110 200 60 160Z')+path('M160 85H183Q211 124 160 145','none')+line(47,194,181,194),
'note':path('M58 46H186V157L151 196H58Z','#faf8f3')+path('M151 196V157H186Z'),
'scissors':circle(70,173,25,'#faf8f3')+circle(170,173,25,'#faf8f3')+path('M83 153L158 44L137 123L157 152M157 153L82 44L103 123L83 152','none')+circle(120,121,6),
'jacket':path('M88 41L57 62L29 137L56 150L74 111V201H166V111L184 150L211 137L183 62L152 41L120 65Z')+line(120,65,120,199)+path('M87 41L101 83L120 65L139 83L153 41','none')+rect(81,137,25,30,0)+rect(134,137,25,30,0),
'flower':line(120,109,120,198)+path('M120 159Q60 115 69 162Q91 188 120 175Z')+''.join(circle(x,y,21,'#ddd6cb') for x,y in [(120,55),(93,76),(103,107),(137,107),(148,76)])+circle(120,82,18),
'register':rect(47,147,146,52)+path('M60 146L75 95H168L181 146Z')+rect(92,45,81,43)+line(132,88,132,96)+rect(101,54,63,23,1,'#faf8f3')+''.join(circle(x,y,4) for x in [88,115,142] for y in [112,130])+line(67,175,174,175),
'receipt':path('M78 35H164V203L154 192L143 203L132 192L121 203L110 192L99 203L88 192L78 203Z','#faf8f3')+''.join(line(91,y,150,y) for y in [64,86,108,152,173]),
'idcard':rect(31,68,178,113)+rect(46,86,51,68,3,'#faf8f3')+circle(71,113,13)+line(112,98,188,98)+line(112,118,188,118)+line(112,138,167,138),
'card':rect(33,67,174,112)+rect(34,90,172,20,0,'#49443f')+rect(52,135,25,20,2,'#faf8f3'),
'parcel':rect(47,60,146,127,1)+rect(105,61,28,126,0,'#faf8f3')+rect(145,91,32,37,0,'#faf8f3')+line(49,88,103,88),
'box':path('M62 91L120 64L178 91V176L120 204L62 176Z')+path('M62 91L33 66L92 39L120 64L148 39L207 66L178 91L120 119Z','#e7e1d7')+line(120,120,120,204),
'warehouse':path('M37 78L120 35L203 78V199H37Z')+rect(67,107,106,91,1,'#faf8f3')+line(68,129,172,129)+line(68,151,172,151)+line(68,173,172,173),
'invoice':paper(''.join(line(91,y,162,y) for y in [75,95,115,153,176])+line(136,68,136,183)),
'customer':path('M43 71H63L85 153H177L198 91H70','none')+circle(99,180,13)+circle(168,180,13)+path('M91 125L117 99L145 125L171 100','none'),
'paperbag':path('M63 66H177L191 203H49Z')+path('M90 69V50Q120 22 150 50V69','none')+path('M51 201L71 178L64 80','none'),
'tag':path('M45 115L119 42H193V116L119 190Z')+circle(169,67,9,'#faf8f3')+path('M174 61Q207 37 204 20','none'),
'goods':rect(40,104,70,87,1)+rect(115,132,83,59,1)+rect(122,63,65,63,1)+line(39,201,203,201),
'delivery':rect(31,84,114,90,1)+path('M145 109H181L211 142V174H145Z')+circle(72,181,18)+circle(176,181,18)+rect(155,119,24,25,0,'#faf8f3'),
'station':rect(35,77,170,120,1)+path('M30 78L120 33L210 78Z')+rect(92,111,56,86,20,'#faf8f3')+line(101,180,87,209)+line(139,180,153,209)+circle(120,136,11),
'bus':rect(31,74,178,100,16)+rect(44,87,140,43,2,'#faf8f3')+line(81,88,81,129)+line(121,88,121,129)+line(162,88,162,129)+circle(72,177,20)+circle(171,177,20),
'stop':line(95,65,95,205)+circle(95,57,31,'#faf8f3')+rect(131,128,69,12)+line(139,140,139,177)+line(190,140,190,177)+path('M124 112V81H206V112','none'),
'calendar':rect(48,50,144,148)+line(49,89,191,89)+line(83,37,83,63)+line(156,37,156,63)+circle(120,141,23,'#faf8f3')+line(111,142,118,149)+line(118,149,133,132),
'doctor':path('M64 46V99Q64 157 120 157Q176 157 176 99V46M120 157V185Q139 215 167 190','none')+circle(176,178,16)+circle(64,45,6)+circle(176,45,6),
'pharmacy':shop(rect(108,43,24,40,1,'#faf8f3')+rect(99,53,42,20,1,'#faf8f3')),
'market':shop(rect(54,128,30,34,1,'#faf8f3')+rect(145,128,30,34,1,'#faf8f3')+path('M60 96H75L84 115H113L121 96','none')),
'bakery':shop(path('M79 98Q118 58 160 98Q118 129 79 98Z','#faf8f3')+line(105,84,111,101)+line(129,82,135,101)),
'bank':path('M30 82L120 33L210 82Z')+rect(36,192,168,15,1)+''.join(rect(x,91,21,99,1) for x in [51,109,167]),
'post':shop(rect(72,90,96,55,2,'#faf8f3')+path('M74 93L120 122L166 93','none')),
'cheese':path('M45 115L146 58L201 128V185L45 173Z')+path('M45 115L201 128','none')+circle(90,145,10,'#faf8f3')+circle(156,157,12,'#faf8f3')+circle(146,98,8,'#faf8f3'),
'roll':path('M40 143Q39 60 120 60Q201 60 200 143Q180 194 120 186Q59 193 40 143Z')+path('M78 90L109 129L142 84M109 129L135 157','none'),
'apple':path('M120 79Q168 48 187 97Q208 139 164 192Q142 212 120 193Q95 213 73 190Q30 135 54 94Q75 49 120 79Z')+path('M120 79Q114 41 139 31M130 57Q147 24 174 47Q158 70 130 57Z'),
'bread':path('M47 176V104Q41 58 83 63Q116 39 143 61Q192 49 192 102V176Q120 202 47 176Z')+path('M78 86L78 129M114 76L114 119M151 83L151 126','none'),
'egg':path('M120 35Q176 69 178 143Q171 200 120 204Q69 200 62 143Q64 69 120 35Z','#faf8f3'),
'water':path('M120 31Q92 82 70 113Q37 184 120 208Q203 184 170 113Q148 82 120 31Z','#e1ded7')+path('M79 147Q77 177 106 184','none'),
'car':path('M35 131L62 112L83 72H157L179 112L205 131V174H35Z')+path('M76 111L91 83H149L165 111Z','#faf8f3')+circle(72,176,19)+circle(170,176,19),
'bike':circle(61,155,39,'#faf8f3')+circle(180,155,39,'#faf8f3')+path('M61 155L96 95L131 155H61M131 155L157 88L180 155M85 93H111M145 72H163L157 88','none'),
'house':path('M47 101L120 37L193 101V203H47Z')+path('M32 105L120 28L208 105','none')+rect(104,140,35,63,0,'#faf8f3')+rect(65,113,25,33,0,'#faf8f3'),
'day':rect(58,56,124,133)+line(58,91,182,91)+circle(120,140,26,'#faf8f3')+''.join(line(x,40,x,67) for x in [87,151]),
'month':rect(49,50,142,144)+line(49,88,191,88)+''.join(circle(x,y,4) for x in [75,105,135,165] for y in [112,142,172])+line(84,38,84,62)+line(157,38,157,62),
'sun':circle(120,120,44,'#e1d8c8')+''.join(line(*a) for a in [(120,31,120,61),(120,179,120,209),(31,120,61,120),(179,120,209,120),(55,55,76,76),(164,164,185,185),(55,185,76,164),(164,76,185,55)])
}
shapes.update({
'mirror':rect(61,30,118,176,35)+rect(72,41,96,154,29,'#faf8f3')+line(91,124,145,67),
'shower':path('M72 201V61Q72 31 109 31H142V60','none')+path('M120 63Q141 42 162 63Z')+''.join(line(x,85,x-5,135) for x in [125,143,161]),
'toilet':rect(112,35,73,91)+path('M52 119H185Q185 167 140 172V201H90V162Q52 152 52 119Z')+line(129,56,157,56),
'sink':path('M42 110H198Q189 170 120 173Q51 170 42 110Z')+path('M120 109V61Q122 34 151 52V67M120 173V204','none'),
'towel':rect(54,50,133,141)+rect(42,43,157,11)+line(69,167,174,167)+line(69,179,174,179),
'soap':rect(60,117,127,68,24)+circle(91,79,20,'#faf8f3')+circle(148,52,15,'#faf8f3')+circle(161,96,11,'#faf8f3'),
'toothbrush':rect(106,86,20,116,8)+rect(105,33,30,53,6)+''.join(line(92,y,110,y) for y in [40,50,60,70,80]),
'toothpaste':path('M86 46H155L147 173H94Z')+rect(101,173,38,26)+line(90,65,152,65)+rect(97,91,47,45),
'comb':rect(45,76,151,35)+''.join(line(x,111,x,166) for x in range(52,192,14)),
'dryer':path('M45 71H145Q190 72 187 107Q184 143 139 142H47Z')+path('M119 143L149 197H174L155 141Z')+line(63,83,63,131),
'knife':path('M120 34Q56 93 105 145V203H131V34Z'),
'fork':path('M88 34V96Q87 125 120 125Q153 125 152 96V34M109 34V89M131 34V89M120 125V201','none'),
'spoon':path('M120 123Q67 109 90 55Q120 9 150 55Q173 109 120 123V202','none'),
'plate':circle(120,120,81,'#faf8f3')+circle(120,120,62,'#faf8f3'),
'glass':path('M69 45H171L154 202H86Z','#faf8f3')+line(79,125,161,125),
'pot':rect(54,81,132,108,13)+line(43,75,197,75)+rect(105,55,30,18)+path('M54 102H33V141H54M186 102H207V141H186','none'),
'pan':path('M44 97H161Q161 160 102 160Q44 160 44 97Z')+path('M161 112L207 83L216 99L163 131Z'),
'bowl':path('M39 85H201Q197 184 120 184Q43 184 39 85Z')+line(44,100,196,100),
'kettle':path('M83 64H151L180 182H63L74 111L44 77L83 91Z')+path('M155 88Q215 77 192 155L172 156','none')+rect(96,48,42,15),
'toaster':rect(48,85,144,107,24)+path('M71 86V66Q83 43 99 57Q119 40 136 57Q156 45 169 66V86Z')+line(67,160,169,160),
'coffee':rect(63,37,115,157)+rect(76,99,88,81,1,'#faf8f3')+path('M88 129H139V158Q113 183 88 158Z')+path('M139 134Q172 137 139 151','none')+line(113,81,113,102),
'broom':line(142,31,104,144)+path('M85 135L128 147L146 199L48 172Z')+line(83,156,71,179)+line(104,161,94,186),
'bucket':path('M57 89H183L169 199H71Z')+path('M72 89V65Q120 17 168 65V89','none'),
'vacuum':rect(55,136,104,60,24)+circle(83,192,13)+path('M154 156Q207 96 165 66L128 45M128 45L85 110','none')+rect(59,109,54,13),
'pillow':path('M45 68Q120 90 195 68Q176 121 195 174Q120 152 45 174Q64 121 45 68Z')+path('M62 88Q120 102 178 88','none'),
'blanket':path('M61 37H182V194H61Z')+rect(53,38,130,38)+''.join(line(x,194,x,207) for x in range(68,180,15))+line(65,118,178,118),
'dresser':rect(52,55,136,137)+''.join(rect(63,y,114,32,1,'#faf8f3')+line(109,y+16,131,y+16) for y in [64,105,146])+line(66,193,66,206)+line(174,193,174,206),
'curtain':line(37,36,203,36)+path('M47 40H112L83 159L48 202Z')+path('M128 40H193V202L157 159Z')+line(63,166,83,166)+line(157,166,177,166),
'printer':rect(43,89,154,92)+rect(70,37,100,69,1,'#faf8f3')+rect(69,144,103,63,1,'#faf8f3')+line(82,163,158,163)+line(82,180,158,180),
'binder':rect(68,40,107,162)+rect(68,40,25,162)+circle(80,169,6,'#faf8f3')+rect(111,66,46,74,1,'#faf8f3'),
'papers':rect(55,60,120,147,1)+rect(66,47,120,147,1)+rect(77,34,120,147,1,'#faf8f3'),
'backpack':rect(64,65,113,137,28)+path('M92 65V48Q120 25 148 48V65M64 89Q31 103 47 176M177 89Q210 103 194 176','none')+rect(80,126,81,56,14)
})
folder=ROOT/'images'; folder.mkdir(exist_ok=True)
words=[w for f in (ROOT/'data/nouns').glob('*.json') for w in json.loads(f.read_text(encoding='utf-8'))]
for w in words:
    svg=f'<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 240 240" width="240" height="240"><g stroke="#49443f" stroke-width="4" stroke-linecap="round" stroke-linejoin="round">{shapes[w["illustration"]]}</g></svg>\n'
    (ROOT/w['image']).write_text(svg,encoding='utf-8')
icon='<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 512 512"><rect width="512" height="512" rx="110" fill="#f7f5ef"/><rect x="94" y="91" width="324" height="330" rx="42" fill="#202d39"/><path d="M160 199L202 129L244 199Z" fill="#acc7f5"/><rect x="276" y="137" width="75" height="67" rx="3" fill="#b5dcc6"/><circle cx="256" cy="307" r="58" fill="#f1b6b9"/></svg>'
(folder/'icon.svg').write_text(icon,encoding='utf-8')
# Iconos PNG independientes: dibujo raster de las mismas tres formas.
def png(size):
    rows=[]
    for y in range(size):
        row=bytearray([0])
        for x in range(size):
            a,b=x*512/size,y*512/size; c=(247,245,239)
            if 94<a<418 and 91<b<421: c=(32,45,57)
            if 129<b<199 and abs(a-202)<(b-129)*0.6: c=(172,199,245)
            if 276<a<351 and 137<b<204: c=(181,220,198)
            if (a-256)**2+(b-307)**2<58**2: c=(241,182,185)
            row.extend(c)
        rows.append(row)
    def chunk(t,d): return struct.pack('!I',len(d))+t+d+struct.pack('!I',zlib.crc32(t+d)&0xffffffff)
    return b'\x89PNG\r\n\x1a\n'+chunk(b'IHDR',struct.pack('!2I5B',size,size,8,2,0,0,0))+chunk(b'IDAT',zlib.compress(b''.join(rows)))+chunk(b'IEND',b'')
for size in [180,192,512]: (folder/f'icon-{size}.png').write_bytes(png(size))
