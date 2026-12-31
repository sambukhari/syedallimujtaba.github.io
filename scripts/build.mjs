import {renderFeaturedWork} from './project-visuals.mjs';
import {readFile,writeFile,mkdir,cp} from 'node:fs/promises';
import {fileURLToPath} from 'node:url';
import path from 'node:path';
import {loadCaseStudies,renderCasePage} from './project-studies.mjs';
import {renderProjectIndex} from './gitlab-brief.mjs';
import {renderSiteHeader,renderSiteFooter,resumePath} from './site-shell.mjs';
const root=path.resolve(path.dirname(fileURLToPath(import.meta.url)),'..');
const read=p=>readFile(path.join(root,p),'utf8');
export const escape=s=>String(s).replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
export function validateProjects(items){
 const ids=new Set();if(!Array.isArray(items)||!items.length)throw Error('Projects must be a nonempty array');
 for(const p of items){if(!/^[a-z0-9-]+$/.test(p.id)||ids.has(p.id))throw Error('Invalid or duplicate project id');ids.add(p.id);
 for(const k of ['title','name','summary','problem','implementation','decision','limits'])if(typeof p[k]!=='string'||!p[k])throw Error(`Missing ${k}`);
 if(!/^https:\/\/github\.com\/sambukhari\/[a-z0-9-]+$/.test(p.repo))throw Error('Project URL must be an approved public repository');
 if(!Array.isArray(p.sources)||!p.sources.length||p.sources.some(s=>s.includes('..')||s.startsWith('/')))throw Error('Missing or invalid provenance');
 if(!['chat','alert','platform'].includes(p.theme)||!Array.isArray(p.tags))throw Error('Invalid visual or tags');}
 return items;
}
async function build(){const projects=validateProjects(JSON.parse(await read('assets/data/projects.json')));const skills=JSON.parse(await read('assets/data/skills.json'));
 const cases=await loadCaseStudies(root);
 const catalog=JSON.parse(await read('projects/gitlab-collection.json')).repos;
 const githubCases=cases.filter(c=>c.manifest.renderer==='github-brief').map(c=>c.manifest);
 const importAudit=JSON.parse(await read('projects/github-import-audit.json'));
 const ashiqAudit=JSON.parse(await read('projects/github-ashiq-import-audit.json'));
 const addedRepositories=[...importAudit.added.map(x=>x.repository),...ashiqAudit.added.flatMap(x=>x.repositories)].map(x=>x.toLowerCase());
 if(importAudit.total!==15||importAudit.skipped.length!==13||importAudit.added.length!==2||ashiqAudit.repositoriesReviewed!==9||ashiqAudit.skipped.length!==5||ashiqAudit.added.length!==3||githubCases.length!==5)throw Error('GitHub ZIP audit counts do not agree');
 const sourceRepositories=githubCases.flatMap(item=>[item.repository,item.companionRepository].filter(Boolean)).map(x=>x.toLowerCase());
 if(sourceRepositories.length!==addedRepositories.length||new Set(sourceRepositories).size!==sourceRepositories.length)throw Error('Duplicate source repository among case studies');
 for(const source of sourceRepositories){
  if(!addedRepositories.includes(source))throw Error('Unreviewed GitHub source repository '+source);
  if(catalog.some(x=>x.repository?.toLowerCase()===source)||projects.some(x=>x.repo.toLowerCase()===source))throw Error('Duplicate repository already in portfolio: '+source);
 }
 if(new Set(addedRepositories).size!==addedRepositories.length)throw Error('Source repository repeated across ZIP uploads');
 for(const addition of ashiqAudit.added)if(!githubCases.some(x=>x.slug===addition.slug))throw Error('Missing distinct Ashiq case '+addition.slug);
 const richer=cases.filter(x=>['priority-fix','apaea-research-platform','ezead-marketplace'].includes(x.slug)).map(x=>({slug:x.slug,title:x.manifest.title,purpose:x.manifest.summary,stack:Array.isArray(x.manifest.stack)?x.manifest.stack.join(', '):x.manifest.stack,category:x.slug==='priority-fix'?'Mobile apps':x.slug==='ezead-marketplace'?'Commerce & marketplaces':'Community & platforms',cover:x.manifest.cover,modules:x.parsed.modules.filter(m=>x.slug==='priority-fix'?m.scope==='existing':m.scope==='main'),placeholder:false}));
 const order=['priority-fix','apaea-research-platform','boxes-by-swagify','resume-ezead','eze-auction','learn-skill-pro','trade-core-apps','trade-core','prescription-drive','php-class-utilities','sportsapp','sportscms','grocery-app-admin-panel','priority-fix-admin-panel','ttu-test-the-ummah'];
 const archive=[...catalog,...richer,...githubCases].filter(item=>!item.placeholder).sort((a,b)=>(order.indexOf(a.slug)<0?1e3:order.indexOf(a.slug))-(order.indexOf(b.slug)<0?1e3:order.indexOf(b.slug))||a.title.localeCompare(b.title));
 const expected=catalog.filter(item=>!item.placeholder).length+richer.length+githubCases.length;
 if(archive.length!==expected||new Set(archive.map(x=>x.slug)).size!==expected)throw Error('Collection must preserve unique projects');
 const directoryHTML=renderProjectIndex(archive,projects);
 const experienceHTML=(await read('src/experience.html')).replace('{{SITE_HEADER}}',renderSiteHeader({root:'../',page:'experience'})).replace('{{SITE_FOOTER}}',renderSiteFooter({root:'../',page:'experience'}));
 let html=await read('src/page.html');
 html=html.replaceAll('{{RESUME_PATH}}',resumePath)
  .replace('{{SELECTED_WORK}}',renderFeaturedWork(archive))
  .replace('{{SITE_HEADER}}',renderSiteHeader({root:'',page:'home'}))
  .replace('{{SITE_FOOTER}}',renderSiteFooter({root:'',page:'home'}));
 if(/{{[A-Z_]+}}/.test(html))throw Error('Unresolved template');
 if(process.argv.includes('--check')){if(await read('index.html')!==html)throw Error('Generated index.html is stale');if(await read('projects/index.html')!==directoryHTML)throw Error('Generated project directory is stale');if(await read('experience/index.html')!==experienceHTML)throw Error('Generated experience page is stale');for(const c of cases){if(await read(`projects/${c.slug}/index.html`)!==renderCasePage(c))throw Error(`Generated case page is stale: ${c.slug}`)}console.log('Generated markup and case studies are current');return;}
 await mkdir(path.join(root,'experience'),{recursive:true});await writeFile(path.join(root,'experience/index.html'),experienceHTML);await mkdir(path.join(root,'dist/experience'),{recursive:true});await writeFile(path.join(root,'dist/experience/index.html'),experienceHTML);await writeFile(path.join(root,'index.html'),html);await writeFile(path.join(root,'projects/index.html'),directoryHTML);await mkdir(path.join(root,'dist'),{recursive:true});await writeFile(path.join(root,'dist/index.html'),html);await mkdir(path.join(root,'dist/projects'),{recursive:true});await writeFile(path.join(root,'dist/projects/index.html'),directoryHTML);await cp(path.join(root,'assets'),path.join(root,'dist/assets'),{recursive:true});for(const c of cases){const html=renderCasePage(c);await writeFile(path.join(root,'projects',c.slug,'index.html'),html);await mkdir(path.join(root,'dist/projects',c.slug),{recursive:true});await writeFile(path.join(root,'dist/projects',c.slug,'index.html'),html);await cp(path.join(root,'projects',c.slug,'assets'),path.join(root,'dist/projects',c.slug,'assets'),{recursive:true});await cp(path.join(root,'projects',c.slug,c.manifest.inventory),path.join(root,'dist/projects',c.slug,c.manifest.inventory));for(const sub of c.manifest.sourceDirectories||[]){if(!/^sources\/[a-z0-9-]+$/.test(sub))throw Error('Unsafe companion source directory: '+sub);await mkdir(path.join(root,'dist/projects',c.slug,sub),{recursive:true});await cp(path.join(root,'projects',c.slug,sub),path.join(root,'dist/projects',c.slug,sub),{recursive:true});}}console.log(`Built ${projects.length} public projects and ${skills.length} skills`);}
if(process.argv[1]===fileURLToPath(import.meta.url))await build();
