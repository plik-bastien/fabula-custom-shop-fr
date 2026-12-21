<script setup>
import {ref,computed,onMounted} from 'vue';
import {RouterLink} from 'vue-router';
import {api} from '../lib/api.js';
import {BASE} from '../lib/base.js';
import {normalize} from '../lib/domain.js';
const shops=ref([]),search=ref(''),message=ref(''),loading=ref(true);
const rows=computed(()=>shops.value.filter(s=>normalize(s.name).includes(normalize(search.value))).slice().sort((a,b)=>a.name.localeCompare(b.name,'fr')));
const link=shop=>new URL(BASE+'shop/',location.origin).href+'#'+shop.id;
async function refresh(){loading.value=true;try{shops.value=(await api.shops()).entries||[];}catch(e){message.value=e.message;}finally{loading.value=false;}}
async function copy(shop){try{await navigator.clipboard.writeText(link(shop));message.value='Lien de la boutique copié.';}catch{message.value=link(shop);}}
async function remove(shop){try{await api.deleteShop(shop.id);shops.value=shops.value.filter(s=>s.id!==shop.id);message.value='Boutique supprimée.';}catch(e){message.value=e.message;}}
onMounted(refresh);
</script>
<template><section id="shop-list"><div class="collectionhead"><div><span class="eyebrow">Comptoir des aventures</span><h2>Mes boutiques</h2></div><RouterLink class="filebutton primary" to="/shop-edit/">Créer une boutique</RouterLink></div><details class="merchantfilters"><summary>Filtre</summary><label class="shop-list-search">Rechercher une boutique<input v-model="search" type="search" placeholder="Nom de la boutique…"></label></details><p v-if="loading" class="hint">Chargement des boutiques…</p><p v-else class="hint">{{rows.length}} boutique(s)</p><article v-for="shop in rows" :key="shop.id" class="shop-list-row"><div><h3>{{shop.name}}</h3><p class="hint">{{shop.items.length}} équipement(s) · {{shop.published?'Publiée':'Brouillon'}}</p></div><div class="actions"><RouterLink class="filebutton" :to="{path:'/shop-edit/',query:{id:shop.id}}">Modifier</RouterLink><RouterLink v-if="shop.published" class="filebutton" :to="{path:'/shop/',hash:'#'+shop.id}">Ouvrir</RouterLink><button v-if="shop.published" @click="copy(shop)">Copier le lien</button><button @click="remove(shop)">Supprimer</button></div></article><p v-if="!loading&&!rows.length" class="empty">{{search?'Aucune boutique ne correspond à la recherche.':'Aucune boutique enregistrée. Créez votre première boutique.'}}</p><p role="status">{{message}}</p></section></template>
