<script setup>
import {ref,watch,nextTick,onBeforeUnmount} from 'vue';
import {state,chooseIcon} from '../state.js';
import {generateImage} from '../lib/image.js';
const dialog=ref(),url=ref(''),error=ref(''),busy=ref(false),heights=ref([]),total=ref(0);let version=0;
watch(()=>state.preview,async value=>{const token=++version;if(!value){dialog.value?.close();return;}await nextTick();if(!dialog.value.open)dialog.value.showModal();busy.value=true;error.value='';try{const result=await generateImage(value.items);if(token!==version)return;if(url.value)URL.revokeObjectURL(url.value);url.value=URL.createObjectURL(result.blob);heights.value=result.heights;total.value=result.height;}catch(e){if(token===version)error.value=e.message;}finally{if(token===version)busy.value=false;}},{deep:true});
function change(index){const p=state.preview;chooseIcon(p.items[index],(id,style)=>{Object.assign(p.items[index].config,{visualId:id},style);p.onVisualChange?.(index,id,style);});}
function top(i){return heights.value.slice(0,i).reduce((a,b)=>a+b,0)/total.value*100+'%';}
onBeforeUnmount(()=>{version++;if(url.value)URL.revokeObjectURL(url.value);});
</script>
<template><dialog ref="dialog" id="itemImageDialog" @cancel.prevent="state.preview=null"><div class="collectionhead"><h2>{{state.preview?.title}}</h2><button @click="state.preview=null">Fermer</button></div><p class="hint">Cliquez sur le visuel d’un objet pour le modifier.</p><p v-if="busy" role="status">Préparation de l’image…</p><p v-if="error" class="warn" role="alert">{{error}}</p><div class="imagePreviewFrame"><div id="imagePreviewStage"><img v-if="url" :src="url" id="itemImagePreview" alt="Liste des équipements"><div id="imageHotspots"><button v-for="(height,i) in heights" :key="i" class="imageHotspot" :style="{top:top(i),height:height/total*100+'%'}" :aria-label="'Changer le visuel de '+state.preview?.items[i]?.name" @click="change(i)"></button></div></div></div><a v-if="url&&!busy" class="filebutton primary" :href="url" :download="state.preview?.filename" id="downloadItemImage">Télécharger le PNG</a></dialog></template>
