<template>
	<view class='take-scan-container'>
		<view class='take-scan-nav'>
			<label style="float: left;">{{ scanInfo }}</label>
			<view style="float: right;">
				<checkbox-group @change="checkboxChange">
					<checkbox :checked="isChecked">删除扫描</checkbox>
				</checkbox-group>
			</view>
		</view>
		<view class="take-scan-tb">
			<uni-table border emptyText="暂无更多数据">
				<uni-tr>
					<uni-th width="150" align="center">序列号</uni-th>
					<uni-th width="150" align="center">物料号</uni-th>
					<uni-th width="80" align="center">数量</uni-th>
				</uni-tr>
				<uni-tr v-for="(item, index) in takeScanList" :key="index">
					<uni-td align="center"> {{ item.ItemNo }} </uni-td>
					<uni-td align="center"> {{ item.GoodsNo }} </uni-td>
					<uni-td align="center"> {{ item.Qty }} </uni-td>
				</uni-tr>
			</uni-table>
		</view>
	</view>
	<view class="tool">
		<uni-row>
			<uni-col :span='12'>
				<button type="default" @click="handleRefresh" class="bottom-button">刷新</button>
			</uni-col>
			<uni-col :span='12'>
				<button type="primary" @click="handleChangeBox" class="bottom-button">换箱</button>
			</uni-col>
		</uni-row>
	</view>
	<Footer />
	<view>
		<!-- 提示窗 -->
		<uni-popup ref="infoDialog" type="dialog">
			<uni-popup-dialog type="info" cancelText="关闭" confirmText="同意" title="通知" :content="infoDialogContent"
				@confirm="dialogConfirm"></uni-popup-dialog>
		</uni-popup>
		<!-- 公共组件 -->
		<common ref="common" />
		<!-- 扫描 -->
		<scan />
	</view>
</template>

