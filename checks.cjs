const assert=require('node:assert/strict');
require('./engine.js');
const F=global.Fabula;
const c={mode:'forge',type:'weapon',base:'shuriken',a:'DEX',b:'DEX',hands:1,damage:true,precision:false,element:'physiques',quality:'multi',level:24,name:'',notes:''};
let x=F.equipment(c);assert.equal(x.price,1400);assert.equal(x.damage,8);assert.equal(x.fee,140);assert.equal(x.minimumLevel,24);assert.equal(x.eligible,true);assert.equal(x.martial,false);
assert.equal(F.equipment({...c,level:23}).eligible,false);
assert.equal(F.equipment({...c,hero:true}).fee,0);
assert.equal(F.equipment({...c,precision:true}).price,1500);
assert.equal(F.equipment({...c,element:'feu'}).price,1500);
x=F.equipment({...c,base:'epee2',a:'DEX',b:'PUI',hands:1,damage:false,quality:'none'});assert.equal(x.damage,6);assert.equal(x.martial,true);
x=F.equipment({...c,base:'shuriken',hands:2,damage:false,quality:'none'});assert.equal(x.hands,1);assert.equal(x.damage,4);
x=F.equipment({...c,base:'dague',precision:true,damage:false,quality:'none'});assert.equal(x.precision,1);assert.equal(x.price,200);
assert.throws(()=>F.equipment({...c,type:'armor',base:'combat',quality:'multi'}));
assert.equal(F.equipment({...c,type:'armor',base:'combat',quality:'health'}).price,2150);
assert.equal(F.equipment({...c,type:'accessory',base:'accessoire',quality:'res',variant:'feu'}).price,700);
assert.equal(F.consumable({name:'',consumable:'remede'}).pi,3);
assert.equal(F.consumable({name:'',consumable:'fragment',piElement:'glace'}).effect,'Une créature subit 10 dégâts de glace.');
assert.equal(F.consumable({name:'Potion maison',consumable:'custom',piCost:4,piEffect:'Effet validé'}).home,true);
assert.equal(F.options('armor','bonus','aerien').length,1);
assert.equal(F.variants('double').length,28);
const shopping=F.shoppingList(F.equipment(c));
assert.equal(shopping.total,1400);assert.equal(shopping.rows.length,4);
assert.equal(shopping.rows.find(r=>r.reason==='Multi').material,'Cristal prismatique');
assert.equal(shopping.rows.find(r=>r.reason==='Multi').quantity,2);
assert.equal(F.shoppingList(F.equipment(c),'creature').rows.find(r=>r.reason==='Multi').material,'Faisceau de dards ramifiés');
assert.equal(F.shoppingList(F.equipment({...c,quality:'none'})).total,400);
assert.equal(F.shoppingList(F.equipment({...c,quality:'res',variant:'feu'})).rows.at(-1).material,'Cristal chargé de feu');
assert.equal(F.shoppingList(F.equipment({...c,quality:'res',variant:'glace'})).rows.at(-1).material,'Cristal chargé de glace');
assert.equal(F.shoppingList(F.equipment({...c,type:'accessory',base:'accessoire',quality:'res',variant:'feu'})).total,700);
for(const b of F.bases)for(const q of F.options(b.type)){const item=F.equipment({...c,type:b.type,base:b.id,a:b.a,b:b.b,hands:b.hands,quality:q.id});assert.ok(Number.isFinite(item.price));assert.ok(item.price>=0);assert.ok(item.effect);for(const source of ['terrain','creature']){const list=F.shoppingList(item,source);assert.equal(list.total,item.price);assert.ok(list.rows.every(r=>r.material&&!r.material.includes('undefined')&&r.quantity>0));assert.equal(list.rows.reduce((s,r)=>s+r.quantity*r.unitValue,0),item.price);}}
console.log('Calculs de forge, restrictions, variantes, consommables et compatibilité des bases : OK.');

for(const [bonus,price] of [[1,800],[2,2000],[3,3600]]){const c2={...c,type:'armor',base:'acier',quality:'armor-def-'+bonus};let item=F.equipment(c2);assert.equal(item.def,String(12+bonus));assert.equal(item.price,300+price);assert.equal(item.home,true);assert.equal(item.defenseBonus,bonus);item=F.equipment({...c2,base:'combat'});assert.equal(item.def,'DEX + '+(1+bonus));assert.equal(item.mdef,'INT + 1');assert.throws(()=>F.equipment({...c2,type:'weapon',base:'shuriken'}));}
console.log('Renforts maison : Défense fixe et DEX, prix, restrictions et absence de bonus magique : OK.');

let shield=F.equipment({...c,type:'shield',base:'bouclier',quality:'armor-def-2'});assert.equal(shield.def,'+4');assert.equal(shield.mdef,'—');
shield=F.equipment({...c,type:'shield',base:'bouclier',quality:'armor-mdef-2'});assert.equal(shield.def,'+2');assert.equal(shield.mdef,'+2');
shield=F.equipment({...c,type:'shield',base:'bouclierRune',quality:'armor-mdef-2'});assert.equal(shield.mdef,'+4');
assert.equal(F.equipment({...c,type:'armor',base:'combat',quality:'armor-mdef-3'}).mdef,'INT + 4');
assert.equal(F.equipment({...c,type:'armor',base:'soie',quality:'initiative'}).init,3);
assert.equal(F.qualityFamily(F.qualities.find(q=>q.id==='armor-def-2')),'defense');assert.equal(F.qualityFamily(F.qualities.find(q=>q.id==='anti')),'state');assert.equal(F.qualityFamily(F.qualities.find(q=>q.id==='spell')),'boost');
console.log('Boucliers, Défense magique, initiative et catégories : OK.');
