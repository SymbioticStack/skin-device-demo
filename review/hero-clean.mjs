import {readFile, writeFile} from 'node:fs/promises';
import {join} from 'node:path';

const root=process.argv[2];
if(!root) throw new Error('Provide the unpacked v25 demo directory');
async function edit(file,transform){const p=join(root,file);await writeFile(p,transform(await readFile(p,'utf8')));}
function once(text,match,replacement=''){
 if(text.split(match).length!==2)throw new Error(`Unexpected v25 source: ${String(match)}`);
 return text.replace(match,replacement);
}
await edit('motion/template.mjs',s=>once(once(once(s,
 /\s*<span class="scene-number" aria-hidden="true">01 \/ 04<\/span>/),
 'class="motion-toggle"','class="motion-toggle sd-quiet-pause"'),
 'class="gallery-play"','class="gallery-play sd-quiet-pause"'));
await edit('motion/controller.mjs',s=>once(once(s,
 "const sceneNumber = hero.querySelector('.scene-number');\n"),
 '    sceneNumber.textContent = `0${dominant + 1} / 04`;\n'));
await edit('motion/hero-ui.mjs',s=>once(once(s,
 "  const sceneNumber = interfaceLayer.querySelector('.scene-number');\n"),
 '      sceneNumber.textContent = `0${current + 1} / 04`;\n'));
await edit('assets/site.css',s=>s+`

/* No pause badge in the composition. Keep a working Tab/assistive control. */
body .sd-motion-home .sd-quiet-pause:not([hidden]):not(:focus-visible) {
  position:absolute!important; inline-size:1px!important; block-size:1px!important;
  min-inline-size:0!important; min-block-size:0!important; padding:0!important;
  margin:0!important; border:0!important; overflow:hidden!important;
  clip-path:inset(50%)!important; white-space:nowrap!important; pointer-events:none!important;
}
`);
