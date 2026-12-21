<script setup>
import {computed,ref,onMounted,onBeforeUnmount} from 'vue';
import {useRoute,RouterLink,RouterView} from 'vue-router';
import {state,refreshCreations} from './state.js';
import ImageDialog from './components/ImageDialog.vue';
import IconPicker from './components/IconPicker.vue';
import Sidebar from './components/Sidebar.vue';
const route=useRoute(),publicShop=computed(()=>route.path.replace(/\/$/,'')==='/shop'),sidebarOpen=ref(window.innerWidth>1050);
let media;
function responsiveMenu(e){sidebarOpen.value=!e.matches;}
function navigate(){if(window.innerWidth<=1050)sidebarOpen.value=false;}
onMounted(()=>{media=window.matchMedia('(max-width: 1050px)');media.addEventListener('change',responsiveMenu);});
onBeforeUnmount(()=>media?.removeEventListener('change',responsiveMenu));
async function refresh(){try{await refreshCreations();state.error='';}catch(e){state.error=e.message;}}
</script>
<template><header v-if="!publicShop" class="app-header"><div class="header-left"><button v-if="!publicShop" class="menu-toggle" :aria-expanded="sidebarOpen" aria-controls="app-menu" :aria-label="sidebarOpen?'Replier le menu':'Déplier le menu'" @click="sidebarOpen=!sidebarOpen">☰ <span>Menu</span></button><RouterLink class="brand" to="/forge/">✧ L’ATELIER <small>FABULA ULTIMA</small></RouterLink></div><div class="header-actions"><RouterLink v-if="!publicShop" class="header-basket" to="/panier/">Pour imprimer <span>{{state.basket.length}}</span></RouterLink><span class="offline">● Forge et boutiques</span></div></header><div :class="['app-shell',{'menu-expanded':sidebarOpen&&!publicShop}]"><button v-if="sidebarOpen&&!publicShop" class="sidebar-backdrop" aria-label="Fermer le menu" @click="sidebarOpen=false"></button><Sidebar v-if="sidebarOpen&&!publicShop" @close="sidebarOpen=false" @navigate="navigate"/><main><div v-if="!publicShop" class="intro"><span class="eyebrow">FABULA ULTIMA · ATELIER</span><h1>{{publicShop?'Boutique':'Équipements'}}</h1><p>Concevez vos équipements et préparez vos listes d’achat.</p></div><div v-if="!publicShop" class="serverbar"><span>{{state.server}}</span><button @click="refresh">Actualiser les fiches</button></div><p v-if="state.error&&!publicShop" class="warn" role="status">{{state.error}}</p><p v-if="state.loading" class="empty">Chargement des équipements…</p><RouterView v-else v-slot="{Component}"><KeepAlive include="Forge"><component :is="Component"/></KeepAlive></RouterView><footer>Un établi pour vos aventures. <span>Fabula Ultima · outil personnel non officiel</span></footer></main></div><ImageDialog/><IconPicker/></template>
