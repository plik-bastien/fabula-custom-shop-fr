import {createRouter,createWebHistory} from 'vue-router';
import {BASE} from './lib/base.js';
import Forge from './views/Forge.vue';
import Catalogue from './views/Catalogue.vue';
import Collection from './views/Collection.vue';
import Basket from './views/Basket.vue';
import ShopEdit from './views/ShopEdit.vue';
import Shop from './views/Shop.vue';
export const router=createRouter({history:createWebHistory(BASE),routes:[{path:'/',redirect:to=>({path:to.hash?'/shop/':'/forge/',hash:to.hash})},{path:'/forge/',component:Forge},{path:'/catalogue/',component:Catalogue},{path:'/fiches/',component:Collection},{path:'/panier/',component:Basket},{path:'/shop-edit/',component:ShopEdit},{path:'/shop/',component:Shop},{path:'/:pathMatch(.*)*',redirect:'/forge/'}],scrollBehavior:()=>({top:0})});
