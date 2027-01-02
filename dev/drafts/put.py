import re
s=open('/home/claude/pre2/before.html').read();F=open('/home/claude/pre2/fig.js').read();C=open('/home/claude/pre2/css.txt').read()
def rep(a,b,n=1):
    global s;assert s.count(a)==n,(a[:60],s.count(a));s=s.replace(a,b)
a="for(const k in RS2){const flat=VIZ[k];VIZ[k]=()=>REAL()?RS2[k]():flat()}\n"
rep(a,a+F)
# shared gradients and the scale texture
g="${r('U','cx=\".62\" cy=\".4\" r=\".62\"',[[0,'#fffaf0'],[.5,'#dfd6c3'],[.85,'#a0978a'],[1,'#62606a']])}</defs>"
n="""${l('Py',y,[[0,K,.3],[.55,K,0],[.8,'#e0a050',.22],[1,'#e08a3a',.38]])}${l('Pk',y,[[0,'#7d9a4e'],[.45,'#587a3a'],[1,'#2f4a26']])}${l('Ph','x1="0" y1="0" x2="1" y2="-.3"',[[0,'#8a7350'],[.5,'#e6d6b0'],[1,'#fbf4de']])}${l('Pf','x1="0" y1="0" x2=".6" y2="1"',[[0,'#d98a35'],[.5,'#b8622a'],[1,'#6d3a1d']])}${l('Pg',y,[[0,'#7a5836'],[.25,'#5d4028'],[1,'#2c1d12']])}${r('Pe','',[[0,'#ffb347',.75],[.4,'#ff7a2a',.3],[1,'#ff5a1a',0]])}<pattern id="rlPs" width="6.800" height="6" patternUnits="userSpaceOnUse"><g fill="none" stroke="#16240f" stroke-opacity=".45" stroke-width=".6"><ellipse cx="1.700" cy="1.500" rx="1.300" ry="1.050"/><ellipse cx="5.100" cy="1.700" rx="1.350" ry="1"/><ellipse cx="0" cy="4.500" rx="1.300" ry="1"/><ellipse cx="3.400" cy="4.600" rx="1.350" ry="1.050"/><ellipse cx="6.800" cy="4.500" rx="1.300" ry="1"/></g></pattern></defs>"""
rep(g,g[:-7]+n)
# css after the last flat Prehistoric rule
m=re.search(r"\n\.v-pixel\.m-drift \.hero\{[^\n]*\n",s);s=s[:m.end()]+C+s[m.end():]
# goal passed: round lava drops and petals
rep(" volcano:()=>[[-52,-14],"," volcano:()=>REAL()?[[-52,-14],[-34,-34],[-12,-44],[14,-42],[36,-30],[54,-12]].map(([x,y],i)=>`<g class=\"o-er\" style=\"--x:${x}px;--y:${y}px;--i:${i}\"><circle cx=\"100\" cy=\"50\" r=\"${4+i%3}\" fill=\"${i%2?'#ffc24a':'#ff6a2a'}\"/><circle cx=\"100\" cy=\"50\" r=\"${4+i%3}\" fill=\"url(#rlL)\" opacity=\".7\"/></g>`).join(''):[[-52,-14],")
rep(" fern:()=>`<g class=\"o-fw\">"," fern:()=>REAL()?`<g class=\"o-fw\">${[0,72,144,216,288].map(a=>`<g transform=\"rotate(${a} 100 17)\"><ellipse cx=\"100\" cy=\"8.500\" rx=\"5.400\" ry=\"8\" fill=\"${DC.a}\"/><ellipse cx=\"100\" cy=\"8.500\" rx=\"5.400\" ry=\"8\" fill=\"url(#rlV)\" opacity=\".7\"/></g>`).join('')}<circle cx=\"100\" cy=\"17\" r=\"4.600\" fill=\"#fff0b8\"/><circle cx=\"100\" cy=\"17\" r=\"4.600\" fill=\"url(#rlL)\" opacity=\".7\"/></g>`:`<g class=\"o-fw\">")
# expenses gauge
rep('''height="14" fill="${on?col:bg}" shape-rendering="crispEdges"/>`''','''height="14" ${rl?'rx="3.500"':'shape-rendering="crispEdges"'} fill="${on?col:bg}"/>${rl?`<rect x="${f1(x-7)}" y="${f1(y-7)}" width="14" height="14" rx="3.500" fill="url(#rl${on?'L':'W'})" opacity="${on?.8:.4}"/>`:''}`''')
# Darkroom background
D=open('/home/claude/pre/dark.js').read();i=D.index("'Lens rings':");j=D.index("\n 'Drying prints'");L=D[i:j]
i=s.index("'Contact sheet':(W,H)=>");j=s.index("\n 'Aperture':",i) if "\n 'Aperture':" in s[i:i+6000] else s.index("Aperture:(W,H)",i)
old=s[i:j];print(repr(old[-60:]),repr(s[j:j+40]));s=s[:i]+L+('\n  ' if not s[j]=='\n' else '')+s[j:]
rep("'Contact sheet':'Hoja de contactos'","'Lens rings':'Anillos del objetivo'")
rep("darkroom a contact sheet","darkroom a lens rings");rep("cuarto oscuro a hoja de contactos","cuarto oscuro a anillos del objetivo")
open('/home/claude/planner/index.html','w').write(s);print(len(s))
