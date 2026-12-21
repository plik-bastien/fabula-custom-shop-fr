<script setup>
import {computed,ref} from 'vue';
import {useRouter} from 'vue-router';
import {state,equipment,deleteCreation,saveCreation,addBasket,preview,download} from '../state.js';
import {clone} from '../lib/domain.js';
import EquipmentList from '../components/EquipmentList.vue';
const router=useRouter(),rows=computed(()=>equipment.value.filter(x=>x.creation)),message=ref('');
function edit(item){state.forgeConfig=clone(item.config);router.push('/forge/');}
async function remove(item){try{await deleteCreation(item.id.slice(8));message.value='Fiche supprimée du serveur.';}catch(e){message.value=e.message;}}
function add(x){try{addBasket(x);message.value='Objet ajouté à la liste « Pour imprimer ».';}catch(e){message.value=e.message;}}
async function upload(){let count=0;try{for(const e of state.creations.filter(x=>!x.serverSynced)){await saveCreation(e.config,e.id);count++;}message.value=count+' fiche(s) enregistrée(s) sur le serveur.';}catch(e){message.value=e.message;}}
async function importFile(e){try{const file=e.target.files[0];if(!file)return;if(file.size>2e6)throw Error('Fichier trop volumineux.');const data=JSON.parse(await file.text());if(!Array.isArray(data.entries)||data.entries.length>1000)throw Error('Carnet invalide.');for(const entry of data.entries)if(entry.config?.mode==='forge')await saveCreation(entry.config);message.value='Fiches importées sur le serveur.';}catch(err){message.value=err.message;}e.target.value='';}
</script>
<template><section><div class="collectionhead"><div><span class="eyebrow">Vos créations sauvegardées</span><h2>Mes fiches</h2></div><div class="actions"><button @click="download('carnet-atelier-fabula.json',JSON.stringify({version:1,entries:state.creations},null,2))">Exporter JSON</button><label class="filebutton">Importer JSON<input type="file" accept=".json,application/json" hidden @change="importFile"></label><button @click="upload">Envoyer mes fiches locales</button></div></div><p role="status">{{message}}</p><EquipmentList :items="rows" @preview="preview([$event])"><template #actions="{item,view}"><div class="actions"><button @click="edit(item)">Ouvrir</button><button @click="preview([view])">Aperçu image</button><button @click="add(view)">Ajouter pour imprimer</button><button @click="remove(item)">Supprimer</button></div></template></EquipmentList></section></template>
