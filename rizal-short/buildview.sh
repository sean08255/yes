python3 - <<'P'
s=open('rizal.js').read()
s=s.replace("import {Art,INK,draw","import {OrbitControls} from 'three/addons/controls/OrbitControls.js';\nimport {Art,INK,draw",1)
i=s.index("window.SHN=");s=s[:i]+"let comp,ink;\n"+open('viewer_part.js').read()
a="constructor(o,dyn=0,px=768,sc=1){";assert a in s;s=s.replace(a,a+"px=px*.75|0;",1)
a="c.at(x,y,z).set(q);return c";assert a in s;s=s.replace(a,"c.q0=q;c.bk=false;c.at(x,y,z).set(q);return c",1)
s=s.replace("import {LensBlur} from './look/lensblur';","")
open('viewer.js','w').write(s)
P
npx esbuild viewer.js --bundle --format=iife --outfile=site/viewer.js --log-level=warning
