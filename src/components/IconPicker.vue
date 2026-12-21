<script setup>
import {ref,computed,watch,nextTick} from 'vue';
import {state} from '../state.js';
import {visuals} from '../lib/domain.js';
import IconImage from './IconImage.vue';
const dialog=ref(),source=ref('generated'),effect=ref('none'),color=ref('#62c8ee');
const choices=computed(()=>state.icons.filter(i=>visuals.compatible(i,state.picker?.type)&&(source.value==='all'||(source.value==='generated'?i.generated:!i.generated))));
watch(()=>state.picker,async value=>{if(value){source.value='generated';effect.value=value.config.visualEffect||'none';color.value=visuals.style(value.config).color;await nextTick();if(!dialog.value.open)dialog.value.showModal();}else dialog.value?.close();});
function pick(icon){const picker=state.picker;state.picker=null;picker?.onSelect(icon.id,{visualEffect:effect.value,visualColor:color.value});}
</script>
<template><dialog ref="dialog" id="iconPickerDialog" @cancel.prevent="state.picker=null"><div class="collectionhead"><h2>Choisir un visuel</h2><button @click="state.picker=null">Fermer</button></div><p>{{state.picker?.name}}</p><div class="visualSourceChoices"><button v-for="(label,id) in {generated:'Créations',book:'Livres',all:'Tous'}" :key="id" :aria-pressed="source===id" @click="source=id">{{label}}</button></div><div class="visualEffects"><button v-for="e in visuals.effects" :key="e.id" :aria-pressed="effect===e.id" @click="effect=e.id;color=e.color">{{e.name}}</button></div><label class="customVisualColor">Couleur personnalisée<input v-model="color" type="color" @input="effect=effect==='none'?'custom':effect"></label><p class="hint">{{choices.length}} visuels · Effet visuel uniquement, sans changement des règles.</p><div id="iconCarousel"><button v-for="icon in choices" :key="icon.id" class="iconChoice" :data-icon-id="icon.id" :aria-pressed="state.picker?.config.visualId===icon.id" @click="pick(icon)"><IconImage :icon="icon" :config="{visualEffect:effect,visualColor:color}"/><span>{{icon.name}}</span></button></div></dialog></template>
