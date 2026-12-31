import sys,re
for l in sys.stdin:
    l=l.rstrip(); m=re.match(r'   (b\d+)\((\d+)\) kara (\S+) deniz (\S+) kalanAltın (\d+)',l)
    if m: print(f' {m[1]}:{float(m[3])+float(m[4]):.0f}/{int(m[5])//100/10}k',end='')
    elif 'kale sev' in l: pass
    else: print('\n'+l,end='')
print()
