'use strict';
(function(){
const icons=globalThis.FabulaBookIcons,dialog=$('itemImageDialog');
let snapshots=[],filename='',previewUrl='',renderNumber=0,visualCallback=null,imageOptions={};
globalThis.FabulaCard={visualId:'',visualEffect:'none',visualColor:'',openItems,chooseIcon,attributes};
function wrap(ctx,text,width){const lines=[];for(const paragraph of String(text||'').split('\n')){let line='';for(const word of paragraph.split(/\s+/)){const trial=line?line+' '+word:word;if(ctx.measureText(trial).width<=width){line=trial;continue;}if(line){lines.push(line);line='';}let piece='';for(const ch of word){if(piece&&ctx.measureText(piece+ch).width>width){lines.push(piece);piece='';}piece+=ch;}line=piece;}lines.push(line);}return lines;}
function loadIcon(data){return new Promise((resolve,reject)=>{const img=new Image();img.onload=()=>resolve(img);img.onerror=()=>reject(Error('Impossible de charger le visuel du livre.'));img.src=data;});}
function font(ctx,size,bold=false,serif=false){ctx.font=(bold?'bold ':'')+size+'px '+(serif?'Georgia':'Arial');}
function lines(ctx,text,x,y,height,color='#263f39'){ctx.fillStyle=color;for(const line of text){ctx.fillText(line,x,y);y+=height;}}
function selectedIcon(x){return FabulaVisuals.resolve(x.type,x.config.base,x.config.visualId);}
function attributes(x){const bits=[],normalize=s=>String(s||'').trim().toLocaleLowerCase('fr');if(x.type==='weapon')bits.push(x.hands===1?'Une main':x.hands===2?'Deux mains':'Mains non précisées',x.range,'Catégorie '+x.category);else if(x.type==='armor')bits.push('Armure');else if(x.type==='shield')bits.push('Une main','Bouclier');else bits.push('Accessoire');if(x.martial)bits.push('Martial');const parts=String(x.effect||'').split('◆'),metadata=new Set([x.category,x.range,'Une main','Deux mains','Armure','Bouclier','Accessoire'].filter(Boolean).map(normalize));while(parts.length>1&&metadata.has(normalize(parts[0])))parts.shift();const effect=parts.join(' ◆ ').trim();if(x.quality==='Aucune qualité')bits.push('Aucune qualité');else if(['Qualité du livre','Personnalisations du livre'].includes(x.quality))bits.push(effect);else bits.push(x.quality+(x.home?' (maison)':'')+' : '+effect);if(x.notes)bits.push(x.notes);return bits.filter(Boolean).join(' ◆ ');}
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
async function createImage(){const token=++renderNumber;if(!snapshots.length)return;$('downloadItemImage').disabled=true;$('imageStatus').textContent='Préparation de '+snapshots.length+' objet(s)…';try{
 const canvas=document.createElement('canvas'),ctx=canvas.getContext('2d');const entries=snapshots.map(x=>layout(ctx,x)),height=entries.reduce((s,e)=>s+e.height,0);
 if(height>25000)throw Error('Image trop haute : réduisez le panier ou les notes des objets.');
 const images=await Promise.all(snapshots.map(x=>FabulaVisuals.render(selectedIcon(x),x.config).then(loadIcon)));if(token!==renderNumber)return;
 canvas.width=1600;canvas.height=height;ctx.fillStyle='#fffefa';ctx.fillRect(0,0,1600,height);let y=0;entries.forEach((entry,i)=>{draw(ctx,entry,y,images[i]);y+=entry.height;});
 const blob=await new Promise(resolve=>canvas.toBlob(resolve,'image/png'));if(!blob)throw Error('Export PNG indisponible.');if(token!==renderNumber)return;
 if(previewUrl)URL.revokeObjectURL(previewUrl);previewUrl=URL.createObjectURL(blob);$('itemImagePreview').src=previewUrl;$('itemImagePreview').hidden=false;$('itemImagePreview').alt=snapshots.map(x=>x.name).join(' ; ');
 let offset=0;$('imageHotspots').replaceChildren();entries.forEach((entry,index)=>{const button=document.createElement('button');button.type='button';button.className='imageHotspot';button.dataset.visualIndex=index;button.dataset.visualId=selectedIcon(entry.x).id;button.dataset.visualEffect=FabulaVisuals.style(entry.x.config).effect;button.style.top=(offset/height*100)+'%';button.style.height=(entry.height/height*100)+'%';button.setAttribute('aria-label','Changer le visuel de '+entry.x.name);button.title='Changer le visuel de '+entry.x.name;button.onclick=()=>openPicker(index);$('imageHotspots').append(button);offset+=entry.height;});
 filename=snapshots.length>1?'panier-equipements.png':(snapshots[0].name.normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/[^a-zA-Z0-9]+/g,'-').replace(/^-|-$/g,'').slice(0,70)||'equipement')+'.png';
 if(imageOptions.filename)filename=imageOptions.filename;
 $('downloadItemImage').disabled=false;$('imageStatus').textContent='Image prête · '+snapshots.length+' objet(s) · 1600 × '+height+' pixels.';
 }catch(error){if(token===renderNumber)$('imageStatus').textContent=error.message;}}
function openPicker(index){chooseIcon(snapshots[index],(id,style)=>{Object.assign(snapshots[index].config,{visualId:id},style);if(visualCallback)visualCallback(index,id,style);createImage();});}
let pickerGeneration=0;
function chooseIcon(x,onSelect){
 const selected=selectedIcon(x),choices=icons.filter(i=>FabulaVisuals.compatible(i,x.type));let draft=FabulaVisuals.style(x.config),source='generated';
 $('iconPickerObject').textContent=x.name;
 function redraw(){const generation=++pickerGeneration;const shown=choices.filter(icon=>source==='all'||(source==='generated'?icon.generated:!icon.generated));$('iconPickerCount').textContent=shown.length+' visuels affichés · '+choices.filter(i=>i.generated).length+' créations et '+choices.filter(i=>!i.generated).length+' icônes du livre disponibles';$('visualSourceChoices').innerHTML=[['generated','Créations'],['book','Livre'],['all','Tous']].map(([id,label])=>'<button type="button" data-visual-source="'+id+'" aria-pressed="'+(source===id)+'">'+label+'</button>').join('');$('visualSourceChoices').querySelectorAll('[data-visual-source]').forEach(button=>button.onclick=()=>{source=button.dataset.visualSource;redraw();});
  $('visualColorInput').value=draft.color;$('visualColorValue').textContent=draft.color;
  $('visualEffectChoices').innerHTML=FabulaVisuals.effects.map(e=>'<button type="button" class="effectChoice" data-visual-effect="'+e.id+'" aria-pressed="'+(e.id===draft.effect)+'"><span style="background:'+e.color+'"></span>'+esc(e.name)+'</button>').join('');
  $('visualEffectChoices').querySelectorAll('[data-visual-effect]').forEach(button=>button.onclick=()=>{const effect=FabulaVisuals.effects.find(e=>e.id===button.dataset.visualEffect);draft={effect:effect.id,color:effect.color};redraw();});
  $('iconCarousel').innerHTML=shown.map(icon=>'<button type="button" class="iconChoice" data-icon-id="'+icon.id+'" aria-pressed="'+(icon.id===selected.id)+'"><img src="'+icon.data+'" alt=""><span>'+esc(icon.name)+'</span></button>').join('');
  $('iconCarousel').querySelectorAll('[data-icon-id]').forEach(button=>{const icon=choices.find(i=>i.id===button.dataset.iconId);FabulaVisuals.render(icon,{visualEffect:draft.effect,visualColor:draft.color}).then(data=>{if(generation===pickerGeneration&&button.isConnected)button.querySelector('img').src=data;}).catch(()=>{});button.onclick=()=>{$('iconPickerDialog').close();onSelect(icon.id,{visualEffect:draft.effect,visualColor:draft.color});};});
 }
 $('visualColorInput').oninput=()=>{draft={effect:draft.effect==='none'?'custom':draft.effect,color:$('visualColorInput').value};redraw();};
 redraw();$('iconPickerDialog').showModal();const active=$('iconCarousel').querySelector('[aria-pressed="true"]')||$('iconCarousel').querySelector('.iconChoice');if(active){active.scrollIntoView({block:'nearest',inline:'center'});active.focus({preventScroll:true});}
}
function openItems(items,onVisualChange=null,options={}){imageOptions=options;snapshots=JSON.parse(JSON.stringify(items));if(!snapshots.length)return;visualCallback=onVisualChange;$('imageDialogTitle').textContent=options.title||(snapshots.length>1?'Bandeaux du panier':'Bandeau de l’objet');$('imageHotspots').replaceChildren();if(!dialog.open)dialog.showModal();createImage();}
$('generateItemImage').onclick=()=>{const x=JSON.parse(JSON.stringify(current));x.config.visualId=FabulaCard.visualId||x.config.visualId;x.config.visualEffect=FabulaCard.visualEffect;x.config.visualColor=FabulaCard.visualColor;openItems([x],(_,id,style)=>{FabulaCard.visualId=id;FabulaCard.visualEffect=style.visualEffect;FabulaCard.visualColor=style.visualColor;});};
$('chooseVisual').onclick=()=>chooseIcon(F.equipment(config()),(id,style)=>{FabulaCard.visualId=id;FabulaCard.visualEffect=style.visualEffect;FabulaCard.visualColor=style.visualColor;render();feedback('Visuel sélectionné : '+icons.find(i=>i.id===id).name);});
$('closeIconPicker').onclick=()=>$('iconPickerDialog').close();
$('iconCarousel').addEventListener('keydown',event=>{const choices=[...$('iconCarousel').querySelectorAll('.iconChoice')],i=choices.indexOf(document.activeElement),columns=getComputedStyle($('iconCarousel')).gridTemplateColumns.split(' ').length;let next;if(event.key==='ArrowRight')next=Math.min(choices.length-1,i+1);else if(event.key==='ArrowLeft')next=Math.max(0,i-1);else if(event.key==='ArrowDown')next=Math.min(choices.length-1,i+columns);else if(event.key==='ArrowUp')next=Math.max(0,i-columns);else if(event.key==='Home')next=0;else if(event.key==='End')next=choices.length-1;else return;event.preventDefault();choices[next].focus();choices[next].scrollIntoView({block:'nearest',inline:'center',behavior:'smooth'});});
$('downloadItemImage').onclick=()=>{if(!previewUrl||$('downloadItemImage').disabled)return;const a=document.createElement('a');a.href=previewUrl;a.download=filename;a.click();};
$('closeItemImage').onclick=()=>dialog.close();dialog.addEventListener('close',()=>{renderNumber++;if(previewUrl){URL.revokeObjectURL(previewUrl);previewUrl='';}$('itemImagePreview').removeAttribute('src');$('itemImagePreview').hidden=true;$('imageHotspots').replaceChildren();if($('iconPickerDialog').open)$('iconPickerDialog').close();});
for(const id of ['base','type'])$(id).addEventListener('change',()=>{FabulaCard.visualId='';FabulaCard.visualEffect='none';FabulaCard.visualColor='';});
})();
