import {readFileSync,existsSync} from 'node:fs';
import {resolve} from 'node:path';
import test from 'node:test';
import assert from 'node:assert/strict';
const get=p=>readFileSync(new URL('../'+p,import.meta.url),'utf8');
const h=get('experience/index.html');
test('home and directory link to first-hand client experience without changing source-backed project counts',()=>{
  assert.match(get('index.html'),/href="experience\/">Read client case studies/);
  assert.match(get('projects/index.html'),/href="\.\.\/experience\/">Client case studies/);
  assert.match(h,/first-hand accounts/i);
  assert.equal((h.match(/<article class="experience-card"/g)||[]).length,11);
  assert.match(h,/source repositories are no longer publicly accessible/);
});
test('all eleven experience jump links resolve and local assets exist',()=>{
  for(const m of h.matchAll(/<a href="#([^"]+)"/g))assert.ok(h.includes('id="'+m[1]+'"'),m[1]);
  for(const m of h.matchAll(/(?:href|src)="(\.\.\/[^"#?]+)"/g)){
    assert.ok(existsSync(resolve('experience',m[1])),m[1]);
  }
  assert.match(h,/First phase delivered. The subsequent production rollout is not verified/);
  assert.match(h,/wider project did not launch/);
  assert.doesNotMatch(h,/href="https:\/\/github\.com\/(?!sambukhari\/?")/);
});
test('client descriptions include confirmed complex workflows, not speculative project ownership',()=>{
  for(const word of ['stock reservations','Spreadsheet'.toLowerCase(),'carry-forward','overlapping occupancy','MQTT','Referral-tree','Swagger','Employee of the Year'])assert.ok(h.toLowerCase().includes(word.toLowerCase()),word);
  assert.match(h,/My official role was Technical Team Lead/);
});

test('leadership case study describes confirmed marketplace features instead of unsupported adoption counts',()=>{
  const caseHTML=h.match(/<article class="experience-card" id="leadership">[\s\S]*?<\/article>/)?.[0];
  assert.ok(caseHTML);
  assert.match(caseHTML,/cross-platform classifieds app and multi-city marketplace features/);
  assert.doesNotMatch(caseHTML,/10,000\+ users|100\+ cities|reached .* users/i);
});

test('charity case links to public site with verified collaborative contribution and no impact claims',()=>{
  const card=h.match(/<article class="experience-card" id="droplets">[\s\S]*?<\/article>/)?.[0];
  assert.ok(card);
  for(const feature of ['Collaborative delivery','Stripe integration','Content Studio','Arabic and English','https://droplets.charity/'])assert.ok(card.includes(feature),feature);
  assert.match(card,/no donation volumes, payment processing totals or humanitarian impact figures are claimed/);
  assert.doesNotMatch(card,/github\.com|\/content-studio/);
});
