import {build} from 'esbuild';import fs from 'fs';
const r=await build({entryPoints:['src/main.tsx'],bundle:true,minify:true,write:false,jsx:'automatic',define:{'process.env.NODE_ENV':'"production"'}});
const js=r.outputFiles[0].text.replace(/<\/script/g,'<\\/script');
fs.mkdirSync('dist',{recursive:true});
fs.writeFileSync('dist/index.html',fs.readFileSync('template.html','utf8').replace('/*JS*/',()=>js));
