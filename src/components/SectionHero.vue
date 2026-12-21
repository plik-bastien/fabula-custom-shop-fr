<script setup>
defineProps({title:String,description:String,image:String,alt:String});
</script>
<template><header class="section-hero"><img :src="image" :alt="alt" fetchpriority="high"><div><span class="eyebrow">FABULA ULTIMA · ATELIER</span><h1>{{title}}</h1><p>{{description}}</p></div></header></template>
