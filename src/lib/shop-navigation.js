import {normalize} from './domain.js';

// Navigation de boutique : regroupements d’affichage, sans effet sur les règles.
const weapons={sword:['Épées','epee'],bow:['Arcs','arc'],crossbow:['Arbalètes','arbalete'],rifle:['Fusils','pistolet'],pistol:['Pistolets','pistolet'],staff:['Bâtons','baton'],grimoire:['Grimoires','grimoire'],axe:['Haches','hache'],hammer:['Marteaux','marteau'],spear:['Lances','lance'],dagger:['Dagues','dague'],throwing:['Armes de jet','shuriken'],fist:['Armes de lutte','poing'],chain:['Armes articulées','chaine'],other:['Autres armes','epee']};
const accessories={ring:['Anneaux','book-s15-288-2'],gloves:['Gants','book-s15-288-2'],boots:['Bottes et chaussures','book-s15-288-2'],belt:['Ceintures','book-s15-288-2'],jewel:['Bijoux et talismans','book-s15-288-2'],cloak:['Capes et manteaux','book-s15-288-2'],other:['Autres accessoires','book-s15-288-2']};
function weaponGroup(x){
  const name=normalize(x.name),base=x.config?.base||x.base,category=normalize(x.category);
  if(/fusil|carabine|mousquet/.test(name))return 'rifle';
  const groups={epee:'sword',epee2:'sword',katana:'sword',rapiere:'sword',arc:'bow',arbalete:'crossbow',pistolet:'pistol',baton:'staff',grimoire:'grimoire',hache:'axe',hache2:'axe',marteau:'hammer',lance:'spear',lance2:'spear',dague:'dagger',shuriken:'throwing',poing:'fist',chaine:'chain'};
  return groups[base]||({'epee':'sword',arc:'bow','arme a feu':'pistol',arcanique:'staff',lourde:'axe',lance:'spear',dague:'dagger',jet:'throwing',lutte:'fist',articulee:'chain'}[category])||'other';
}
export function shopGroup(x){
  if(x.type==='weapon'||x.type==='module')return weaponGroup(x);
  if(x.type==='armor')return x.martial?'armor':'clothes';
  if(x.type==='shield')return (x.config?.base||x.base)==='bouclierRune'?'runic':'shield';
  const name=normalize(x.name);
  if(/anneau|bague/.test(name))return 'ring';
  if(/gant|mitain/.test(name))return 'gloves';
  if(/botte|chaussure|sandale/.test(name))return 'boots';
  if(/ceinture/.test(name))return 'belt';
  if(/collier|pendentif|amulette|talisman|bijou|broche|bracelet/.test(name))return 'jewel';
  if(/cape|manteau/.test(name))return 'cloak';
  return 'other';
}
export function shopSubcategories(type,items){
  const groups=type==='weapon'||type==='module'?weapons:type==='armor'?{clothes:['Vêtements et tenues','gen-armure-simple'],armor:['Armures','gen-armure-simple']}:type==='shield'?{shield:['Boucliers classiques','bouclier'],runic:['Boucliers runiques','bouclierRune']}:accessories;
  return Object.entries(groups).map(([id,[name,icon]])=>({id,name,icon,count:items.filter(x=>shopGroup(x)===id).length})).filter(x=>x.count>0);
}
