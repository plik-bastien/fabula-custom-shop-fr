/* Catalogue issu des tableaux des PDF locaux. Aucun prix n'est extrapolé. */
const fs=require('node:fs'),path=require('node:path'),vm=require('node:vm');
const root=path.resolve(__dirname,'../..'),out=path.join(__dirname,'data');
const ctx={};vm.createContext(ctx);vm.runInContext(fs.readFileSync(path.join(__dirname,'engine.js'),'utf8'),ctx);
const sources={S15:{id:'S15',title:'Livre de base',file:'Fabula Ultima - livre de base.pdf',offset:1},S01:{id:'S01',title:'Atlas High Fantasy',file:'Atlas/Fabula Ultima - Atlas - High Fantasy.pdf',offset:2},S02:{id:'S02',title:'Atlas Techno Fantasy',file:'Atlas/Fabula Ultima - Atlas - Techno Fantasy.pdf',offset:2}};
function read(s,p){return fs.readFileSync(path.join(root,'base-connaissances/sources',s,'page-'+String(p).padStart(4,'0')+'.txt'),'utf8');}
function clean(t){return t.replace(/CHAPITRE\s*CHAPITRE/g,'').replace(/MENEUR DE JEU|LE MONDE|PROTA\s*GONISTES|PROTA|GONISTES/g,'').replace(/^\s*(?:W|\d+|E)\s*$/gm,m=>m.trim()==='E'?'E':'').replace(/\bW\b/g,'').replace(/\b(?:22|33|44)\s*$/gm,'').replace(/\u008a|\bw\b/g,' ◆ ').replace(/\(\s*r\s*r?\s*\)/g,'').replace(/[ \t]+/g,' ').replace(/\n\s*\n/g,'\n').trim();}
function ref(s,p){const {offset,...r}=sources[s];return {...r,physicalPage:p,printedPage:p-offset};}
const items=[];
function add(x,s,p){x.id=s.toLowerCase()+'-'+p+'-'+items.filter(i=>i.source.id===s&&i.source.physicalPage===p).length;x.source=ref(s,p);x.optional=s!=='S15';items.push(x);}
for(const b of ctx.Fabula.bases.filter(b=>b.id!=='accessoire')){
 const p=b.type==='weapon'?(ctx.Fabula.bases.indexOf(b)<8?131:132):b.type==='armor'?133:134;
 add({...b,base:b.id,element:b.type==='weapon'?'physiques':undefined,attrs:b.a?[b.a,b.b]:undefined,effect:b.type==='weapon'?(b.hands===1?'Une main':'Deux mains')+' ◆ '+b.range+' ◆ Aucune qualité.':'Aucune qualité.',quality:'Aucune qualité',rarity:'base'},'S15',p);
}
const cats=['arc','arcanique','arme à feu','articulée','jet','lutte','lourde','épée','dague','lance'];
const baseFor={arc:'arc',arcanique:'baton','arme à feu':'pistolet','articulée':'chaine',jet:'shuriken',lutte:'poing',lourde:'hache2','épée':'epee',dague:'dague',lance:'lance'};
function stats(x,line,body){
 const a=line.match(/【\s*:?\s*(DEX|INT|PUI|VOL|MIG)\s*\+\s*(DEX|INT|PUI|VOL|MIG)\s*】\s*(?:\+\s*(\d+))?/);
 const d=line.match(/(?:【\s*:?\s*VH|\(VH)\s*\+\s*(\d+)[】)]\s*(physiques|air|feu|foudre|glace|lumière|poison|ténèbres|terre)/);
 if(a){x.attrs=[a[1],a[2]];x.precision=Number(a[3]||0);if(x.attrs.includes('MIG'))x.editorialNote='Le tableau français imprime MIG pour cet attribut ; transcription conservée.';}if(d){x.damage=Number(d[1]);x.element=d[2];}
 if(!x.category){const c=body.match(/(?:^|◆\s*)(Arc|Arcanique|Arme à feu|Articulée|Jet|Lutte|Lourde|Épée|Dague|Lance)\s*◆/i)||body.match(/catégorie (?:des armes )?(arc|arcanique|arme à feu|articulée|jet|lutte|lourde|épée|dague|lance)s?\b/i);x.category=c?c[1].toLowerCase():'personnalisée';}
 x.hands=/Deux mains/i.test(body)?2:/Une main/i.test(body)?1:null;x.range=/Corps à corps/i.test(body)?'Corps à corps':/Distance/i.test(body)?'Distance':'';
 x.base=baseFor[x.category]||'epee';
}
function tables(s,p,defaultType,category){
 let t=read(s,p);if(s==='S15'&&p===286)t=t.slice(t.indexOf('EXEMPLES D’ACCESSOIRES'));
 if(s==='S02'&&p===85)t=t.replace('1 300 z 【DEX + INT】\nRêve de papillon E +1 【VH + 10】 air','Rêve de papillon E 1 300 z 【DEX + INT】 +1 【VH + 10】 air').replace('Azotophore 1 400 z 【DEX + INT】\n+1 【VH + 8】 glace','Azotophore 1 400 z 【DEX + INT】 +1 【VH + 8】 glace');
 let type=defaultType;
 const lines=t.split(/\r?\n/);let entry=null;
 function flush(){if(!entry)return;let {name,price,tail,body,martial}=entry;body=clean(body.join('\n')).replace(/\n/g,' ');if(name==='Manteau de'){name+=' desperado';body=body.replace(/^desperado\s*/,'');}if(name==='Uniforme de'){name+=' majordome';body=body.replace(/^majordome\s*/,'');}if(name==='Combinaison'){name+=' d’automate';martial=true;body=body.replace(/^E\s*d’automate\s*/,'');}
 const x={name,price,type:entry.type,category:category||'',martial,rarity:'rare',quality:'Qualité du livre',effect:body,statText:clean(tail)};
 if(entry.type==='weapon'||entry.type==='module'){stats(x,tail,body);if(entry.type==='module'){x.moduleKind='arme';x.hands=null;}}
 else if(entry.type==='armor'||entry.type==='shield'){
  const v=tail.replace(/Taille de dé de DEX/g,'DEX').replace(/Taille de dé d[’']INT/g,'INT').replace(/(DEX|INT)\s*\+\s*(\d+)/g,'$1+$2').replace(/[−–‑]/g,'-').trim().match(/^(DEX(?:\+\d+)?|\d+|\+\d+)\s+(INT(?:\+\d+)?|\+\d+|-)\s+([+-]?\d+|-)$/);
  if(!v)throw Error('Statistiques à vérifier '+s+' '+p+' '+name+': '+tail);x.def=v[1];x.mdef=v[2]==='-'?'—':v[2];x.init=v[3]==='-'?0:Number(v[3]);x.base=entry.type==='armor'?(martial?'acier':'voyage'):'bouclier';
 }else x.base='accessoire';
 add(x,s,p);entry=null;}
 for(const line of lines){
  if(/^EXEMPLES (?:D’|DE )BOUCLIERS/.test(line)){flush();type='shield';continue;}
  if(/^(?:EXEMPLES|ARME COÛT|OBJET COÛT|ARMURE COÛT|BOUCLIER COÛT|ACCESSOIRE COÛT|MODULE COÛT)/.test(line)){if(entry)flush();continue;}
  const m=line.match(/^(.+?)\s+(E\s*)?([\d][\d ]*)\s*z(?![éa-z])\s*(.*)$/);
  if(m&&!/^\d/.test(m[1])&&!(type==='accessory'&&clean(m[4]))){flush();let name=m[1].trim();const martial=!!m[2]||/ E$/.test(name);name=name.replace(/ E$/,'');entry={name,price:Number(m[3].replace(/ /g,'')),tail:m[4],body:[],martial,type};}
  else if(entry)entry.body.push(line);
 }flush();
}
for(let p=271;p<=280;p++)tables('S15',p,'weapon',cats[p-271]);
for(const p of [282,283])tables('S15',p,'armor');tables('S15',284,'shield');for(const p of [286,287,288])tables('S15',p,'accessory');
for(const s of ['S01','S02']){const start=s==='S01'?80:84;for(const p of [start,start+1])tables(s,p,'weapon');tables(s,start+2,'armor');tables(s,start+3,'accessory');}
for(const p of [88,89])tables('S02',p,'module');
// Les exemples personnalisés sont regroupés par objet : une arme transformable
// conserve ses deux formes, avec un prix commun (jamais deux achats distincts).
for(const [s,first,last] of [['S01',111,115],['S02',117,121]]){
 const joined=Array.from({length:last-first+1},(_,i)=>'\n@@PAGE:'+ (first+i)+'\n'+clean(read(s,first+i))).join('\n');
 const re=/^([^\n]+)\n(?:La forme de base[^\n]*|Une (?:possible évolution rare|évolution rare possible)[^\n]*)\b(?:vaut|valant|coûte) ([\d ]+) zénits\./gm;
 const matches=[...joined.matchAll(re)];
 for(let i=0;i<matches.length;i++){
  const m=matches[i],p=Number([...joined.slice(0,m.index).matchAll(/@@PAGE:(\d+)/g)].at(-1)[1]);
  let text=joined.slice(m.index+m[0].length,matches[i+1]?.index||joined.length);text=text.split(/\n(?:d |» )/)[0].replace(/@@PAGE:\d+/g,'');
  text=clean(text);const startStat=text.search(/(?:Forme I|[^\n]+)(?: E)? Précision/);if(startStat<0)throw Error('Arme personnalisée illisible '+m[1]);text=text.slice(startStat);
  const forms=text.split(/(?=Forme II(?: E)? Précision)/).map((part,k)=>{const [line,...body]=part.trim().split('\n');const f={label:part.startsWith('Forme ')?'Forme '+(k?'II':'I'):'',martial:/ E Précision/.test(line)};stats(f,line,body.join(' '));f.effect=body.join(' ');f.statText=line;return f;});
  const x={name:m[1].trim().toLocaleLowerCase('fr').replace(/^./,c=>c.toUpperCase()),price:Number(m[2].replace(/ /g,'')),type:'weapon',rarity:'personnalisée',quality:'Personnalisations du livre',...forms[0],effect:forms.length>1?forms.map(f=>f.label+' : '+f.statText+' '+f.effect).join('\n'):forms[0].effect,forms};
  add(x,s,p);
 }
}
const iconManifest=JSON.parse(fs.readFileSync(path.join(__dirname,'assets/catalogue-icons/manifest.json'),'utf8')).icons;
for(const item of items){const icon=iconManifest.find(i=>i.itemId===item.id);if(!icon)throw Error('Visuel du livre manquant : '+item.id+' '+item.name);item.visualId=icon.id;item.image='assets/catalogue-icons/'+icon.file;}
fs.mkdirSync(out,{recursive:true});
const data={schemaVersion:1,currency:'zénits',description:'Équipements de base, exemples rares et armes personnalisées avec prix publiés. Les modules rares sont réservés aux véhicules de la Pilote. Les reliques et artefacts narratifs sans prix ne sont pas des articles de boutique.',sources:Object.values(sources).map(({offset,...s})=>s),items};
fs.writeFileSync(path.join(out,'equipements.json'),JSON.stringify(data,null,2)+'\n');
if(!fs.existsSync(path.join(out,'objets-crees.json')))fs.writeFileSync(path.join(out,'objets-crees.json'),JSON.stringify({schemaVersion:1,entries:[]},null,2)+'\n');
fs.writeFileSync(path.join(__dirname,'shop-data.js'),'globalThis.FabulaShopData='+JSON.stringify(data).replace(/</g,'\\u003c')+';\n');
console.log('Catalogue : '+items.length+' objets.');for(const s of Object.keys(sources))console.log(s,items.filter(x=>x.source.id===s).length);
