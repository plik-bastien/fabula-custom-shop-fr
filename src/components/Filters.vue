<script setup>
import {labels} from '../lib/domain.js';
defineProps({modelValue:Object});const emit=defineEmits(['update:modelValue']);
function change(key,value,model){emit('update:modelValue',{...model,[key]:value});}
</script>
<template><details class="merchantfilters"><summary>Filtre</summary><div class="shopfilters"><label>Rechercher<input :value="modelValue.search" type="search" placeholder="Nom, élément ou effet…" @input="change('search',$event.target.value,modelValue)"></label><label>Type<select :value="modelValue.type" @change="change('type',$event.target.value,modelValue)"><option value="all">Tous les types</option><option v-for="(name,id) in labels" :key="id" :value="id">{{name}}</option></select></label><label>Source<select :value="modelValue.source" @change="change('source',$event.target.value,modelValue)"><option value="all">Toutes les sources</option><option value="S15">Livre de base</option><option value="S01">Atlas High Fantasy</option><option value="S02">Atlas Techno Fantasy</option><option value="created">Créations de l’atelier</option></select></label></div><slot/></details></template>
