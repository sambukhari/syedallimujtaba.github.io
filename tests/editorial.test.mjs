import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync,existsSync} from 'node:fs';
import {renderProjectVisual} from '../scripts/project-visuals.mjs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('home feature links resolve and the complete collection stays discoverable',()=>{
 const html=read('index.html');
 const links=[...html.matchAll(/href="(projects\/[^"#]+)"/g)].map(m=>m[1]);
 assert.equal(new Set(links).size,4);
 for(const link of links)assert.ok(existsSync(new URL('../'+link+'index.html',import.meta.url)),link);
 const directory=read('projects/index.html');
 for(const link of links)assert.ok(directory.includes('href="'+link.replace('projects/','')+'"'));
 for(const p of JSON.parse(read('assets/data/projects.json')))assert.ok(directory.includes(p.repo));
});
test('project visualization escapes supplied titles and modules',()=>{
 const html=renderProjectVisual({slug:'safe-id',title:'<script>bad()</script>',category:'Web platforms',modules:[{title:'<img onerror="bad()">'}]});
 assert.doesNotMatch(html,/<script>|<img onerror/);
 assert.match(html,/&lt;script&gt;/);
 assert.match(html,/&lt;img onerror=&quot;/);
});
test('directory has distinct domain presentations rather than repeated covers',()=>{
 const html=read('projects/index.html');
 for(const kind of ['mobile','research','commerce','platform','sports','calendar','code'])assert.ok(html.includes('visual-'+kind),kind);
 assert.doesNotMatch(html,/Module 0|Module 1/);
});
test('tenant preview excludes proposed features and research preview excludes unsupported modules',()=>{
 const html=read('index.html');
 assert.doesNotMatch(html,/User Management|KYC|HR Management/);
 assert.match(html,/Tenant Access/);
 assert.match(html,/Repair Tracking/);
});
