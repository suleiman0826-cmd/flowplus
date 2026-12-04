import sys, json
lib=open(sys.argv[1]).read().replace('</script','<\\/script')
conf=json.load(open(sys.argv[2]))
out=sys.argv[3]
css=open('out.css').read(); js=open('app.js').read().replace('</script','<\\/script')
icon="data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 32 32'%3E%3Crect width='32' height='32' rx='9' fill='%230062E3'/%3E%3Cpolyline points='5,17 10,17 13,9 18,24 21,15 27,15' fill='none' stroke='%23fff' stroke-width='2.8' stroke-linecap='round' stroke-linejoin='round'/%3E%3C/svg%3E"
html=f'''<!DOCTYPE html>
<html lang="ru"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width, initial-scale=1, viewport-fit=cover">
<title>FlowPulse · Kaizen</title>
<link rel="icon" href="{icon}">
<meta name="theme-color" content="#05203C">
<style>{css}
body{{margin:0;background:#F8FAFC}}</style></head>
<body><div id="root"><div style="padding:40px;font:14px system-ui;color:#475569">Загрузка FlowPulse…</div></div>
<script>window.FP_SUPABASE={json.dumps(conf)};window.FP_APP=true;</script>
<script>{lib}</script>
<script>{js}</script></body></html>'''
open(out,'w').write(html); print(out, len(html))
