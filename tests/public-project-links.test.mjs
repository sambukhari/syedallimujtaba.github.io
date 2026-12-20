import {readFileSync} from 'node:fs';
import test from 'node:test';
import assert from 'node:assert/strict';

const html=readFileSync(new URL('../index.html',import.meta.url),'utf8');
const works=html.match(/<section class="public-projects"[\s\S]*?<\/section>/)?.[0];

test('Selected Work groups 15 public destinations into seven project entries',()=>{
  assert.ok(works);
  assert.match(works,/aria-labelledby="project-links-title"/);
  assert.equal((works.match(/<article class="public-project">/g)||[]).length,7);
  const links=[...works.matchAll(/href="([^"]+)"/g)].map(x=>x[1].replaceAll('&amp;','&'));
  assert.equal(links.length,15);
  assert.equal(new Set(links).size,15);
  assert.ok(links.every(x=>new URL(x).protocol==='https:'));
  for(const [slug,ios,android] of [
    ['tenant','6472953548','com.mytechpal.priorityfix'],
    ['landlord','6754469497','com.mytechpal.priorityfixlandlord'],
    ['contractors','6475268029','com.mytechpal.priorityfixcontractor'],
  ]){
    assert.ok(links.includes(`https://apps.apple.com/us/app/priority-fix-${slug}/id${ios}`));
    assert.ok(links.includes(`https://play.google.com/store/apps/details?id=${android}`));
  }
  assert.ok(links.includes('https://play.google.com/store/apps/details?id=app.homecheck.com.sg&hl=en'));
  assert.ok(links.includes('https://play.google.com/store/apps/details?id=com.sambukhari.MAXXIMAXX&hl=en'));
  for(const website of ['https://priorityfix.co.uk/','https://www.homecheck.com.sg/','https://a-paea.org/','https://swagify.com/','https://ezead.com/','https://tempatsantaibali.com/','https://tempatsenang.com/']){
    assert.ok(links.includes(website));
  }
  assert.match(works,/built custom spa booking in WordPress for both hospitality sites/i);
});
