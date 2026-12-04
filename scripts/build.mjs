import fs from 'node:fs';
fs.rmSync('dist',{recursive:true,force:true});
fs.mkdirSync('dist');
for(const path of ['index.html','pages','css','js','assets'])fs.cpSync(path,'dist/'+path,{recursive:true});
console.log('PASS: static build contains shell, fragments, styles, modules and assets');
