<script setup>
import {RouterLink} from 'vue-router';
defineProps({items:{type:Array,default:()=>[]},label:{type:String,default:'Fil d’Ariane'}});
</script>
<template><nav class="breadcrumbs" :aria-label="label"><ol><li v-for="(item,index) in items" :key="index"><span v-if="index" class="breadcrumb-separator" aria-hidden="true">›</span><span v-if="index===items.length-1" aria-current="page">{{item.label}}</span><RouterLink v-else-if="item.to" :to="item.to" :aria-label="item.ariaLabel">{{item.label}}</RouterLink><button v-else type="button" @click="item.action?.()">{{item.label}}</button></li></ol></nav></template>
