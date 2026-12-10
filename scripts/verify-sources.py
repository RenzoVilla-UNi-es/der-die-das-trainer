"""Consulta pública opcional; conserva evidencia breve, nunca presupone verificación."""
import concurrent.futures, datetime, html, json, pathlib, re, urllib.request, urllib.parse
ROOT=pathlib.Path(__file__).resolve().parents[1]
words=[w for f in (ROOT/'data/nouns').glob('*.json') for w in json.loads(f.read_text(encoding='utf-8'))]
def plain(s): return re.sub(r'\s+',' ',html.unescape(re.sub('<[^>]+>',' ',s))).strip()
def check(w):
    result={'word':w['word'],'url':'https://de.wiktionary.org/wiki/'+urllib.parse.quote(w['word']),'consulted':'2026-12-10'}
    try:
        req=urllib.request.Request(result['url'],headers={'User-Agent':'Mozilla/5.0'})
        content=urllib.request.urlopen(req,timeout=18).read().decode('utf-8')
        rows=[plain(r) for r in re.findall(r'<tr\b.*?</tr>',content,re.S) if 'Nominativ' in r]
        result['nominative']=rows[:3]
        result['grammarMatched']=any(all(a+' '+w['word'] in row for a in w['articles']) and all(p in row for p in w['pluralForms']) for row in rows)
        spanish=[r for r in re.findall(r'<li\b[^>]*>.*?</li>',content,re.S) if re.search(r'>Spanisch</a>',r)]
        result['spanishExcerpt']=plain(spanish[0])[:250] if spanish else None
        result['status']='consulted' if rows else 'needs-review'
    except Exception as e: result.update(status='unavailable',error=str(e),grammarMatched=False)
    return result
with concurrent.futures.ThreadPoolExecutor(max_workers=3) as pool:
    report=list(pool.map(check,words))
(ROOT/'data/sources.json').write_text(json.dumps(report,ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
for w,r in zip(words,report): w['verification']['grammar']='source-matched' if r['grammarMatched'] else 'pending'
for cat in set(w['category'] for w in words):
    (ROOT/f'data/nouns/{cat}.json').write_text(json.dumps([w for w in words if w['category']==cat],ensure_ascii=False,indent=2)+'\n',encoding='utf-8')
print(json.dumps({'total':len(report),'matched':sum(r['grammarMatched'] for r in report),'pending':[r['word'] for r in report if not r['grammarMatched']]},ensure_ascii=False))
