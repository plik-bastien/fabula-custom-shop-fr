import {money,visuals} from './domain.js';
function wrap(ctx,text,width){const lines=[];for(const paragraph of String(text||'').split('\n')){let line='';for(const word of paragraph.split(/\s+/)){const trial=line?line+' '+word:word;if(ctx.measureText(trial).width<=width){line=trial;continue;}if(line){lines.push(line);line='';}let piece='';for(const ch of word){if(piece&&ctx.measureText(piece+ch).width>width){lines.push(piece);piece='';}piece+=ch;}line=piece;}lines.push(line);}return lines;}
function loadIcon(data){return new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>reject(Error('Impossible de charger le visuel du livre.'));img.src=data;});}
function font(ctx,size,bold=false,serif=false){ctx.font=(bold?'bold ':'')+size+'px '+(serif?'Georgia':'Arial');}
function lines(ctx,text,x,y,height,color='#263f39'){ctx.fillStyle=color;for(const line of text){ctx.fillText(line,x,y);y+=height;}}
function selectedIcon(x){return visuals.resolve(x.type,x.config.base,x.config.visualId);}
export function attributes(x){const bits=[],normalize=s=>String(s||'').trim().toLocaleLowerCase('fr');if(x.type==='weapon')bits.push(x.hands===1?'Une main':x.hands===2?'Deux mains':'Mains non précisées',x.range,'Catégorie '+x.category);else if(x.type==='armor')bits.push('Armure');else if(x.type==='shield')bits.push('Une main','Bouclier');else bits.push('Accessoire');if(x.martial)bits.push('Martial');const parts=String(x.effect||'').split('◆'),metadata=new Set([x.category,x.range,'Une main','Deux mains','Armure','Bouclier','Accessoire'].filter(Boolean).map(normalize));while(parts.length>1&&metadata.has(normalize(parts[0])))parts.shift();const effect=parts.join(' ◆ ').trim();if(x.quality==='Aucune qualité')bits.push('Aucune qualité');else if(['Qualité du livre','Personnalisations du livre'].includes(x.quality))bits.push(effect);else bits.push(x.quality+(x.home?' (maison)':'')+' : '+effect);if(x.notes)bits.push(x.notes);return bits.filter(Boolean).join(' ◆ ');}
function layout(ctx,x){
 const left=180,W=1600,ends=x.type==='weapon'?[640,820,1160]:x.type==='accessory'?[1300]:[660,850,1110,1390];
 font(ctx,30,true,true);const name=wrap(ctx,x.name,ends[0]-left-22);
 const values=x.type==='weapon'?[money(x.price),'['+x.attrs.join(' + ')+']'+(x.precision?' +'+x.precision:''),'[VH + '+x.damage+'] '+x.element]:x.type==='accessory'?[money(x.price)]:[money(x.price),'Déf. '+x.def,'Déf. M. '+x.mdef,'Init. '+(x.init>=0?'+':'')+(x.init||0)];
 font(ctx,25);const stats=values.map((v,i)=>wrap(ctx,v,(ends[i+1]||W-24)-ends[i]-18));
 const firstH=Math.max(70,name.length*36+30,...stats.map(l=>l.length*32+30));
 font(ctx,24);const details=wrap(ctx,attributes(x),W-left-30);
 return {x,ends,name,stats,firstH,details,height:Math.max(156,firstH+details.length*31+29)};
}
function draw(ctx,entry,y,img){const {x,ends,name,stats,firstH,details,height}=entry;
 ctx.fillStyle='#fffefa';ctx.fillRect(0,y,1600,height);ctx.fillStyle='#e7efe8';ctx.fillRect(160,y,1440,firstH);
 ctx.strokeStyle='#9cb1a3';ctx.lineWidth=1;ctx.beginPath();ctx.moveTo(160,y);ctx.lineTo(160,y+height);ctx.moveTo(160,y+firstH);ctx.lineTo(1600,y+firstH);ctx.stroke();
 ctx.imageSmoothingEnabled=false;ctx.drawImage(img,24,y+(height-112)/2,112,112);
 font(ctx,30,true,true);lines(ctx,name,180,y+41,36);font(ctx,25);stats.forEach((v,i)=>lines(ctx,v,ends[i],y+40,32));
 font(ctx,24);lines(ctx,details,180,y+firstH+35,31);
}

export async function generateImage(items){const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d'),entries=items.map(x=>layout(ctx,x)),height=entries.reduce((s,e)=>s+e.height,0);if(height>25000)throw Error('Image trop haute : réduisez la liste ou les notes.');const images=await Promise.all(items.map(x=>visuals.render(selectedIcon(x),x.config).then(loadIcon)));canvas.width=1600;canvas.height=height;let y=0;entries.forEach((entry,i)=>{draw(ctx,entry,y,images[i]);y+=entry.height;});const blob=await new Promise(r=>canvas.toBlob(r,'image/png'));if(!blob)throw Error('Export PNG indisponible.');return {blob,width:1600,height,heights:entries.map(x=>x.height)};}
