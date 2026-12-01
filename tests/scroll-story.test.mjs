import test from 'node:test';
import assert from 'node:assert/strict';
import {readFileSync} from 'node:fs';
const read=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
test('home replaces competing scroll and pointer animation systems',()=>{
 for(const file of ['src/page.html','index.html']){
  const html=read(file);
  assert.match(html,/assets\/js\/editorial\.js/);
  assert.doesNotMatch(html,/scroll-scene\.js|main\.js|portrait\.js|v4\.js|motion\.js/);
  assert.doesNotMatch(html,/story-sticky|story-track|importmap/);
 }
 const js=read('assets/js/editorial.js');
 assert.match(js,/IntersectionObserver/);
 assert.doesNotMatch(js,/scrollY|setInterval|mousemove|WebGLRenderer/);
});
test('workflow exposes five accessible stages and three scenarios',()=>{
 const html=read('index.html');
 assert.equal((html.match(/data-node="\d"/g)||[]).length,5);
 assert.equal((html.match(/data-workflow="/g)||[]).length,3);
 assert.match(html,/aria-label="Choose a workflow"/);
 assert.match(html,/id="workflow-status"[^>]*role="status"/);
});
test('human review and lifecycle cleanup remain part of the demo',()=>{
 const js=read('assets/js/editorial.js');
 assert.match(js,/Approve in demo/);
 assert.match(js,/visibilitychange/);
 assert.match(js,/pagehide/);
 assert.match(js,/prefers-reduced-motion: reduce/);
 assert.match(js,/No external actions were performed/);
});
