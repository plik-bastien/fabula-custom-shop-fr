<script setup>
import {ref,watch} from 'vue';
import {visuals} from '../lib/domain.js';
const props=defineProps({item:Object,icon:Object,config:Object,alt:{type:String,default:''}}),src=ref('');let token=0;
watch(()=>[props.item,props.icon,props.config],async()=>{const n=++token,c=props.config||props.item?.config||{},icon=props.icon||visuals.resolve(props.item?.type,c.base||props.item?.base,c.visualId||props.item?.visualId);if(!icon)return;src.value=icon.data;try{const result=await visuals.render(icon,c);if(n===token)src.value=result;}catch{}},{immediate:true,deep:true});
</script>
<template><img :src="src" :alt="alt" loading="lazy"></template>
