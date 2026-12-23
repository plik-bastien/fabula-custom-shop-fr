import '../../engine.js';
import '../../bonus-complete.js';
import '../../icon-effects.js';
export const F=globalThis.Fabula;
export const visuals=globalThis.FabulaVisuals;
export const labels={weapon:'Armes',armor:'Armures',shield:'Boucliers',accessory:'Accessoires',module:'Modules de véhicule'};
export const money=n=>new Intl.NumberFormat('fr-FR',{maximumFractionDigits:2}).format(n||0)+' z';
export const normalize=s=>String(s||'').normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase();
export const clone=x=>JSON.parse(JSON.stringify(x));
export function columns(x){if(x.type==='weapon')return [['Précision','['+x.attrs.join(' + ')+']'+(x.precision?' +'+x.precision:'')],['Dégâts','[VH + '+x.damage+'] '+x.element]];if(['armor','shield'].includes(x.type))return [['Défense',x.def],['Défense magique',x.mdef],['Initiative',(x.init>0?'+':'')+(x.init||0)]];return [];}
export function snapshot(x,index=0){const form=x.forms?.[index],item=clone({...x,...form});if(form&&x.forms.length>1)item.name=x.name+' · '+form.label;item.config={...x.config,mode:'forge',base:item.config?.base||item.base,visualId:x.config?.visualId||x.visualId||'',visualEffect:x.config?.visualEffect||'none'};if(x.type==='module'){item.type=item.attrs?'weapon':'accessory';item.effect='Module de véhicule (Pilote). '+item.effect;}item.quality=x.quality||'Qualité du livre';item.notes=[x.notes,x.editorialNote].filter(Boolean).join(' ');return item;}
export function effectText(x){const parts=String(x.effect||'').split('◆');if(parts.length>1&&normalize(parts[0].trim())===normalize(x.category))parts.shift();return parts.join(' ◆ ').trim();}

export function sourceTitle(item){if(item.creation||item.source?.id==='created')return 'Créations de la forge';return item.source?.title||(typeof item.source==='string'?item.source:'Source non précisée');}

export function minimumLevel(item){return Number.isFinite(item.minimumLevel)?item.minimumLevel:Math.ceil(Number(item.price||0)/60);}
