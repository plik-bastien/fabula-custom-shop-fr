// Build Vue and copy the PHP/JSON deployment files. Existing JSON storage is kept.
const path=require('node:path');
require('./prepare-vue.cjs');
(async()=>{const {build}=await import('vite');await build({root:__dirname,configFile:path.join(__dirname,'vite.config.mjs')});require('./package-vue.cjs');})().catch(error=>{console.error(error);process.exitCode=1;});