<script>
	import api from '@/api';
	import {
		getRequest,
		postRequest
	} from '@/common/request.js';
	import scan from '@/uni_modules/xw-scan/components/xw-scan/xw-scan.vue';
	import common from '@/components/common.vue';
	import Footer from '../../footer.vue';

	export default {
		data() {
			return {
				sessionId: this.$store.getters.getSessionId,
				AllBox: null,
				infoDialogContent: '',
				scanCode: '',
				scanInfo: '',
				isChecked: false,
				takeScanList: [],
				currentBoxNo: '',
				currentItems: [],
				flag: '',
				isScanning: false
			}
		},
		components: {
			Footer,
			scan,
			common
		},
		onLoad() {
			this.AllBox = new Set(uni.getStorageSync('AllBox'));
		},
		onShow: function() {
			uni.$off('scan'); // 每次进来先 移除全局自定义事件监听器

			// 创建防抖函数
			const debouncedScanHandler = this.$debounce((res) => {
				// 如果正在执行扫描处理，则忽略新的扫描事件
				if (this.isScanning) {
					return;
				}
				// 加锁
				this.isScanning = true;

				console.log('扫码结果：', res.code);
				this.scanCode = res.code;

				Promise.resolve()
					.then(() => {
						// 扫描到周转箱
						if (this.AllBox.has(res.code)) {
							// 如果箱号与当前箱号一致,则略过
							if (res.code === this.currentBoxNo) {
								return;
							}
							//如果当前有正在执行的周转箱,则询问是否切换
							if (this.currentBoxNo !== '') {
								uni.$audioManager.play('warning');
								this.flag = 'box';
								this.infoDialogContent = `正在装箱，是否切换到扫描周转箱[${res.code}]？`;
								this.$refs.infoDialog.open();
							} else {
								this.loadBox();
							}
							return;
						}
						if (this.isChecked) {
							//删除扫描
							this.deleteScan();
						} else {
							//收货扫描
							this.takeScan();
						}
					})
					.finally(() => {
						this.isScanning = false;
					});
			});

			uni.$on('scan', (res) => {
				debouncedScanHandler(res);
			})
		},
		onBackPress() {
			this.$emit('refresh-take-list');
		},
		methods: {
			checkboxChange(event) {
				this.isChecked = !this.isChecked;
			},
			async loadBox() {
				this.clearBox();
				this.currentBoxNo = this.scanCode;
				var res = await getRequest(api.listBoxItems,
					`?key=${this.sessionId}&BoxNo=${this.scanCode}`);
				if (res !== null && res !== '' && res.length > 0) {
					for (var i = 0; i < res.length; i++) {
						this.currentItems.push(res[i]);
						this.takeScanList.push(res[i]);
					}
				}
				this.displaySummary();
			},
			async dialogConfirm() {
				try {
					if (this.flag === 'box') {
						this.loadBox();
					} else if (this.flag === 'pack') {
						const res = await getRequest(api.scanTakePack,
							`?key=${this.sessionId}&PackNo=${this.scanCode}&BoxNo=${this.currentBoxNo}`
						);
						for (var i = 0; i < res.length; i++) {
							this.currentItems.push(res[i]);
							this.takeScanList.push(res[i]);
						}
						this.displaySummary();
					} else if (this.flag === 'other') {
						const res = await getRequest(api.scanTake,
							`?key=${this.sessionId}&ItemNo=${this.scanCode}&BoxNo=${this.currentBoxNo}`
						);
						this.currentItems.push(res);
						this.takeScanList.push(res);
						this.displaySummary();
					}
				} catch (err) {
					this.$refs.common.dialogToggle('error', err);
					return;
				}
			},
			async deleteScan() {
				try {
					await getRequest(api.deleteScanTake,
						`?key=${this.sessionId}&ItemNo=${this.scanCode}`);
					var deleteObj = {
						ItemNo: this.scanCode,
						GoodsNo: '删除物料',
						Qty: 0
					};
					uni.$audioManager.play('scan');
					this.takeScanList.push(deleteObj);
				} catch (err) {
					this.$refs.common.dialogToggle('error', err);
					return;
				}
			},
			async takeScan() {
				try {
					if (this.scanCode.startsWith('SWITEMPK')) {
						if (this.currentBoxNo !== '') {
							const status = await getRequest(api.checkBoxPack,
								`?key=${this.sessionId}&BoxNo=${this.currentBoxNo}&PackNo=${this.scanCode}`
							);
							if (status === 0) {
								this.$refs.common.messageToggle('warn', '不能装入不同物料');
							} else if (status === 1) {
								uni.$audioManager.play('warning');
								this.flag = 'pack';
								this.infoDialogContent = '生产日期不一致,是否继续装入?';
								this.$refs.infoDialog.open();
							} else {
								const res = await getRequest(api.scanTakePack,
									`?key=${this.sessionId}&PackNo=${this.scanCode}&BoxNo=${this.currentBoxNo}`
								);
								uni.$audioManager.play('scan');
								for (var i = 0; i < res.length; i++) {
									this.currentItems.push(res[i]);
									this.takeScanList.push(res[i]);
								}
								this.displaySummary();
							}
							return;
						}
					} else {
						if (this.currentBoxNo !== '') {
							const status = await getRequest(api.checkBoxItem,
								`?key=${this.sessionId}&BoxNo=${this.currentBoxNo}&ItemNo=${this.scanCode}`
							);
							if (status === 0) {
								this.$refs.common.messageToggle('warn', '不能装入不同物料');
								return;
							}
							if (status === 1) {
								uni.$audioManager.play('warning');
								this.flag = 'other';
								this.infoDialogContent = '生产日期不一致,是否继续装入?';
								this.$refs.infoDialog.open();
								return;
							}
						}
						const res = await getRequest(api.scanTake,
							`?key=${this.sessionId}&ItemNo=${this.scanCode}&BoxNo=${this.currentBoxNo}`
						);
						uni.$audioManager.play('scan');
						this.currentItems.push(res);
						this.takeScanList.push(res);
						this.displaySummary();
					}
				} catch (err) {
					this.$refs.common.dialogToggle('error', err);
					return;
				}
			},
			async handleRefresh() {
				if (this.currentBoxNo === '') {
					this.$refs.common.messageToggle('warn', '周转箱为空，不能刷新');
					return;
				}
				this.currentItems = [];
				this.scanInfo = '';
				this.takeScanList = [];

				try {
					var res = await getRequest(api.listBoxItems,
						`?key=${this.sessionId}&BoxNo=${this.currentBoxNo}`);
					if (res === null || res === '' || res.length < 1) {
						this.$refs.common.messageToggle('error', '数据异常，无法获取周转箱息');
						return;
					}
					for (var i = 0; i < res.length; i++) {
						this.currentItems.push(res[i]);
						this.takeScanList.push(res[i]);
					}
					this.displaySummary();
				} catch (err) {
					this.$refs.common.dialogToggle('error', err);
				}
			},
			handleChangeBox() {
				if (this.currentItems.length < 1) {
					this.$refs.common.messageToggle('warn', '周转箱为空，不能换箱');
					return;
				}
				this.clearBox();
				this.displaySummary();
			},
			displaySummary() {
				var qty = 0;
				for (var i = 0; i < this.currentItems.length; i++) {
					qty += this.currentItems[i].Qty;
				}
				this.scanInfo =
					`[${this.currentItems.length}/${qty}]${this.currentBoxNo === '' ? '无' : this.currentBoxNo}`;
			},
			clearBox() {
				this.currentBoxNo = '';
				this.currentItems = [];
				this.scanInfo = '';
				this.takeScanList = [];
			},
		}
	};
</script>

<style>
	.take-scan-container {
		padding: 20px 25px;
	}

	.take-scan-nav {
		height: 45px;
	}

	.take-scan-tb {
		padding-bottom: 45px;
	}

	.tool {
		margin-top: auto;
		width: 100%;
		position: fixed;
		bottom: 20px;
		left: 0;
		right: 0;
		height: 45px;
		line-height: 45px;
	}
</style>