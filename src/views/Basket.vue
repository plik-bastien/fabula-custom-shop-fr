<script setup>
import {computed} from 'vue';
import {state,basketItem,persist,preview} from '../state.js';
import {money} from '../lib/domain.js';
import IconImage from '../components/IconImage.vue';
defineProps({imageLabel:{type:String,default:'Générer l’image'},headingId:String});
const emit=defineEmits(['show-image']);
const rows=computed(()=>state.basket.flatMap(e=>{try{return [{entry:e,item:basketItem(e)}];}catch{return [];}})),total=computed(()=>rows.value.reduce((sum,r)=>sum+r.item.price,0));
function remove(id){state.basket=state.basket.filter(e=>e.id!==id);persist();}
function move(index,delta){const j=index+delta;if(j<0||j>=state.basket.length)return;[state.basket[index],state.basket[j]]=[state.basket[j],state.basket[index]];persist();}
function generate(){emit('show-image');const ids=rows.value.map(r=>r.entry.id);preview(rows.value.map(r=>r.item),{filename:'equipements-pour-imprimer.png',onVisualChange:(index,id,style)=>{const entry=state.basket.find(e=>e.id===ids[index]);if(entry){Object.assign(entry.config,{visualId:id},style);persist();}}});}
</script>
<template><section><div class="collectionhead"><div><span class="eyebrow">Vos équipements à partager</span><h2 :id="headingId">Pour imprimer</h2></div><div class="actions"><button class="primary" :disabled="!rows.length" @click="generate">{{imageLabel}}</button><button :disabled="!rows.length" @click="state.basket=[];persist()">Vider la liste</button></div></div><p class="hint">Les fiches sont réunies dans une seule image, dans cet ordre. Cette sélection est distincte de la liste d’achat d’une boutique.</p><article v-for="(row,index) in rows" :key="row.entry.id" class="basketrow"><span class="basketindex">{{index+1}}</span><button class="basketIconButton" @click="emit('show-image');preview([row.item])"><IconImage :item="row.item"/></button><div class="basketdetails"><h3>{{row.item.name}}</h3><p>{{row.item.quality}} · {{money(row.item.price)}}</p><div class="actions"><button :disabled="index===0" @click="move(index,-1)">↑</button><button :disabled="index===rows.length-1" @click="move(index,1)">↓</button><button @click="remove(row.entry.id)">Retirer</button></div></div></article><p v-if="!rows.length" class="empty">Votre liste est vide.</p><p>{{rows.length}} objet(s) · Valeur totale : {{money(total)}}</p></section></template>
