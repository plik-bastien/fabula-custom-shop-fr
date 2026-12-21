<script setup>
import {computed} from 'vue';
import {useRoute,RouterLink,RouterView} from 'vue-router';
import {state,ready,refreshCreations} from './state.js';
import ImageDialog from './components/ImageDialog.vue';
import IconPicker from './components/IconPicker.vue';
const route=useRoute(),publicShop=computed(()=>route.path==='/shop/');
const links=[['/forge/','Forge'],['/catalogue/','Catalogue'],['/panier/','Panier'],['/fiches/','Mes fiches'],['/shop-edit/','Créer une boutique']];
async function refresh(){try{await refreshCreations();state.error='';}catch(e){state.error=e.message;}}
</script>
<template><header><RouterLink class="brand" to="/forge/">✧ L’ATELIER <small>FABULA ULTIMA</small></RouterLink><span class="offline">● Forge et boutiques</span></header><main><div class="intro"><span class="eyebrow">FABULA ULTIMA · ATELIER</span><h1>{{publicShop?'Boutique':'Équipements'}}</h1><p>Concevez vos équipements et préparez vos listes d’achat.</p></div><template v-if="!publicShop"><div class="serverbar"><span>{{state.server}}</span><button @click="refresh">Actualiser les fiches</button></div><nav class="appnav" aria-label="Atelier"><RouterLink v-for="(link,index) in links" :key="link[0]" :to="link[0]">0{{index+1}} <b>{{link[1]}}</b><span v-if="link[0]==='/panier/'"> {{state.basket.length}}</span><span v-if="link[0]==='/fiches/'"> {{state.creations.length}}</span></RouterLink></nav></template><p v-if="state.error&&!publicShop" class="warn" role="status">{{state.error}}</p><p v-if="state.loading" class="empty">Chargement des équipements…</p><RouterView v-else v-slot="{Component}"><KeepAlive include="Forge"><component :is="Component"/></KeepAlive></RouterView><footer>Un établi pour vos aventures. <span>Fabula Ultima · outil personnel non officiel</span></footer></main><ImageDialog/><IconPicker/></template>
