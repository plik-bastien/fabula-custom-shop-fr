const assert=require('node:assert/strict'),M=require('./merchant-model.js');
const shop={version:1,id:'boutique-0123456789abcdef01234567',name:'Échoppe été',description:'Objets choisis',items:[{id:'arc',price:200},{id:'armor',price:300}]};
assert.deepEqual(M.decode(M.encode(shop)),shop);assert.throws(()=>M.decode('not-valid-JSON'));assert.throws(()=>M.validate({...shop,items:[{id:'arc',price:-1}]}));assert.throws(()=>M.validate({...shop,items:[{id:'arc',price:1},{id:'arc',price:2}]}));
const items=[{id:'arc',name:'Arc',price:200},{id:'armor',name:'Armure',price:300}];assert.equal(M.totals(items,{arc:2,armor:1}).total,700);assert.throws(()=>M.totals(items,{unknown:1}));assert.throws(()=>M.totals(items,{arc:100}));assert.throws(()=>M.receipt(shop,items,{arc:2},'PJ',399));assert.equal(M.receipt(shop,items,{arc:2},'PJ',500).balance,100);
console.log('OK : format des boutiques, panier, quantités, prix et bourse.');
