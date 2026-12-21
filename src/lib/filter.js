import {normalize,labels} from './domain.js';
export const defaultFilters=()=>({search:'',type:'all',source:'all'});
export function filterItems(items,f){const q=normalize(f.search);return items.filter(x=>(f.type==='all'||x.type===f.type)&&(f.source==='all'||x.source?.id===f.source)&&(!q||normalize([x.name,x.effect,x.category,x.element].join(' ')).includes(q)));}
export function sortItems(items){return items.slice().sort((a,b)=>Object.keys(labels).indexOf(a.type)-Object.keys(labels).indexOf(b.type)||(a.category||'').localeCompare(b.category||'','fr')||a.name.localeCompare(b.name,'fr'));}
