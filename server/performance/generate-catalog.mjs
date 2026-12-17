// Run INSIDE a read-only checkout in staging, providing its root as argv[2].
// Source modules are trusted repository code, not user uploads. Do not run on arbitrary files.
import {readFile,writeFile} from 'node:fs/promises';
import {resolve} from 'node:path';
const root=resolve(process.argv[2] || '../..');
async function load(path){
  const bytes=await readFile(resolve(root,path));
  return import('data:text/javascript;base64,'+bytes.toString('base64'));
}
const [{BEGINNER_MODULES},{ADVANCED_MODULES},{OBJECTIONS}]=await Promise.all([
  load('src/data/beginnerModules.js'),load('src/data/advancedModules.js'),load('src/data/objections.js')
]);
function excerpt(m){
  // Retain headings and prioritize lesson sections matching scenario criteria.
  const tokens=new Set(m.roleplayScenario.successCriteria.join(' ').toLowerCase().match(/[a-z]{5,}/g)||[]);
  const sections=m.lesson.split(/(?=^#{1,3} )/m);
  const ranked=sections.map((s,i)=>({s,i,score:[...tokens].filter(t=>s.toLowerCase().includes(t)).length}))
    .sort((a,b)=>b.score-a.score||a.i-b.i).slice(0,5).sort((a,b)=>a.i-b.i);
  return ranked.map(x=>x.s.slice(0,850)).join('\n').slice(0,4200);
}
const catalog=[...BEGINNER_MODULES,...ADVANCED_MODULES].filter(m=>m.hasRoleplay).map(m=>({
  id:m.id,moduleTitle:m.title,...m.roleplayScenario,lesson:excerpt(m),
  objections:[6,15].includes(m.id)?OBJECTIONS.map(o=>({objection:o.objection,explanation:o.explanation})).slice(0,8):[]
}));
if(catalog.length!==18||new Set(catalog.map(c=>c.id)).size!==18||catalog.some(c=>!c.successCriteria?.length||!c.lesson))throw Error('Unexpected curriculum shape; review catalog');
await writeFile(new URL('./curriculum.json',import.meta.url),JSON.stringify(catalog,null,2));
console.log('Generated '+catalog.length+' roleplay modules.');
