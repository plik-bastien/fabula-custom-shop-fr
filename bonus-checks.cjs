const assert=require('node:assert/strict');require('./engine.js');require('./bonus-complete.js');const F=global.Fabula;
assert.equal(F.bonus.length,40);assert.equal(new Set(F.bonus.map(q=>q.id)).size,40);
const prices={aerien:[800,900,900,1000,1200],aquatique:[1500,800,1000,1000,1200],ardent:[800,1300,600,1800,650],corrompu:[1000,1500,1300,1000,1200],glacial:[1000,1000,1800,1000,1800],mecanique:[800,600,1200,300,100],spirituel:[1000,1500,800,1000,1000],terrestre:[1800,600,800,1000,1000]};
const starred={aerien:[1,5],aquatique:[1,3,7],ardent:[3,5],corrompu:[3],glacial:[],mecanique:[3,9],spirituel:[5,7],terrestre:[7]};
const c={mode:'forge',type:'weapon',base:'shuriken',a:'DEX',b:'DEX',hands:1,damage:true,precision:false,element:'physiques',level:24,name:'',notes:''};
for(const origin of Object.keys(prices)){const qs=F.options('weapon','bonus',origin);assert.equal(qs.length,5);assert.deepEqual(qs.map(q=>q.price),prices[origin]);assert.deepEqual(qs.filter(q=>q.weaponOnly).map(q=>Number(q.roll.split('–')[0])),starred[origin]);for(const q of qs){const x=F.equipment({...c,quality:q.id});assert.equal(x.price,400+q.price);assert.equal(x.qualityOrigin,F.origins[origin].label);assert.equal(x.element,'physiques');assert.ok(x.source.includes('p. '+F.origins[origin].page));if(q.weaponOnly)assert.throws(()=>F.equipment({...c,type:'armor',base:'combat',quality:q.id}));else assert.equal(F.equipment({...c,type:'armor',base:'combat',quality:q.id}).price,150+q.price);}}
assert.match(F.bonus.find(q=>q.id==='noel-spirituel-9').effect,/vous subissez ignorent/);
assert.match(F.bonus.find(q=>q.id==='noel-aerien-7').effect,/Spéciale/);
assert.match(F.bonus.find(q=>q.id==='noel-glacial-1').effect,/toutes les créatures/);
assert.equal(F.bonus.find(q=>q.id==='bonus0').name,'Vents changeants');
console.log('40 qualités : prix, origines, restrictions d’armes, coût de forge, sources et compatibilité des anciennes fiches : OK.');
