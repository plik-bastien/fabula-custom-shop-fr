<script setup>
import {computed} from 'vue';
import {useRoute,RouterView} from 'vue-router';
import {state} from './state.js';
import ImageDialog from './components/ImageDialog.vue';
import IconPicker from './components/IconPicker.vue';
import SectionHero from './components/SectionHero.vue';
import Breadcrumb from './components/Breadcrumb.vue';
import forgeBanner from './assets/home-banner.png';
import shopBanner from './assets/shop-banner.png';
import catalogueBanner from './assets/catalogue-banner.png';
const route=useRoute(),publicShop=computed(()=>route.path.replace(/\/$/,'')==='/shop'),home=computed(()=>route.path==='/'),minimalPage=computed(()=>publicShop.value||home.value);
const sectionTitle=computed(()=>['/shop-edit/','/boutiques/'].includes(route.path)?'Boutiques':route.path==='/catalogue/'?'Catalogue':route.path==='/panier/'?'Pour imprimer':'Forge');
const sectionDescription=computed(()=>sectionTitle.value==='Boutiques'?'Créez, gérez et publiez vos boutiques.':sectionTitle.value==='Catalogue'?'Parcourez les équipements des livres et vos créations.':sectionTitle.value==='Pour imprimer'?'Préparez vos fiches à imprimer.':'Retrouvez et façonnez vos objets.');
const sectionHero=computed(()=>route.path==='/catalogue/'?{title:'Catalogue',description:sectionDescription.value,image:catalogueBanner,alt:'Bibliothèque fantastique et catalogue d’équipements illustrés dans un style manga'}:route.path==='/forge/creer/'?{title:route.query.id?'Modifier à la forge':'Forger un objet',description:'Façonnez une arme, une armure ou un accessoire pour votre aventure.',image:forgeBanner,alt:'Enclume et atelier de forge fantastique'}:['/boutiques/','/shop-edit/'].includes(route.path)?{title:route.path==='/shop-edit/'?(route.query.id?'Modifier une boutique':'Créer une boutique'):'Boutiques',description:sectionDescription.value,image:shopBanner,alt:'Comptoir d’une boutique d’équipements fantastiques'}:null);
const collectionPage=computed(()=>['/forge/','/fiches/'].includes(route.path));
const breadcrumbs=computed(()=>{const root={label:'Accueil',to:'/'};if(route.path==='/forge/creer/')return [root,{label:'Forge',to:'/forge/'},{label:route.query.id?'Modifier un objet':'Créer un objet'}];if(route.path==='/shop-edit/')return [root,{label:'Boutiques',to:'/boutiques/'},{label:route.query.id?'Modifier une boutique':'Créer une boutique'}];if(route.path==='/panier/')return [root,{label:'Forge',to:'/forge/'},{label:'Pour imprimer'}];return [root,{label:sectionTitle.value}];});
</script>
<template><div class="app-shell"><main><Breadcrumb v-if="!minimalPage" class="app-breadcrumbs" :items="breadcrumbs"/><SectionHero v-if="sectionHero" v-bind="sectionHero"/><div v-else-if="!minimalPage&&!collectionPage" class="intro"><span class="eyebrow">FABULA ULTIMA · ATELIER</span><h1>{{sectionTitle}}</h1><p>{{sectionDescription}}</p></div><p v-if="state.error&&!minimalPage" class="warn" role="status">{{state.error}}</p><p v-if="state.loading" class="empty">Chargement des équipements…</p><RouterView v-else v-slot="{Component}"><KeepAlive include="Forge"><component :is="Component"/></KeepAlive></RouterView></main></div><ImageDialog/><IconPicker/></template>
