import {createApp} from 'vue';
import App from './App.vue';
import {router} from './router.js';
import '../style.css';
import '../book-style.css';
import './vue.css';
import './sidebar.css';
createApp(App).use(router).mount('#app');
