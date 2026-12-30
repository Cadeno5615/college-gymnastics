/* Run with: node tests/run.js   (no installs needed) */
const fs=require('fs'),vm=require('vm'),path=require('path');const ctx=vm.createContext({console,Math,process});const src=['rules-2027','skills-db','scoring','teams','performance','routines','season'].map(f=>fs.readFileSync(path.join(__dirname,'../js',f+'.js'),'utf8').replace(/^if\(typeof module.*$/m,'')).join('\n');
vm.runInContext(src+'\n'+fs.readFileSync(path.join(__dirname,'cases.js'),'utf8'),ctx,{filename:'all.js'});
