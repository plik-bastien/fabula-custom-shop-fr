const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
require('./build-icons.cjs');
const ctx={};vm.createContext(ctx);vm.runInContext(fs.readFileSync(path.join(__dirname,'book-icon-data.js'),'utf8'),ctx);
const dir=path.join(__dirname,'public');fs.mkdirSync(path.join(dir,'assets/icons'),{recursive:true});fs.mkdirSync(path.join(dir,'data'),{recursive:true});
const icons=ctx.FabulaBookIcons.map(({data,...icon})=>{const file='assets/icons/'+icon.id+'.png';fs.writeFileSync(path.join(dir,file),Buffer.from(data.split(',')[1],'base64'));return {...icon,file};});
fs.writeFileSync(path.join(dir,'data/visuels.json'),JSON.stringify(icons));fs.copyFileSync(path.join(__dirname,'data/equipements.json'),path.join(dir,'data/equipements.json'));
