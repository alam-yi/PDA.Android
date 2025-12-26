<template>
	<view class="login-container">
		<view class="login-form">
			<view class="form-group">
				<label for="serverSetPicker">账套：</label>
				<picker mode="selector" :value="index_server" :range="servers.map(s => s.ServerName)"
					@change="bindPickerChange" class="picker">
					<view class="picker-text">{{ selectedServerName }}</view>
				</picker>
			</view>
			<view class="form-group">
				<label for="warehouseSetPicker">仓库：</label>
				<picker mode="selector" :value="index_warehouse" :range="warehouses"
					@change="bindWarehousesPickerChange" class="picker">
					<view class="picker-text">{{ selectedWarehouse }}</view>
				</picker>
			</view>
			<view class="form-group">
				<label for="username">用户：</label>
				<input type="text" id="username" v-model="username" placeholder="请输入用户名" />
			</view>
			<view class="form-group">
				<label for="password">密码：</label>
				<input type="password" id="password" v-model="password" placeholder="请输入密码" class="password-input" />
			</view>
			<view class="remember-me">
				<checkbox-group @change="handleCheckboxChange">
					<checkbox id="rememberMe" :checked="rememberMe">记住我</checkbox>
				</checkbox-group>
			</view>
			<button @click="login">登录</button>
		</view>
	</view>
	<view style="text-align:center;">
		<label style="font-size: x-small; height: 5vh;">Copyright&copy;{{ new Date().getFullYear() }}
			湖北三赢兴光电科技股份有限公司&nbsp;&nbsp;&nbsp;v{{appInfo.appWgtVersion}}</label>
	</view>
	<view>
		<!-- 公共组件 -->
		<common ref="common" />
	</view>
</template>

<script>
	import api from '@/api';
	import {
		getRequest,
		postRequest
	} from '@/common/request.js';
	import useStore from 'vuex';
	import common from '@/components/common.vue';

	const baseKey = import.meta.env.VITE_BASE_KEY;
	const pdaKey = import.meta.env.VITE_PDA_KEY;
	const rsaPubKey = import.meta.env.VITE_RSA_PUB_KEY;

	export default {
		data() {
			return {
				appInfo: {},
				servers: [],
				index_server: 0,
				warehouses: [],
				index_warehouse: 0,
				username: '', // 默认用户名
				password: '', // 密码
				rememberMe: true, // 记住我的状态
				msgType: '',
				msgText: '',
			}
		},
		components: {
			common
		},
		onLoad() {
			this.getSystemInfo();
			this.fetchServerPickerData();
			this.index_server = uni.getStorageSync('indexServer') === '' ? 0 : uni.getStorageSync('indexServer');
			this.index_warehouse = uni.getStorageSync('indexWarehouse') === '' ? 0 : uni.getStorageSync('indexWarehouse');
			this.username = uni.getStorageSync('username');
			this.password = uni.getStorageSync('password');
		},
		onPullDownRefresh() {
			this.fetchServerPickerData();
			this.index_server = uni.getStorageSync('indexServer') === '' ? 0 : uni.getStorageSync('indexServer');
			this.index_warehouse = uni.getStorageSync('indexWarehouse') === '' ? 0 : uni.getStorageSync('indexWarehouse');
			this.username = uni.getStorageSync('username');
			this.password = uni.getStorageSync('password');

			uni.stopPullDownRefresh();
		},
		methods: {
			handleCheckboxChange() {
				this.rememberMe = !this.rememberMe;
			},
			bindPickerChange: function(e) {
				console.info(e);
				this.index_server = e.detail.value;
				// 切换账套后，为了读取仓库数据, 所以重新设置baseUrl的ip端口
				this.showLoading();
				uni.setStorageSync('baseUrl', `http://${this.servers[this.index_server].ServerAddress}`);
				this.fetchWarehousePickerData();
				this.hideLoading();
			},
			bindWarehousesPickerChange: function(e) {
				this.index_warehouse = e.detail.value;
			},
			async fetchServerPickerData() {
				try {
					// 首次加载，以main.js中配置的baseurl为api请求基础，加载所有账套的IP端口和名称
					const res = await getRequest(api.getServers, `?key=${baseKey}`);
					this.servers = res;
					uni.setStorageSync('baseUrl', `http://${this.servers[this.index_server].ServerAddress}`);
					this.fetchWarehousePickerData();
				} catch (err) {
					this.$refs.common.dialogToggle('error', err);
				}
				this.hideLoading();
			},
			fetchWarehousePickerData() {
				getRequest(api.warehouseList, '')
					.then(res => {
						// 请求成功，处理响应数据
						this.warehouses = res;
						uni.setStorageSync('AllWarehouse', res);
						this.$store.dispatch('commitAllWarehouse', {
							AllWarehouse: res
						});
					})
					.catch(err => {
						this.$refs.common.dialogToggle('error', err);
					});
			},
			login() {
				this.updateApk();
				if (this.username === '') {
					this.$refs.common.messageToggle('warn', '请输入用户名');
					return false;
				}
				if (this.password === '') {
					this.$refs.common.messageToggle('warn', '请输入密码');
					return false;
				}
				var extractedWarehouse = '';
				var match = this.selectedWarehouse.match(/\[(.*?)\]/);
				if (match && match[1]) {
					extractedWarehouse = match[1];
				}
				this.showLoading();
				getRequest(api.encryp,
						`?warehouseNo=${extractedWarehouse}&userName=${this.username}&password=${this.password}`
					)
					.then(res => {
						const key = pdaKey + '|' + res;
						getRequest(api.login, `?key=${key}`)
							.then(res => {
								if (this.rememberMe) {
									uni.setStorageSync('indexServer', this.index_server);
									uni.setStorageSync('indexWarehouse', this.index_warehouse);
									uni.setStorageSync('username', this.username);
									uni.setStorageSync('password', this.password);
									uni.setStorageSync('isRemember', this.rememberMe);
								} else {
									uni.removeStorageSync('username');
									uni.removeStorageSync('password');
									uni.removeStorageSync('isRemember');
								}
								this.$store.dispatch('login', {
									username: this.username,
									server: this.selectedServerName,
									warehouse: extractedWarehouse,
									fullWarehouse: this.selectedWarehouse,
									sessionId: key
								});
								// 跳转到首页，并且关闭当前页面
								uni.redirectTo({
									url: '/pages/index/main'
								});
							})
							.catch(err => {
								this.$refs.common.dialogToggle('warn', err);
							});
					})
					.catch(err => {
						// 请求失败，处理错误
						this.$refs.common.dialogToggle('warn', err);
					});
				this.hideLoading();
			},
			getSystemInfo() {
				// 获取app信息
				uni.getSystemInfo({
					success: (appInfo) => {
						this.appInfo = appInfo;
					},
				});
			},
			loadLastInfo() {
				this.index_server = uni.getStorageSync('indexServer') === '' ? 0 : uni.getStorageSync('indexServer');
				this.index_warehouse = uni.getStorageSync('indexWarehouse') === '' ? 0 : uni.getStorageSync(
					'indexWarehouse');
				this.username = uni.getStorageSync('username');
				this.password = uni.getStorageSync('password');
			},
			async updateApk() {
				// 对比版本号
				uni.request({
					url: `http://192.168.8.202:8090/findappname?search=WMS手持PDA仓库管理系统`,
					method: 'GET',
					success: (res) => {
						if (res.statusCode === 200 && res.data !== null && res.data !== '' && Object
							.keys(res.data).length > 0 && res.data.status === 200) {
							if (res.data.data !== null && res.data.data !== '' && res.data.data
								.length > 0 && Object.keys(res.data.data[0]).length > 0) {
								const version = res.data.data[0].version;
								const updatemessage = res.data.data[0].updatemessage;
								// 获取app信息
								uni.getSystemInfo({
									success: (appInfo) => {
										if (version !== appInfo.appWgtVersion) {
											// 发现新版本，提示用户更新
											uni.showModal({
												title: '更新应用',
												content: `检测到新版本 ${version}，是否更新？`,
												success: (modalRes) => {
													if (modalRes.confirm) {
														uni.navigateTo({
															url: `/pages/index/upgrade?version=${version}&updatemessage=${updatemessage}`
														})
													}
												}
											});
										}
									}
								});
							}
						}
					}
				});
			},
			showLoading() {
				uni.showLoading({
					title: '加载中...',
					mask: true // 是否显示透明蒙层，防止触摸穿透，默认为 false});
				});
			},
			hideLoading() {
				uni.hideLoading();
			},
		},
		computed: {
			selectedServerName() {
				return this.servers.length > 0 ?
					this.servers[this.index_server].ServerName :
					'请选择账套'; // 或其他适当的默认提示
			},
			selectedWarehouse() {
				return this.warehouses.length > 0 ?
					this.warehouses[this.index_warehouse] :
					'请选择仓库'; // 或其他适当的默认提示
			},
		},
	}
