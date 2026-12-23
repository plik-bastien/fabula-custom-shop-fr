<script setup>
import {ref,computed,watch,onBeforeUnmount} from 'vue';
import {state,equipment,addBasket,preview} from '../state.js';
import {defaultFilters,filterItems,sortItems} from '../lib/filter.js';
import EquipmentList from '../components/EquipmentList.vue';
import Filters from '../components/Filters.vue';
import PixelBag from '../components/PixelBag.vue';
import Basket from './Basket.vue';
const printDialog=ref(),printOpen=ref(false);let oldOverflow='';
function openPrintBasket(){if(printOpen.value)return;oldOverflow=document.body.style.overflow;printOpen.value=true;document.body.style.overflow='hidden';printDialog.value.showModal();}
function closePrintBasket(){if(!printOpen.value)return;printOpen.value=false;printDialog.value?.close();document.body.style.overflow=oldOverflow;}
onBeforeUnmount(closePrintBasket);
const filters=ref(defaultFilters()),page=ref(0),sort=ref('name'),message=ref('');
const rows=computed(()=>{const a=filterItems(equipment.value,filters.value);return sort.value==='name'?sortItems(a):a.slice().sort((a,b)=>sort.value==='up'?a.price-b.price:b.price-a.price);}),pages=computed(()=>Math.max(1,Math.ceil(rows.value.length/24))),shown=computed(()=>rows.value.slice(page.value*24,(page.value+1)*24));
watch([filters,sort],()=>page.value=0,{deep:true});
function add(x){try{addBasket(x);message.value='Objet ajouté à la liste « Pour imprimer ».';}catch(e){message.value=e.message;}}
</script>
<template><section :class="{'catalogue-with-selection':state.basket.length}"><div class="collectionhead section-toolbar"><label>Trier<select v-model="sort"><option value="name">Type, catégorie puis nom</option><option value="up">Prix croissant</option><option value="down">Prix décroissant</option></select></label></div><p class="hint">Les options d’Atlas restent soumises au choix du groupe. Chaque référence utilise son visuel d’origine.</p><Filters v-model="filters"/><p class="hint">{{rows.length}} équipement(s)</p><p role="status">{{message}}</p><EquipmentList :items="shown" @add="add" @preview="preview([$event])"/><div class="shoppagination"><button :disabled="page===0" @click="page--">← Précédent</button><span>{{page+1}} / {{pages}}</span><button :disabled="page>=pages-1" @click="page++">Suivant →</button></div><button v-if="state.basket.length" class="catalogue-print-button" aria-haspopup="dialog" aria-controls="cataloguePrintDialog" :aria-expanded="printOpen" :aria-label="'Pour imprimer : '+state.basket.length+' objet(s) sélectionné(s)'" @click="openPrintBasket"><PixelBag/><span>Pour imprimer</span><strong aria-live="polite">{{state.basket.length}}</strong></button><dialog ref="printDialog" id="cataloguePrintDialog" class="catalogue-print-dialog" aria-labelledby="catalogue-print-title" @cancel.prevent="closePrintBasket" @close="closePrintBasket" @click="$event.target===printDialog&&closePrintBasket()"><button class="catalogue-print-close" aria-label="Fermer la liste à imprimer" @click="closePrintBasket">×</button><Basket heading-id="catalogue-print-title" image-label="Afficher l’image" @show-image="closePrintBasket"/></dialog></section></template>
