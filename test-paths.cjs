const fs=require('node:fs'),path=require('node:path');
const legacy=fs.existsSync(path.resolve(__dirname,'../../base-connaissances'));
exports.output=name=>{
 if(legacy)return path.resolve(__dirname,'../../output',name);
 if(name==='atelier-fabula-ftp')return path.join(__dirname,'dist');
 if(/\.html$/.test(name))return path.join(__dirname,'dist',name);
 const dir=path.join(__dirname,'test-output');fs.mkdirSync(dir,{recursive:true});return path.join(dir,name);
};
