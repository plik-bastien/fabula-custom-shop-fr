<script setup>
import {reactive,watch,computed} from 'vue';
import {useRoute,RouterLink} from 'vue-router';
import {state} from '../state.js';
const emit=defineEmits(['navigate','close']),route=useRoute(),expanded=reactive({forge:false,catalogue:false,shops:false});
const sections=[{id:'forge',label:'FORGE',links:[['/forge/','Voir mes objets créés'],['/forge/creer/','Créer des objets']]},{id:'catalogue',label:'CATALOGUE',links:[['/catalogue/','Voir le catalogue complet']]},{id:'shops',label:'BOUTIQUES',links:[['/shop-edit/','Créer les boutiques'],['/boutiques/','Voir mes boutiques']]}];
const area=computed(()=>['/shop-edit/','/boutiques/'].includes(route.path)?'shops':route.path==='/catalogue/'?'catalogue':'forge');
const groups=computed(()=>sections.filter(g=>g.id===area.value));
watch(area,id=>expanded[id]=true,{immediate:true});
</script>
<template><aside class="app-sidebar" id="app-menu"><div class="sidebar-title"><span>{{groups[0]?.label}}</span><button aria-label="Fermer le menu" @click="emit('close')">×</button></div><nav class="side-navigation" aria-label="Navigation principale"><section v-for="group in groups" :key="group.id" class="side-group"><button class="side-group-toggle" :aria-expanded="expanded[group.id]" :aria-controls="'menu-'+group.id" @click="expanded[group.id]=!expanded[group.id]"><span>{{group.label}}</span><span aria-hidden="true">{{expanded[group.id]?'−':'＋'}}</span></button><div v-show="expanded[group.id]" :id="'menu-'+group.id" class="side-links"><RouterLink v-for="link in group.links" :key="link[0]" :to="link[0]" exact-active-class="side-link-exact" :class="{'side-link-current':route.path===link[0]}" @click="emit('navigate')">{{link[1]}}<span v-if="link[0]==='/forge/'" class="side-count">{{state.creations.length}}</span></RouterLink></div></section><RouterLink class="sidebar-home-link" to="/" @click="emit('navigate')">← Accueil</RouterLink></nav></aside></template>
