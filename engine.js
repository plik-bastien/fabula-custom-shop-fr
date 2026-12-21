(function(root){
'use strict';
const elements=['physiques','air','feu','foudre','glace','lumière','poison','ténèbres','terre'];
const weapons=[
['arbalete','Arbalète','arc',150,'DEX','INT',8,2,'Distance',0,false],['arc','Arc court','arc',200,'DEX','DEX',8,2,'Distance',0,false],
['baton','Bâton','arcanique',100,'VOL','VOL',6,2,'Corps à corps',0,false],['grimoire','Grimoire','arcanique',100,'INT','INT',6,2,'Corps à corps',0,false],
['pistolet','Pistolet','arme à feu',250,'DEX','INT',8,1,'Distance',0,true],['chaine','Chaîne-fouet','articulée',150,'DEX','DEX',8,2,'Corps à corps',0,false],
['dague','Dague en acier','dague',150,'DEX','INT',4,1,'Corps à corps',1,false],['poing','Coup-de-poing en fer','lutte',150,'DEX','PUI',6,1,'Corps à corps',0,false],
['epee2','Épée à deux mains','épée',200,'DEX','PUI',10,2,'Corps à corps',1,true],['epee','Épée de bronze','épée',200,'DEX','PUI',6,1,'Corps à corps',1,true],
['katana','Katana','épée',200,'DEX','INT',10,2,'Corps à corps',1,true],['rapiere','Rapière','épée',200,'DEX','INT',6,1,'Corps à corps',1,true],
['shuriken','Shuriken','jet',150,'DEX','INT',4,1,'Corps à corps',0,false],['lance','Lance légère','lance',200,'DEX','PUI',8,1,'Corps à corps',0,true],
['lance2','Lance lourde','lance',200,'DEX','PUI',12,2,'Corps à corps',0,true],['hache2','Hache de guerre','lourde',250,'PUI','PUI',14,2,'Corps à corps',0,true],
['hache','Hache large','lourde',250,'PUI','PUI',10,1,'Corps à corps',0,true],['marteau','Marteau de fer','lourde',200,'PUI','PUI',6,1,'Corps à corps',0,false]
].map(([id,name,category,price,a,b,damage,hands,range,precision,martial])=>({id,name,category,price,a,b,damage,hands,range,precision,martial,type:'weapon'}));
const armor=[['soie','Chemise en soie',100,'DEX','INT + 2',-1,false],['voyage','Tenue de voyage',100,'DEX + 1','INT + 1',-1,false],['combat','Tunique de combat',150,'DEX + 1','INT + 1',0,false],['sage','Robe de sage',200,'DEX + 1','INT + 2',-2,false],['brigandine','Brigandine',150,'10','INT',-2,true],['bronze','Plates de bronze',200,'11','INT',-3,true],['runiques','Plates runiques',250,'11','INT + 1',-3,true],['acier','Plates d’acier',300,'12','INT',-4,true]].map(([id,name,price,def,mdef,init,martial])=>({id,name,price,def,mdef,init,martial,type:'armor'}));
const shields=[{id:'bouclier',name:'Bouclier de bronze',price:100,def:'+2',mdef:'—',init:0,martial:false,type:'shield'},{id:'bouclierRune',name:'Bouclier runique',price:150,def:'+2',mdef:'+2',init:0,martial:true,type:'shield'}];
const bases=[...weapons,...armor,...shields,{id:'accessoire',name:'Accessoire',price:0,type:'accessory',martial:false}];
const qualities=[];
function q(id,name,price,types,effect,material,variant){qualities.push({id,name,price,types,effect,material,variant,source:'Livre de base'});}
const all=['weapon','armor','shield','accessory'],wa=['weapon','accessory'],asa=['armor','shield','accessory'];
q('none','Aucune qualité',0,['weapon','armor','shield'],'Aucune qualité spéciale.','Métal, cuir, bois ou fibres adaptés');
q('anti','Anti-état',500,all,'Immunité à l’état {v}.','Plante médicinale, sel purificateur, sécrétion protectrice','state');
q('res','Résistance',700,all,'Résistance aux dégâts de {v}.','Écailles élémentaires, pierre chargée de l’élément','element');
q('blade','Brise-lame',1000,all,'Résistance aux dégâts physiques.','Carapace épaisse, bois de fer, métal résistant');
q('double','Résistance double',1000,all,'Résistance aux dégâts de {v}.','Deux composants d’affinités élémentaires différentes','double');
q('immune','Immunité',1500,all,'Immunité aux dégâts de {v}.','Organe élémentaire puissant, cristal élémentaire pur','element');
q('health','Santé absolue',2000,all,'Immunité à tous les états.','Essence régénératrice exceptionnelle, cristal purificateur');
q('amulet','Amulette',800,wa,'Bonus de +1 en Défense magique.','Corne féerique, soie enchantée, argent lunaire');
q('wall','Rempart',800,wa,'Bonus de +1 en Défense.','Écailles légères, alliage léger, fibres renforcées');
q('omni','Omnibouclier',2000,wa,'Bonus de +1 en Défense et en Défense magique.','Carapace enchantée, métal arcanique');
q('magic','Magique',100,['weapon'],'L’arme attaque la Défense magique au lieu de la Défense.','Corne arcanique, essence spectrale, cristal de résonance');
q('hunter','Chasseresse',300,['weapon'],'+5 dégâts contre l’espèce choisie : {v}.','Trophée de l’espèce choisie','species');
q('hunter2','Chasseresse double',500,['weapon'],'+5 dégâts contre les deux espèces choisies : {v}.','Trophées des deux espèces choisies','species');
q('pierce','Perforante',400,['weapon'],'Les dégâts de l’arme ignorent les résistances.','Mandibules foreuses, corne perforante, obsidienne');
q('multi','Multi',1000,['weapon'],'Multi (2) : jusqu’à deux cibles différentes ; un seul test de précision comparé à chaque Défense.','Dards multiples, organe ramifié, cristal prismatique');
q('state','État',1500,['weapon'],'Chaque cible touchée subit l’état {v}.','Spores incapacitantes, mucus entravant, cristal maudit','offstate');
q('stateplus','État plus',2000,['weapon'],'Chaque cible touchée subit l’état {v}.','Glande à venin, sécrétion de frénésie','plusstate');
q('initiative','Gain d’initiative',500,asa,'Bonus de +4 au modificateur d’initiative.','Plumes de rapace, fibres légères, cristal de vent');
q('spell','Gain de magie',1000,asa,'Bonus de +1 aux tests de magie.','Noyau magique, cristal de résonance');
q('accuracy','Gain de précision',1000,asa,'Bonus de +1 aux tests de précision.','Œil de prédateur, cristal optique');
q('vital','Gain de vitalité',1000,asa,'Quand vous regagnez des PV, vous en regagnez 5 de plus.','Essence régénératrice, ambre vital');
q('heal','Gain de soin',1500,asa,'Vos sorts qui restaurent des PV en restaurent 5 de plus.','Essence spirituelle, cristal de vie');
q('arms','Gain d’armement',2000,asa,'Vos attaques avec des armes {v} infligent 5 dégâts de plus.','Cœur de prédateur, fer météorique','range');
q('cast','Gain d’incantation',2000,asa,'Vos sorts infligent 5 dégâts de plus.','Noyau élémentaire puissant, cristal de flux');
q('change','Changement de dégâts',300,['accessory'],'Tous les dégâts de vos armes, sorts et compétences deviennent de type {v}.','Composant élémentaire, cristal chargé','element');

// Renforts d’armure maison : un seul palier, occupant la qualité unique.
for(const [resource,label] of [['hp','PV'],['mp','PM']])qualities.push({id:'accessory-max-'+resource,name:label+' maximum',price:100,types:['accessory'],effect:'Votre maximum de '+label+' augmente de {v} tant que vous portez cet accessoire. Ce bonus ne restaure pas de '+label+'.',material:resource==='hp'?'Ambre vital, essence de vie':'Cristal de flux, essence magique',home:true,resource,source:'Règle maison · réserve de '+label+' · 100 z par point'});
for(const [defenseBonus,price] of [[1,800],[2,2000],[3,3600]])qualities.push({id:'armor-def-'+defenseBonus,name:'Renfort défensif +'+defenseBonus,price,types:['armor','shield'],effect:'Bonus permanent de +'+defenseBonus+' en Défense, déjà inclus dans la valeur affichée. Occupe la qualité unique de cet équipement.',material:'Métal de renfort, écailles ou carapace',home:true,defenseBonus,source:'Règle maison · renfort défensif'});
for(const [magicDefenseBonus,price] of [[1,800],[2,2000],[3,3600]])qualities.push({id:'armor-mdef-'+magicDefenseBonus,name:'Renfort magique +'+magicDefenseBonus,price,types:['armor','shield'],effect:'Bonus permanent de +'+magicDefenseBonus+' en Défense magique, déjà inclus dans la valeur affichée. Occupe la qualité unique de cet équipement.',material:'Cristal protecteur, métal runique',home:true,magicDefenseBonus,source:'Règle maison · renfort défensif'});
function qualityFamily(q){if(q.id==='none')return 'none';if(['anti','health','bonus9'].includes(q.id))return 'state';if(q.defenseBonus||q.magicDefenseBonus||['res','blade','double','immune','bonus1','bonus13','bonus14','noel-corrompu-9','noel-glacial-7','noel-terrestre-9'].includes(q.id))return 'defense';return 'boost';}
function boostDefense(value,bonus){if(!bonus)return value;if(value==='—')return '+'+bonus;if(/^\+\d+$/.test(value))return '+'+(Number(value)+bonus);if(/^\d+$/.test(value))return String(Number(value)+bonus);const match=/^(DEX|INT)(?: \+ (\d+))?$/.exec(value);return match?match[1]+' + '+(Number(match[2]||0)+bonus):value;}

const bonus=[
['aerien','aérienne','Vents changeants',800,['weapon'],'Après avoir touché au moins une créature avec cette arme, après résolution de l’attaque, vous pouvez effectuer gratuitement l’action Équipement.'],
['aerien','aérienne','Protection des cieux',900,all,'Résistance à tous les dégâts infligés par les créatures volantes.'],
['aquatique','aquatique','Retour des marées',1000,all,'Après avoir lancé et résolu un sort offensif, récupérez autant de PV que la VH du test de magie.'],
['aquatique','aquatique','Attaque silencieuse',1000,['weapon'],'Les attaques de cette arme ne provoquent ni contre-attaques ni compétences réactives de leurs cibles.'],
['ardent','ardente','Chaleur des liens',800,all,'Lorsque vous invoquez un lien lors d’un test, récupérez 5 PM.'],
['ardent','ardente','Épreuve du feu',600,['weapon'],'Cette arme inflige 1 dégât supplémentaire pour chaque état que vous subissez.'],
['corrompu','corrompue','Corruption pénétrante',1300,all,'Les dégâts de ténèbres et de poison que vous infligez ignorent les immunités et résistances.'],
['corrompu','corrompue','Volonté brisée',1000,all,'Vos sorts offensifs traitent la Défense magique de chaque cible comme égale à la taille de son dé de VOL.'],
['glacial','glaciale','Froid pénétrant',1000,all,'Les dégâts de glace que vous infligez ignorent les immunités et résistances.'],
['glacial','glaciale','Morsure du gel',1800,all,'Quand vous infligez des dégâts de glace, chaque créature concernée subit ralenti ; si elle est déjà ralentie, elle perd 10 PM.'],
['mecanique','mécanique','Décharge réactive',1200,all,'Après qu’une créature vous a touché avec une attaque au corps à corps, infligez-lui 5 dégâts de foudre après résolution de son attaque.'],
['mecanique','mécanique','Récupération ingénieuse',300,all,'Vous pouvez dépenser une aubaine pour gagner 100 zénits.'],
['spirituel','spirituelle','Garde bienveillante',1000,all,'Quand vous effectuez Garde en couvrant un allié, cet allié récupère 5 PV.'],
['spirituel','spirituelle','Triple protection',1500,all,'Résistance aux dégâts de ténèbres, de lumière et de poison.'],
['terrestre','terrestre','Peau du monde',600,all,'Résistance à tous les dégâts causés par l’environnement.'],
['terrestre','terrestre','Racines de survie',800,all,'Quand vous récupérez des PV en étant en Crise, récupérez 5 PV supplémentaires.']
].map(([origin,originLabel,name,price,types,effect],i)=>({id:'bonus'+i,origin,originLabel,name,price,types,effect,material:'Matériau d’origine '+originLabel,source:'Bonus Noël 2024 · p. 5–7'}));
const materials=[['Cuir épais',500,'Créature'],['Soie résistante',500,'Créature'],['Crocs et griffes',500,'Créature'],['Os dense',800,'Créature'],['Carapace chitineuse',1000,'Créature'],['Écailles épaisses',1000,'Créature'],['Plumes de rapace géant',800,'Créature'],['Glande élémentaire',1200,'Créature'],['Corne cristalline',1500,'Créature'],['Pièces mécaniques intactes',1000,'Créature'],['Noyau de golem',2000,'Créature'],['Écailles de dragon ancien',3000,'Créature'],['Bois souple de qualité',500,'Terrain'],['Fibres végétales solides',500,'Terrain'],['Résine durcissante',500,'Terrain'],['Obsidienne intacte',800,'Terrain'],['Minerai de fer pur',800,'Terrain'],['Bois de fer',1000,'Terrain'],['Cristal de résonance',1000,'Terrain'],['Métal ancien récupéré',1000,'Terrain'],['Pierre élémentaire',1200,'Terrain'],['Argent lunaire',1500,'Terrain'],['Cristal de flux',2000,'Terrain'],['Fer météorique',3000,'Terrain']].map(([name,value,source],id)=>({id,name,value,source}));
const consumables=[{id:'remede',name:'Remède',pi:3,effect:'Une créature récupère 50 PV.'},{id:'elixir',name:'Élixir',pi:3,effect:'Une créature récupère 50 PM.'},{id:'tonique',name:'Tonique',pi:2,effect:'Une créature se remet d’un seul état.'},{id:'fragment',name:'Fragment élémentaire',pi:2,effect:'Une créature subit 10 dégâts de {v}.'},{id:'tente',name:'Tente magique',pi:4,effect:'Permet à tout le groupe de se reposer dans la nature.'},{id:'custom',name:'Objet PI personnalisé',pi:2,effect:''}];
function options(type,source='standard',origin='all'){return(source==='bonus'?bonus:qualities).filter(q=>q.types.includes(type)&&(origin==='all'||!q.origin||q.origin===origin));}
function variants(kind){if(kind==='state')return['affaibli','étourdi','enragé','empoisonné','ralenti','traumatisé'];if(kind==='offstate')return['étourdi','traumatisé','ralenti','affaibli'];if(kind==='plusstate')return['enragé','empoisonné'];if(kind==='element')return elements.slice(1);if(kind==='range')return['au corps à corps','à distance'];if(kind==='double')return elements.slice(1).flatMap((a,i)=>elements.slice(i+2).map(b=>a+' et '+b));return [];}
function equipment(c){const b=bases.find(b=>b.id===c.base&&b.type===c.type);if(!b)throw Error('Équipement de base invalide');const q=[...qualities,...bonus].find(q=>q.id===c.quality&&q.types.includes(c.type));if(!q)throw Error('Qualité incompatible');if(c.type==='accessory'&&q.id==='none')throw Error('Un accessoire nécessite un effet');const lines=[{label:b.name,value:b.price}];let damage=b.damage,precision=b.precision||0,hands=b.hands,attrs=[b.a,b.b],element='physiques';
if(c.type==='weapon'){attrs=[c.a,c.b];if(!attrs.every(a=>['DEX','INT','PUI','VOL'].includes(a)))throw Error('Attribut invalide');if(attrs[0]===attrs[1]&&b.a!==b.b)lines.push({label:'Même attribut deux fois',value:50});if(c.precision&&precision<1){precision++;lines.push({label:'Précision +1',value:100});}if(c.damage){damage+=4;lines.push({label:'Dégâts +4',value:200});}element=elements.includes(c.element)?c.element:'physiques';if(element!=='physiques')lines.push({label:'Dégâts '+element,value:100});if(Number(c.hands)!==b.hands){if(b.hands===2){hands=1;damage-=4;lines.push({label:'Passage à une main (−4 dégâts)',value:0});}else if(!['lutte','dague','jet'].includes(b.category)){hands=2;damage+=4;lines.push({label:'Passage à deux mains (+4 dégâts)',value:0});}}}
const amount=q.resource?Math.max(1,Math.min(999,Math.trunc(Number(c.resourceBonus)||1))):0,qualityName=q.resource?q.name+' +'+amount:q.name;lines.push({label:qualityName,value:q.resource?q.price*amount:q.price});const price=lines.reduce((s,x)=>s+x.value,0),level=Math.max(1,Math.min(60,Number(c.level)||1));const v=q.resource?String(amount):q.variant==='species'?(c.species||'à préciser'):variants(q.variant).includes(c.variant)?c.variant:(variants(q.variant)[0]||'');const effect=q.effect.replace('{v}',v);return{kind:'equipment',mode:c.mode,type:c.type,name:c.name.trim()||b.name+' '+(q.id==='none'?'ouvragé':'· '+qualityName),base:b.name,category:b.category,price,lines,damage,precision,hands,attrs,element,range:b.range,martial:b.martial||(c.type==='weapon'&&damage>=10),def:boostDefense(b.def,q.defenseBonus),defBase:b.def,defenseBonus:q.defenseBonus||0,home:!!q.home,mdef:boostDefense(b.mdef,q.magicDefenseBonus),magicDefenseBonus:q.magicDefenseBonus||0,init:q.id==='initiative'?(b.init||0)+4:b.init,maxHpBonus:q.resource==='hp'?amount:0,maxMpBonus:q.resource==='mp'?amount:0,quality:qualityName,qualityOrigin:q.originLabel||'',qualityRoll:q.roll||'',weaponOnly:!!q.weaponOnly,effect,material:q.material,source:q.source,sourcePage:c.type==='weapon'?'Livre de base p. 130–131, 268–269':c.type==='accessory'?'Livre de base p. 284–285':'Livre de base p. 132–133, 280',level,limit:level*60,eligible:price<=level*60,minimumLevel:Math.ceil(price/60),fee:c.hero?0:price/10,hero:!!c.hero,notes:c.notes||'',config:{...c,...(q.resource?{resourceBonus:amount}:{})}};}
function consumable(c){const p=consumables.find(x=>x.id===c.consumable);if(!p)throw Error('Consommable inconnu');const home=p.id==='custom',pi=home?Math.max(1,Math.min(99,Math.trunc(Number(c.piCost)||1))):p.pi;return{kind:'pi',mode:'pi',name:c.name.trim()||p.name,pi,effect:home?(c.piEffect.trim()||'Effet à définir avec le MJ.'):p.effect.replace('{v}',['air','foudre','terre','feu','glace'].includes(c.piElement)?c.piElement:'air'),home,source:home?'Création maison · validation MJ':'Livre de base p. 104',notes:c.notes||'',config:{...c}};}
// Recettes maison : des lots préparés sont dimensionnés pour couvrir chaque poste du prix.
function shoppingList(item,source='terrain'){
 if(!item||item.kind!=='equipment')return {rows:[],total:0};
 const creature=source==='creature',c=item.config,b=bases.find(x=>x.id===c.base),q=[...qualities,...bonus].find(x=>x.id===c.quality);
 const pair=(terrain,beast)=>creature?beast:terrain;
 const elementMaterial=e=>pair('Cristal chargé de '+e,'Glande élémentaire de '+e);
 const variant=variants(q.variant).includes(c.variant)?c.variant:variants(q.variant)[0];
 const qualityMaterials={none:pair('Minerai de fer pur','Os dense'),anti:pair('Plante purificatrice contre '+variant,'Sécrétion protectrice contre '+variant),res:elementMaterial(variant),double:pair('Cristaux chargés de '+variant,'Écailles élémentaires de '+variant),immune:pair('Cristal pur de '+variant,'Cœur élémentaire de '+variant),health:pair('Cristal de purification','Essence régénératrice exceptionnelle'),blade:pair('Bois de fer','Carapace épaisse'),amulet:pair('Argent lunaire','Soie enchantée'),wall:pair('Alliage léger','Écailles légères'),omni:pair('Métal arcanique','Carapace enchantée'),magic:pair('Cristal de résonance','Corne arcanique'),hunter:pair('Plante de chasse adaptée à '+(c.species||'l’espèce à préciser'),'Trophée de '+(c.species||'l’espèce à préciser')),hunter2:pair('Composants de chasse adaptés à '+(c.species||'deux espèces à préciser'),'Trophées de '+(c.species||'deux espèces à préciser')),pierce:pair('Obsidienne intacte','Mandibules foreuses'),multi:pair('Cristal prismatique','Faisceau de dards ramifiés'),state:pair('Plante incapacitante : '+variant,'Sécrétion incapacitante : '+variant),stateplus:pair(variant==='empoisonné'?'Plante toxique':'Cristal de frénésie',variant==='empoisonné'?'Glande à venin':'Sécrétion de frénésie'),initiative:pair('Fibres végétales légères','Plumes de grand rapace'),spell:pair('Cristal de résonance','Noyau magique'),accuracy:pair('Cristal optique','Œil de prédateur'),vital:pair('Ambre vital','Essence régénératrice'),heal:pair('Cristal de vie','Essence spirituelle bienveillante'),arms:pair('Fer météorique','Cœur de prédateur'),cast:pair('Cristal de flux','Noyau élémentaire puissant'),change:elementMaterial(variant)};
 let baseMaterial=pair('Minerai de fer pur','Os dense');
 if(item.type==='accessory')baseMaterial=pair('Argent ouvragé','Corne cristalline');
 else if(item.type==='armor'&&!b.martial)baseMaterial=pair('Fibres végétales tissables','Soie résistante');
 else if(item.type==='shield')baseMaterial=pair('Bois de fer','Carapace épaisse');
 else if(item.type==='weapon'&&['arc','arcanique'].includes(b.category))baseMaterial=pair('Bois souple de qualité','Os long et tendons');
 const rows=item.lines.filter(line=>line.value>0).map((line,i)=>{
  let material=baseMaterial;
  if(i===item.lines.filter(l=>l.value>0).length-1&&q.price>0)material=qualityMaterials[q.id]||(q.home?baseMaterial:pair('Cristal d’origine '+q.originLabel,'Essence d’origine '+q.originLabel));
  else if(line.label==='Même attribut deux fois')material=pair('Fibres de réglage souples','Tendons fins');
  else if(line.label==='Précision +1')material=pair('Cristal optique','Plumes de rapace');
  else if(line.label==='Dégâts +4')material=pair('Obsidienne de renfort','Crocs et griffes');
  else if(line.label.startsWith('Dégâts '))material=elementMaterial(item.element);
  const quantity=Math.max(1,Math.ceil(line.value/500)),unitValue=line.value/quantity;
  return {id:source+'|'+line.label+'|'+material+'|'+line.value,material,reason:line.label,quantity,unitValue,value:line.value,source:creature?'Créature':'Terrain'};
 });
 return {rows,total:rows.reduce((s,r)=>s+r.value,0)};
}
root.Fabula={elements,bases,qualities,bonus,materials,consumables,options,variants,equipment,consumable,shoppingList,qualityFamily};
})(typeof globalThis!=='undefined'?globalThis:this);
