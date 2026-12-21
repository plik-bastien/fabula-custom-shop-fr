/* Données publiques d'une boutique statique. Aucun compte ni écriture serveur. */
(function(root){
'use strict';
const VERSION=1,MAX_ITEMS=350,MAX_PRICE=1000000,MAX_LINK=250000;
function validate(input){
 if(!input||input.version!==VERSION||typeof input.id!=='string'||!/^[a-zA-Z0-9_-]{1,80}$/.test(input.id))throw Error('Identifiant de boutique invalide.');
 if(typeof input.name!=='string'||!input.name.trim()||input.name.length>100)throw Error('Donnez un nom à la boutique (100 caractères maximum).');
 if(typeof input.description!=='string'||input.description.length>1500)throw Error('Description trop longue.');
 if(!Array.isArray(input.items)||!input.items.length||input.items.length>MAX_ITEMS)throw Error('Choisissez entre 1 et '+MAX_ITEMS+' équipements.');
 const seen=new Set(),items=input.items.map(x=>{
  if(!x||typeof x.id!=='string'||x.id.length>120||seen.has(x.id))throw Error('Référence absente ou répétée.');seen.add(x.id);
  if(!Number.isInteger(x.price)||x.price<0||x.price>MAX_PRICE)throw Error('Prix invalide : entier entre 0 et '+MAX_PRICE+' z.');
  const entry={id:x.id,price:x.price};
  if(x.config!==undefined){if(!x.config||typeof x.config!=='object'||Array.isArray(x.config)||x.config.mode!=='forge'||typeof x.config.name!=='string'||x.config.name.length>100||JSON.stringify(x.config).length>12000)throw Error('Création invalide.');entry.config=JSON.parse(JSON.stringify(x.config));}
  return entry;
 });
 return {version:VERSION,id:input.id,name:input.name.trim(),description:input.description,items};
}
function encode(input){const json=JSON.stringify(validate(input)),bytes=new TextEncoder().encode(json);let binary='';for(const b of bytes)binary+=String.fromCharCode(b);const result=btoa(binary).replace(/\+/g,'-').replace(/\//g,'_').replace(/=+$/,'');if(result.length>MAX_LINK)throw Error('Boutique trop volumineuse pour un lien. Réduisez les notes des créations.');return result;}
function decode(encoded){if(typeof encoded!=='string'||encoded.length>MAX_LINK||!/^[a-zA-Z0-9_-]+$/.test(encoded))throw Error('Lien de boutique invalide.');try{const bytes=Uint8Array.from(atob(encoded.replace(/-/g,'+').replace(/_/g,'/')),c=>c.charCodeAt(0));return validate(JSON.parse(new TextDecoder('utf-8',{fatal:true}).decode(bytes)));}catch(e){throw Error('Lien de boutique invalide : '+e.message);}}
function totals(items,cart){let quantity=0,total=0;const lines=[];for(const [id,count] of Object.entries(cart)){const item=items.find(x=>x.id===id);if(!item||!Number.isInteger(count)||count<1||count>99)throw Error('Quantité invalide dans le panier.');const line={id,name:item.name,quantity:count,unitPrice:item.price,total:item.price*count};lines.push(line);quantity+=count;total+=line.total;}return {quantity,total,lines};}
function receipt(shop,items,cart,player,budget){const sum=totals(items,cart);if(!sum.quantity)throw Error('Le panier est vide.');if(typeof player!=='string'||!player.trim()||player.length>100)throw Error('Indiquez le nom du personnage.');if(budget!==null&&(!Number.isInteger(budget)||budget<sum.total))throw Error('Le personnage ne dispose pas d’assez de zénits.');return {version:1,shopId:shop.id,shopName:shop.name,player:player.trim(),...sum,budget,balance:budget===null?null:budget-sum.total,status:'À valider par le MJ'};}
root.FabulaMerchantModel={validate,encode,decode,totals,receipt,MAX_PRICE};
if(typeof module!=='undefined'&&module.exports)module.exports=root.FabulaMerchantModel;
})(globalThis);
