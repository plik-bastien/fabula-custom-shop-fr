<script setup>
import {RouterLink} from 'vue-router';
import {money} from '../lib/domain.js';
import EquipmentList from './EquipmentList.vue';
import PixelBag from './PixelBag.vue';
defineProps({items:Array,total:Number,count:Number,hash:String,titleId:String});
defineEmits(['remove','preview','validate']);
</script>
<template><h3 :id="titleId" class="player-selection-title"><PixelBag/>Ma sélection</h3><EquipmentList v-if="items.length" :items="items" @preview="$emit('preview',$event)"><template #actions="{item}"><button :aria-label="'Retirer '+item.name" @click="$emit('remove',item.id)">Retirer</button></template></EquipmentList><p v-else class="empty">Votre liste est vide.</p><p class="listTotal" aria-live="polite">{{count}} objet(s) · Total : {{money(total)}}</p><RouterLink v-if="items.length" class="filebutton primary selection-validate" :to="{path:'/shop/',query:{etape:'impression'},hash}" @click="$emit('validate')">Valider</RouterLink><button v-else class="selection-validate" disabled>Valider</button></template>
