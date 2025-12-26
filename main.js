import App from './App'
import store from './store' // 引入store
import { debounce } from './common/debounce.js'

// #ifndef VUE3
import Vue from 'vue'
import Vuex from 'vuex' // 引入Vuex
Vue.config.productionTip = false
Vue.use(Vuex) // 注册Vuex
Vue.prototype.$debounce = debounce;

App.mpType = 'app'
const app = new Vue({
	store, // 使用Vuex store
	...App
})
app.$mount()
// #endif

// #ifdef VUE3
import {
	createSSRApp
} from 'vue'
export function createApp() {
	const app = createSSRApp(App);
	app.use(store); // 使用Vuex store
	app.config.globalProperties.$debounce = debounce;
	return {
		app
	}
}
// #endif



uni.setStorageSync('baseUrl', 'http://192.168.8.10:8787');