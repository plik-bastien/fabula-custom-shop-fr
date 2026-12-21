const fs=require('node:fs'),path=require('node:path'),{spawn,spawnSync}=require('node:child_process');
const dist=path.join(__dirname,'dist');if(!fs.existsSync(path.join(dist,'index.html'))){console.error('Lancez npm run build avant npm start.');process.exit(1);}
const php=process.env.FABULA_PHP||'php',port=process.env.PORT||'4318';
if(spawnSync(php,['--version'],{windowsHide:true}).error){console.error('PHP est introuvable. Définissez FABULA_PHP avec le chemin de php.exe, ou ouvrez dist/index.html pour un aperçu local sans sauvegarde serveur.');process.exit(1);}
const sessions=path.join(require('node:os').tmpdir(),'fabula-atelier-sessions');fs.mkdirSync(sessions,{recursive:true});
const server=spawn(php,['-d','session.save_path="'+sessions.replace(/\\/g,'/')+'"','-S','127.0.0.1:'+port,'-t',dist,path.join(__dirname,'tools/dev-router.php')],{stdio:'inherit',windowsHide:true});
console.log('Atelier Fabula : http://127.0.0.1:'+port);process.on('SIGINT',()=>server.kill());server.on('exit',code=>process.exit(code||0));
