import {normalize,labels,sourceTitle,minimumLevel} from './domain.js';
export const defaultFilters=()=>({search:'',type:'all',source:'all',maxLevel:''});
export function withinMaxLevel(item,value){const max=Number(value);return !Number.isFinite(max)||max<1||minimumLevel(item)<=Math.floor(max);}
export function filterItems(items,f){const q=normalize(f.search);return items.filter(x=>withinMaxLevel(x,f.maxLevel)&&(f.type==='all'||x.type===f.type)&&(f.source==='all'||x.source?.id===f.source)&&(!q||normalize([x.name,x.effect,x.category,x.element].join(' ')).includes(q)));}
export function sortItems(items){return items.slice().sort((a,b)=>Object.keys(labels).indexOf(a.type)-Object.keys(labels).indexOf(b.type)||(a.category||'').localeCompare(b.category||'','fr')||((a.source?.id==='S15'?-1:a.creation?1:0)-(b.source?.id==='S15'?-1:b.creation?1:0))||sourceTitle(a).localeCompare(sourceTitle(b),'fr')||a.name.localeCompare(b.name,'fr'));}
