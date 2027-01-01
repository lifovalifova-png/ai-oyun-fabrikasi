# Canlı sürümü üretir: prototipten deneme panelini çıkarır. python3 yayin.py <prototip> <çıktı> "<sürüm · tarih>"
import sys,re
s=open(sys.argv[1],encoding='utf-8').read()
a=s.index("<script>// Prototip: teknikleri"); b=s.index("</script>",a)+9; s=s[:a]+s[b:].lstrip("\n")
s,n=re.subn(r'const SURUM = "[^"]+"','const SURUM = "%s"'%sys.argv[3],s); assert n==1
assert "tkPanel" not in s and "tkDugme" not in s
open(sys.argv[2],'w',encoding='utf-8').write(s); print("tamam",len(s))
