<script setup>
import {reactive,watch} from 'vue';
import {useRoute,RouterLink} from 'vue-router';
import {state} from '../state.js';
const emit=defineEmits(['navigate','close']),route=useRoute(),expanded=reactive({forge:false,catalogue:false,shops:false});
const groups=[{id:'forge',label:'FORGE',links:[['/forge/','Créer des objets'],['/fiches/','Voir mes objets créés']]},{id:'catalogue',label:'CATALOGUE',links:[['/catalogue/','Voir le catalogue complet']]},{id:'shops',label:'BOUTIQUES',links:[['/shop-edit/','Créer les boutiques'],['/boutiques/','Voir mes boutiques']]}];
watch(()=>route.path,path=>{const group=groups.find(g=>g.links.some(l=>l[0]===path));if(group)expanded[group.id]=true;},{immediate:true});
</script>
<template><aside class="app-sidebar" id="app-menu"><div class="sidebar-title"><span>Navigation</span><button aria-label="Fermer le menu" @click="emit('close')">×</button></div><nav class="side-navigation" aria-label="Navigation principale"><section v-for="group in groups" :key="group.id" class="side-group"><button class="side-group-toggle" :aria-expanded="expanded[group.id]" :aria-controls="'menu-'+group.id" @click="expanded[group.id]=!expanded[group.id]"><span>{{group.label}}</span><span aria-hidden="true">{{expanded[group.id]?'−':'＋'}}</span></button><div v-show="expanded[group.id]" :id="'menu-'+group.id" class="side-links"><RouterLink v-for="link in group.links" :key="link[0]" :to="link[0]" @click="emit('navigate')">{{link[1]}}<span v-if="link[0]==='/fiches/'" class="side-count">{{state.creations.length}}</span></RouterLink></div></section></nav></aside></template>