</script>

<style scoped>
	.login-container {
		display: flex;
		justify-content: center;
		align-items: center;
		/* 视口高度 */
		height: 95vh;
		padding: 20px;
		/* 确保内边距和边框不会增加宽度 */
		box-sizing: border-box;
	}

	.login-form {
		width: 100%;
		max-width: 300px;
		/* 最大宽度 */
		padding: 20px;
		box-shadow: 0 0 10px rgba(0, 0, 0, 0.1);
		border-radius: 4px;
		box-sizing: border-box;
		/* 确保内边距和边框不会增加宽度 */
	}

	.form-group {
		margin-bottom: 15px;
	}

	.form-group label {
		display: block;
		margin-bottom: 5px;
	}

	.picker-text {
		display: inline-block;
		width: 100%;
		padding: 10px;
		border: 1px solid #ccc;
		border-radius: 4px;
		text-align: center;
		box-sizing: border-box;
		/* 确保内边距和边框不会增加宽度 */
	}

	input {
		/* 增加高度 */
		height: 40px;
		/* 增加内边距以提供更多空间 */
		padding: 10px 15px;
		/* 增加左右内边距，同时保持上下内边距不变 */
		width: 100%;
		border: 1px solid #ccc;
		border-radius: 4px;
		box-sizing: border-box;
		/* 确保内边距和边框不会增加宽度 */
	}

	button {
		margin-top: 10px;
		padding: 10px 20px;
		background-color: #007bff;
		color: white;
		border: none;
		border-radius: 4px;
		cursor: pointer;
	}

	button+button {
		margin-left: 10px;
	}

	/* 确保picker组件不会溢出 */
	picker {
		width: 100%;
		max-width: 100%;
		/* 确保picker不会超过其父容器的宽度 */
	}
</style>