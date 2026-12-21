(function(root){
'use strict';
// Catalogue maison d’archétypes, sans caractéristiques de combat officielles.
const tiers={
 faible:{label:'Faible',dice:[1,2,0],extra:20,rare:5,veryRare:0},
 standard:{label:'Standard',dice:[1,4,0],extra:30,rare:10,veryRare:0},
 puissant:{label:'Puissant',dice:[1,6,2],extra:40,rare:20,veryRare:3},
 legendaire:{label:'Légendaire',dice:[2,6,4],extra:60,rare:35,veryRare:8}
};
const monsters=[
 ['rat','Rat géant','Bête','faible','Fourrure et petits os','Incisives solides','Glande alchimique',''],
 ['loup','Loup des bois','Bête','standard','Cuir et tendons','Crocs intacts','Cœur de prédateur',''],
 ['sanglier','Sanglier cuirassé','Bête','standard','Cuir épais','Défenses solides','Plaque osseuse dense',''],
 ['rapace','Rapace géant','Bête','standard','Plumes et tendons','Serres acérées','Œil de grand chasseur',''],
 ['griffon','Griffon royal','Bête','puissant','Plumes et cuir','Serres renforcées','Plume royale','Cœur des cieux'],
 ['araignee','Araignée des cavernes','Insecte','standard','Soie et chitine','Mandibules intactes','Glande à venin concentré',''],
 ['scarabee','Scarabée colossal','Insecte','puissant','Chitine épaisse','Corne de scarabée','Carapace de titan','Noyau de métamorphose'],
 ['slime','Slime des marais','Créature gélatineuse','faible','Gel stabilisable','Poche adhésive','Noyau visqueux',''],
 ['reptile','Lézard cuirassé','Reptile','standard','Écailles et os','Griffes épaisses','Écaille de garde',''],
 ['hydre','Hydre des marais','Reptile','puissant','Écailles et tendons','Crocs multiples','Glande régénératrice','Cœur aux mille vies'],
 ['salamandre','Salamandre de braise','Élémentaire','standard','Écailles ignées','Cendre ardente','Glande de feu',''],
 ['givre','Gardien de givre','Élémentaire','puissant','Fragments de glace stable','Cristal glacé','Cœur de givre','Cristal de froid éternel'],
 ['foudre','Esprit des orages','Élémentaire','puissant','Poussière conductrice','Cristal de foudre','Noyau de tempête','Étincelle primordiale'],
 ['squelette','Squelette gardien','Mort-vivant','faible','Os anciens','Fragment d’os gravé','Résidu d’âme',''],
 ['spectre','Spectre des ruines','Mort-vivant','standard','Poussière spectrale','Lambeau d’ectoplasme','Essence spectrale',''],
 ['liche','Liche souveraine','Mort-vivant','legendaire','Os runiques et résidus arcaniques','Cristal de mémoire','Essence nécromantique pure','Éclat de phylactère'],
 ['automate','Automate sentinelle','Artificiel','standard','Métal et engrenages','Lentille de visée','Noyau mécanique intact',''],
 ['golem','Golem de pierre','Artificiel','puissant','Pierre dense et métal','Plaque runique','Noyau de golem','Matrice d’éveil'],
 ['chimere','Chimère des ruines','Monstre','puissant','Cuir et os composites','Corne cristalline','Organe hybride','Essence de mutation parfaite'],
 ['dragon','Dragon ancien','Dragon','legendaire','Écailles et os draconiques','Griffe de dragon','Glande élémentaire draconique','Cœur de dragon ancien']
].map(([id,name,type,tier,base,extra,rare,veryRare])=>({id,name,type,tier,base,extra,rare,veryRare}));
function diceText(tier){const [n,d,k]=tiers[tier].dice;return n+'d'+d+(k?' + '+k:'');}
function drops(m){const t=tiers[m.tier];return[{rarity:'Commun',name:m.base,chance:100,value:25,quantity:diceText(m.tier)+' unités'}, {rarity:'Bonus',name:m.extra,chance:t.extra,value:100,quantity:'1 pièce'}, {rarity:'Rare',name:m.rare,chance:t.rare,value:250,quantity:'1 pièce'},...(t.veryRare?[{rarity:'Très rare',name:m.veryRare,chance:t.veryRare,value:750,quantity:'1 pièce'}]:[])];}
function generate(encounter,rng=Math.random){
 if(!Array.isArray(encounter)||!encounter.length)throw Error('Ajoutez au moins un monstre.');
 let count=0;for(const e of encounter){if(!monsters.some(m=>m.id===e.id)||!Number.isInteger(e.quantity)||e.quantity<1||e.quantity>50)throw Error('Monstre ou quantité invalide.');count+=e.quantity;}if(count>100)throw Error('Maximum : 100 monstres par tirage.');
 const integer=max=>{const n=rng();if(!Number.isFinite(n)||n<0||n>=1)throw Error('Valeur aléatoire invalide.');return Math.floor(n*max)+1;};
 const loot=new Map(),rolls=[];
 function add(drop,quantity,monster){const key=drop.rarity+'|'+drop.name;let item=loot.get(key);if(!item){item={name:drop.name,rarity:drop.rarity,quantity:0,unitValue:drop.value,value:0,monsters:[]};loot.set(key,item);}item.quantity+=quantity;item.value+=quantity*drop.value;if(!item.monsters.includes(monster))item.monsters.push(monster);}
 for(const e of encounter){const m=monsters.find(m=>m.id===e.id),t=tiers[m.tier],possible=drops(m);for(let i=0;i<e.quantity;i++){const [n,d,k]=t.dice;let units=k;for(let j=0;j<n;j++)units+=integer(d);add(possible[0],units,m.name);const detail={monster:m.name,number:i+1,units,checks:[]};for(const drop of possible.slice(1)){const roll=integer(100),success=roll<=drop.chance;detail.checks.push({rarity:drop.rarity,chance:drop.chance,roll,success});if(success)add(drop,1,m.name);}rolls.push(detail);}}
 const items=[...loot.values()];return{encounter:encounter.map(e=>({...e})),count,items,total:items.reduce((s,x)=>s+x.value,0),rolls,created:new Date().toISOString()};
}
root.FabulaLoot={tiers,monsters,diceText,drops,generate};
})(globalThis);
