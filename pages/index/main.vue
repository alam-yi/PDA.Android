<template>
	<view class="custom-navbar">
		<!-- 状态栏占位 -->
		<view :style="{ height: statusBarHeight + 'px' }"></view>
		<!-- 导航栏内容区 -->
		<view class="navbar-content">
			<text class="navbar-title">主菜单</text>
			<view class="right-btn" @click="handleSetting">
				<image src="/static/setting.png" class="btn-image"></image>
			</view>
		</view>
	</view>
	<view class="main-menu" :style="{ paddingTop: (statusBarHeight + 44) + 'px' }">
		<!-- 使用v-for循环渲染菜单项，每两个按钮一行 -->
		<view class="menu-row" v-for="(item, index) in formattedMenuItems" :key="index">
			<!-- 每行的两个按钮或单个按钮 -->
			<view class="menu-button" v-for="btn in item">
				<button @click="onMenuItemClick(btn)">
					{{ btn }}
				</button>
			</view>
		</view>
	</view>
	<view class="footer">
		<!-- 其他导航内容 -->
		<button type="warn" @click="exit" class="bottom-button">退出</button>
	</view>
	<Footer />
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
	import common from '@/components/common.vue';
	import Footer from '../footer.vue'

	export default {
		data() {
			return {
				statusBarHeight: 0, // 状态栏高度
				sessionId: this.$store.getters.getSessionId,
				isItemMode: false,
				menuItems: [],
				msgType: '',
				msgText: '',
			}
		},
		created() {
			this.showLoading();
		},
		onLoad() {
			// 获取手机状态栏高度，用于精确布局
			const systemInfo = uni.getSystemInfoSync();
			this.statusBarHeight = systemInfo.statusBarHeight;

			this.fetchMenuItems(); // 页面加载时获取菜单项数据
			this.getAllLocation();
			this.getAllBox();
		},
		onPullDownRefresh() {
			this.fetchMenuItems();
			uni.stopPullDownRefresh();
		},
		components: {
			Footer,
			common
		},
		methods: {
			fetchMenuItems() {
				getRequest(api.myModels, `?key=${this.sessionId}`)
					.then(res => {
						if (res === null) {
							// 请求失败，处理错误
							this.$refs.common.messageToggle('error', '数据异常，无法获取主菜单');
							return;
						}
						if (res[0] !== 'product') {
							this.isItemMode = true;
						}
						this.menuItems = res.slice(1);
					})
					.catch(err => {
						this.$refs.common.dialogToggle('error', err);
					});
			},
			getAllLocation() {
				getRequest(api.allLocation, `?key=${this.sessionId}`)
					.then(res => {
						if (res === null) {
							// 请求失败，处理错误
							this.$refs.common.messageToggle('error', '数据异常，无法获取库位');
							return;
						}
						uni.setStorageSync('AllLocation', res);
						this.$store.dispatch('commitAllLocation', {
							AllLocation: res
						});
					})
					.catch(err => {
						this.$refs.common.dialogToggle('error', err);
					});
			},
			getAllBox() {
				getRequest(api.allBox, `?key=${this.sessionId}`)
					.then(res => {
						if (res === null) {
							// 请求失败，处理错误
							this.$refs.common.messageToggle('error', '数据异常，无法获取周转箱');
							return;
						}
						uni.setStorageSync('AllBox', res);
						this.$store.dispatch('commitAllBox', {
							AllBox: res
						});
					})
					.catch(err => {
						this.$refs.common.dialogToggle('error', err);
					});
			},
			async onMenuItemClick(item) {
				console.log('菜单项被点击:', item);
				if (this.isItemMode) {
					switch (item) {
						case '查询':
							uni.navigateTo({
								url: '/pages/item/search/search'
							});
							break;
						case '收货':
							uni.navigateTo({
								url: '/pages/item/receive_goods/index'
							});
							break;
						case 'IQC':
							uni.navigateTo({
								url: '/pages/item/iqc/index'
							});
							break;
						case '入库':
							uni.navigateTo({
								url: '/pages/item/stock_in/index'
							});
							break;
						case '出库':
							uni.navigateTo({
								url: '/pages/item/stock_out/index'
							});
							break;
						case '盘点':
							const inventory = await this.getCurrentInventory();
							uni.navigateTo({
								url: `/pages/item/take_stock/index?data=${encodeURIComponent(JSON.stringify(inventory))}`
							});
							break;
						case '移库':
							uni.navigateTo({
								url: '/pages/item/move/index'
							});
							break;
						case '调拨':
							uni.navigateTo({
								url: '/pages/item/transfer/index'
							});
							break;
						case '跨组织调拨':
							uni.navigateTo({
								url: '/pages/item/cross_transfer/index'
							});
							break;
						case '周转箱':
							uni.navigateTo({
								url: '/pages/item/box/index'
							});
							break;
						case '新增内部料':
							uni.navigateTo({
								url: '/pages/item/internal_materials/index'
							});
							break;
						default:
							break;
					}
				} else {
					switch (item) {
						case '查询':
							uni.navigateTo({
								url: '/pages/product/search/index'
							});
							break;
						case '入库':
							uni.navigateTo({
								url: '/pages/product/stock_in/index'
							});
							break;
						case '出库':
							uni.navigateTo({
								url: '/pages/product/stock_out/index'
							});
							break;
						case '盘点':
							const productInventory = await this.getCurrentProductInventory();
							uni.navigateTo({
								url: `/pages/product/inventory/index?data=${encodeURIComponent(JSON.stringify(productInventory))}`
							});
							break;
						case '检验':
							uni.navigateTo({
								url: '/pages/product/check/pack'
							});
							break;
						case 'LAZ检验':
							uni.navigateTo({
								url: '/pages/product/check/laz'
							});
							break;
						case '物流单检验':
							uni.navigateTo({
								url: '/pages/product/check/transport'
							});
							break;
						case '移库':
							uni.navigateTo({
								url: '/pages/product/move/index'
							});
							break;
						case '资产盘点':
							uni.navigateTo({
								url: '/pages/product/assets_inventory/index'
							});
							break;
						case '调拨':
							uni.navigateTo({
								url: '/pages/product/transfer/index'
							});
						case '包装':
							uni.navigateTo({
								url: '/pages/product/pack/index'
							});
							break;
						default:
							break;
					}
				}
			},
			exit() {
				// 清除全局变量
				this.$store.dispatch('logout');
				// 跳转到首页，并且关闭当前页面
				uni.redirectTo({
					url: '/pages/index/login'
				});
			},
			async getCurrentInventory() {
				const data = await getRequest(api.currentInventory, `?key=${this.sessionId}`);
				if (data === null || Object.keys(data) <= 0) {
					this.$refs.common.messageToggle('warn', '当前仓库无正在执行的盘点单');
					return;
				}
				return data;
			},
			async getCurrentProductInventory() {
				const data = await getRequest(api.currentProductInventory, `?key=${this.sessionId}`);
				if (data === null || Object.keys(data) <= 0) {
					this.$refs.common.messageToggle('warn', '当前仓库无正在执行的盘点单');
					return;
				}
				return data;
			},
			handleSetting() {
				uni.navigateTo({
					url: '/pages/index/settings'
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
		mounted() {
			this.hideLoading();
		},
		computed: {
			formattedMenuItems() {
				let rows = [];
				for (let i = 0; i < this.menuItems.length; i++) {
					if (i % 2 === 0) {
						rows.push([this.menuItems[i]]);
					} else {
						const lastRow = rows[rows.length - 1];
						if (lastRow && lastRow.length < 2) {
							lastRow.push(this.menuItems[i]);
						} else {
							rows.push([this.menuItems[i]]);
						}
					}
				}
				// // 检查最后是否只有一个按钮，如果是，则单独作为一行
				// if (rows[rows.length - 1].length === 1) {
				// 	rows.push([rows.pop()[0]]);
				// }
				return rows;
			}
		}
	};
</script>

<style>
	.custom-navbar {
		position: fixed;
		top: 0;
		width: 100%;
		z-index: 9999;
		background-color: #f8f8f8;
	}

	.navbar-content {
		height: 44px;
		display: flex;
		align-items: center;
		justify-content: space-between;
		padding: 0 15px;
	}

	.navbar-title {
		font-size: 17px;
		margin-left: 42%;
	}

	.right-btn {
		padding: 5px;
	}

	.btn-image {
		width: 22px;
		height: 22px;
	}


	.main-menu {
		display: flex;
		flex-wrap: wrap;
		/* 从左到右排列按钮行 */
		justify-content: flex-start;
		/* 屏幕左右的外边距 */
		padding: 0 25px;
	}

	.menu-row {
		display: flex;
		justify-content: space-between;
		width: 100%;
		padding: 10px 0;
	}

	.menu-button {
		/* 每个按钮占据一行一半减去间距 */
		flex-basis: calc(50% - 20px);
		text-align: center;
	}

	.menu-button button {
		width: 100%;
		padding: 5px;
		border: none;
		background-color: #e0e0e0;
		color: #333;
		border-radius: 5px;
		cursor: pointer;
	}

	.menu-button button:hover {
		background-color: #d6d6e0;
	}

	.bottom-button {
		margin-top: auto;
		/* 将按钮推至底部 */
		width: 100%;
		/* 按钮宽度 */
		position: fixed;
		/* 固定定位 */
		bottom: 20px;
		/* 底部对齐 */
		left: 0;
		/* 左侧对齐 */
		right: 0;
		/* 右侧对齐 */
	}
</style>