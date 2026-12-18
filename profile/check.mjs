import assert from 'node:assert/strict';
import {readFile,readdir} from 'node:fs/promises';
const root=new URL('../',import.meta.url);
const config=JSON.parse(await readFile(new URL('profile/config.json',root),'utf8'));
const list=await readdir(new URL('profile/cards/',root));
const expected=['header','about','stack','stats','languages','streak','projects',...config.projects.map((_,i)=>'project-'+i),...config.links.map((_,i)=>'link-'+i),'footer'];
for(const card of expected)for(const mode of ['light','dark']){
 const name=card+'-'+mode+'.svg';assert(list.includes(name),'missing '+name);
 const svg=await readFile(new URL('profile/cards/'+name,root),'utf8');
 assert(svg.startsWith('<svg ')&&svg.endsWith('</svg>'));
 assert(!/<script\b|<foreignObject\b|\b(?:onload|onclick)=/i.test(svg),'unsafe SVG: '+name);
 assert(!/[="'](?:NaN|undefined)["']/.test(svg),'bad values: '+name);
 assert(svg.includes('prefers-reduced-motion'),'missing reduced motion: '+name);
 assert(svg.includes('<title>'),'missing title: '+name);
}
const readme=await readFile(new URL('README.md',root),'utf8');
for(const m of readme.matchAll(/(?:src|srcset)="([^"]+)"/g))await readFile(new URL(m[1],root));
assert(readme.includes('prefers-color-scheme: dark'));
console.log('Checks passed: '+expected.length*2+' SVG cards, README image references, reduced motion and safe markup');
