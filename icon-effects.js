'use strict';
(function(){
const effects=[{id:'none',name:'Naturel',color:'#9c8873'},{id:'fire',name:'Feu',color:'#f06a28'},{id:'ice',name:'Glace',color:'#62c8ee'},{id:'lightning',name:'Foudre',color:'#f5cf36'},{id:'earth',name:'Terre',color:'#a3824f'},{id:'air',name:'Air',color:'#68d0bd'},{id:'light',name:'Lumière',color:'#eec86b'},{id:'dark',name:'Ténèbres',color:'#9163d2'},{id:'poison',name:'Poison',color:'#8cbd42'},{id:'custom',name:'Personnalisé',color:'#da65a4'}];
const aliases={'gen-cartes-simple':'gen-cartes','gen-cartes-arcaniques-simple':'gen-cartes-arcaniques','gen-des-simple':'gen-des','gen-epee-simple':'gen-epee-brasier','gen-hache-simple':'gen-hache-givre','gen-bouclier-simple':'gen-bouclier-orage','gen-armure-simple':'gen-armure-runique','gen-arc-simple':'arc','gen-pistolet-simple':'pistolet','gen-baton-simple':'baton','gen-lance-simple':'lance'};
const cache=new Map(),loaded=new Map();
function compatible(icon,type){return icon.type===type||icon.types?.includes(type);}
function resolve(type,base,id){const mapped=aliases[id]||id;return FabulaBookIcons.find(i=>i.id===id&&compatible(i,type))||FabulaBookIcons.find(i=>i.id===mapped&&compatible(i,type))||FabulaBookIcons.find(i=>i.id===base)||FabulaBookIcons.find(i=>compatible(i,type));}
function style(config={}){const effect=effects.find(e=>e.id===config.visualEffect)||effects[0];return{effect:effect.id,color:/^#[0-9a-f]{6}$/i.test(config.visualColor||'')?config.visualColor:effect.color};}
function load(data){if(!loaded.has(data))loaded.set(data,new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>reject(Error('Visuel indisponible'));img.src=data;}));return loaded.get(data);}
function hsl(r,g,b){r/=255;g/=255;b/=255;const max=Math.max(r,g,b),min=Math.min(r,g,b),d=max-min,l=(max+min)/2;let h=0,s=0;if(d){s=d/(1-Math.abs(2*l-1));if(max===r)h=((g-b)/d)%6;else if(max===g)h=(b-r)/d+2;else h=(r-g)/d+4;h=(h*60+360)%360;}return[h,s,l];}
function rgb(h,s,l){const c=(1-Math.abs(2*l-1))*s,x=c*(1-Math.abs((h/60)%2-1)),m=l-c/2;const a=h<60?[c,x,0]:h<120?[x,c,0]:h<180?[0,c,x]:h<240?[0,x,c]:h<300?[x,0,c]:[c,0,x];return a.map(v=>Math.round((v+m)*255));}
function tint(ctx,size,color){const target=hsl(parseInt(color.slice(1,3),16),parseInt(color.slice(3,5),16),parseInt(color.slice(5,7),16)),image=ctx.getImageData(0,0,size,size),p=image.data;for(let i=0;i<p.length;i+=4){if(p[i+3]<128)continue;const [h,s,l]=hsl(p[i],p[i+1],p[i+2]);if(l<.17||l>.95)continue;const wood=h>=12&&h<=55&&s>.25&&l<.6;if(wood)continue;const gray=target[1]<.05;const out=rgb(target[0],gray?0:s<.18?target[1]*.4:Math.max(.4,Math.min(.86,target[1])),gray?Math.max(.05,Math.min(.96,target[2]+(l-.5)*.45)):l);p[i]=out[0];p[i+1]=out[1];p[i+2]=out[2];}ctx.putImageData(image,0,0);}
function magic(ctx,effect,color){const target=hsl(parseInt(color.slice(1,3),16),parseInt(color.slice(3,5),16),parseInt(color.slice(5,7),16)),bright=rgb(target[0],.85,.78);const light='rgb('+bright.join(',')+')';const scale=ctx.canvas.width/64;const block=(x,y,w=2,h=w,c=color)=>{ctx.fillStyle=c;ctx.fillRect(Math.round(x*scale),Math.round(y*scale),Math.max(1,Math.round(w*scale*.65)),Math.max(1,Math.round(h*scale*.65)));};
 const star=(x,y)=>{block(x-2,y,6,2);block(x,y-2,2,6);block(x,y,2,2,light);};
 if(effect==='fire'){for(const [x,y] of [[6,17],[53,39]]){block(x,y,3,7);block(x+2,y-3,3,7);block(x+1,y+3,3,3,light);}block(47,6);}
 else if(effect==='ice'){star(7,14);star(54,44);block(49,8,2,4,light);}
 else if(effect==='lightning'){for(const [x,y] of [[4,15],[53,38]]){block(x+2,y,4,2);block(x,y+2,4,2);block(x+2,y+4,4,2);block(x,y+6,3,2,light);}block(48,6);}
 else if(effect==='earth'){for(const [x,y] of [[5,40],[52,17],[47,53]]){block(x,y,4,3);block(x+1,y-1,2,5,light);}}
 else if(effect==='air'){for(const [x,y] of [[4,14],[51,42]]){block(x,y,7,2);block(x+5,y+2,2,3);block(x+1,y+4,5,2,light);}}
 else if(effect==='light'){star(7,12);star(54,44);block(47,7,2,2,light);}
 else if(effect==='dark'){for(const [x,y] of [[6,14],[53,43]]){block(x,y,2,6);block(x+2,y-2,4,2);block(x+2,y+6,4,2);block(x+4,y,2,2,light);}}
 else if(effect==='poison'){for(const [x,y] of [[6,15],[53,42]]){block(x+1,y,2,2);block(x,y+2,4,4);block(x+1,y+3,2,2,light);}block(48,6);}
 else {star(7,14);star(54,43);}
}
function render(icon,config={}){const s=style(config),key=icon.id+'|'+s.effect+'|'+s.color;if(!cache.has(key))cache.set(key,(async()=>{if(s.effect==='none')return icon.data;const img=await load(icon.data),base=document.createElement('canvas');base.width=base.height=112;const b=base.getContext('2d');b.imageSmoothingEnabled=false;b.drawImage(img,0,0,base.width,base.height);tint(b,base.width,s.color);const canvas=document.createElement('canvas');canvas.width=canvas.height=112;const ctx=canvas.getContext('2d');ctx.imageSmoothingEnabled=false;ctx.drawImage(base,0,0,112,112);magic(ctx,s.effect,s.color);return canvas.toDataURL('image/png');})().catch(error=>{cache.delete(key);throw error;}));return cache.get(key);}
globalThis.FabulaVisuals={effects,style,resolve,compatible,render};
})();
