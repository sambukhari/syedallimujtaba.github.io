import {resumePath} from '../scripts/site-shell.mjs';
import test from 'node:test';import assert from 'node:assert/strict';import {readFileSync,existsSync} from 'node:fs';
const root=new URL('../',import.meta.url),read=p=>readFileSync(new URL(p,root),'utf8'),html=read('index.html'),js=read('assets/js/main.js'),scene=read('assets/js/scene.js'),skills=JSON.parse(read('assets/data/skills.json')),sprite=read('assets/images/symbols.svg');
test('required sections and one h1',()=>{for(const id of ['home','work','stack','workflow','about','contact'])assert.ok(html.includes(`id="${id}"`));assert.equal((html.match(/<h1 /g)||[]).length,1);});
test('29 skill records and four featured emblems',()=>{assert.equal(skills.length,29);assert.equal(skills.filter(s=>s.featured).length,4);});
test('all skill symbols exist',()=>{for(const s of skills)assert.ok(sprite.includes(`id="${s.icon}"`),s.name);});
test('all generated references resolve to a symbol',()=>{for(const m of html.matchAll(/symbols.svg#([^" ]+)/g))assert.ok(sprite.includes(`id="${m[1]}"`),m[1]);});
test('all anchor destinations exist',()=>{for(const m of html.matchAll(/href="#([^"]+)"/g))assert.ok(html.includes(`id="${m[1]}"`),m[1]);});
test('portfolio résumé links resolve to one current PDF, including from nested pages',()=>{
 const current=new URL(resumePath,root);
 assert.ok(existsSync(current));
 for(const [page,minLinks] of [['index.html',2],['projects/index.html',1],['projects/priority-fix/index.html',1],['projects/ezead-marketplace/index.html',1]]){
  const links=[...read(page).matchAll(/href="([^"]*assets\/resume\/[^"]+\.pdf)"/g)];
  assert.ok(links.length>=minLinks,page);
  for(const [,href] of links)assert.equal(new URL(href,new URL(page,root)).href,current.href,page);
 }
 assert.deepEqual(readFileSync(new URL('assets/resume/Syed-Ali-Mujtaba-Tech-Lead-CV.pdf',root)),readFileSync(current),'Legacy direct PDF URL must retain the corrected contact details');
});
test('no unfilled template or fake links',()=>{assert.doesNotMatch(html,/{{[A-Z_]+}}|href="#"|example\.com/);});
test('contact offers direct mail and copy without claiming delivery',()=>{assert.match(html,/mailto:syedallimujtaba@gmail.com/);assert.match(html,/id="copy-email"/);assert.doesNotMatch(html,/Message sent successfully/);});
test('human review blocks the illustrative flow',()=>{assert.match(js,/awaitingReview/);assert.match(js,/Approve in demo/);});
test('single renderer for all slots',()=>{assert.equal((scene.match(/new THREE.WebGLRenderer/g)||[]).length,1);assert.match(scene,/setScissor/);});
test('genuine SVG extrusion and version pin',()=>{assert.match(scene,/SVGLoader.createShapes/);assert.match(scene,/THREE.ExtrudeGeometry/);assert.equal(JSON.parse(read('package.json')).dependencies.three,'0.180.0');});
test('motion, offscreen and lifecycle fallbacks',()=>{assert.match(js,/prefers-reduced-motion/);assert.match(scene,/rect.bottom<=0/);assert.match(scene,/webglcontextlost/);assert.match(scene,/pagehide/);});
test('no client secrets, analytics or localstorage',()=>{assert.doesNotMatch(js,/localStorage|api[_-]?key|gtag\(/i);});
test('home keeps four concise features linking to server-independent case pages',()=>{assert.equal((html.match(/class="selected-project"/g)||[]).length,4);assert.ok(existsSync(new URL('projects/priority-fix/index.html',root)));});
