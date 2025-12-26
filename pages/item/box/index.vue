<template>
	<view class="box-container">
		<view class="flex-row">
			<uni-data-checkbox :selectedColor="selectedColor" v-model="stateFlag" :localdata="state"
				@change="handleCheckboxChange" class="state-cb"></uni-data-checkbox>
		</view>
		<uni-row style="padding-bottom: 10px;">
			<uni-col :span="16" :class="boxNoClass">{{ boxNo }}&nbsp;</uni-col>
			<uni-col :span="8">&nbsp;{{ summary }}</uni-col>
		</uni-row>
		<uni-table border :loading='loading' emptyText="暂无更多数据">
			<uni-tr>
				<uni-th width="150" align="center">序列号</uni-th>
				<uni-th width="150" align="center">物料号</uni-th>
				<uni-th width="130" align="center">生产日期</uni-th>
				<uni-th width="70" align="center">数量</uni-th>
				<!-- <uni-th width="300" align="center">物料名称</uni-th> -->
			</uni-tr>
			<uni-tr v-for="(item, index) in boxItemDetails" :key="index" :class="{ 'highlight': isSelected(index) }"
				:style="{ backgroundColor: item.backgroundColor }">
				<uni-td align="center" :style="{ color: item.color }"> {{ item.ItemNo }} </uni-td>
				<uni-td align="center" :style="{ color: item.color }"> {{ item.GoodsNo }} </uni-td>
				<uni-td align="center" :style="{ color: item.color }"> {{ item.ProductDate }} </uni-td>
				<uni-td align="center" :style="{ color: item.color }"> {{ item.Qty }} </uni-td>
				<!-- <uni-td align="center" :style="{ color: item.color }"> {{ item.GoodsName }} </uni-td> -->
			</uni-tr>
		</uni-table>
	</view>
	<view class="tool">
		<uni-row>
			<uni-col :span="8">
				<button type="default" :disabled="isDisabledRefresh" @click="handleRefresh"
					class="bottom-button">刷新</button>
			</uni-col>
			<uni-col :span="8">
				<button type="primary" @click="handleClear" class="bottom-button">清空</button>
			</uni-col>
			<uni-col :span="8">
				<button type="warn" @click="handleDevanning" class="bottom-button">拆箱</button>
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
		<!-- 扫描 -->
		<scan />
		<common ref="common" />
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
				loading: false,
				selectedRow: -1,
				infoDialogContent: '',
				flag: '',
				scanCode: '',
				selectedColor: 'green',
				stateFlag: 'encasement',
				state: [{
					text: '装箱',
					value: 'encasement'
				}, {
					text: '删除',
					value: 'delete'
				}, {
					text: '查询',
					value: 'search'
				}],
				AllBox: [],
				sessionId: this.$store.getters.getSessionId,
				boxNo: '',
				summary: '',
				boxItemDetails: [],
				boxNoClass: '',
				isScanning: false, // 扫描锁标志
				isDisabledRefresh: false,
			}
		},
		components: {
			Footer,
			common,
			scan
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
						if (this.stateFlag === 'encasement') {
							// 装箱
							if (this.AllBox.has(res.code)) {
								this.clearData();
								// 扫描到了周转箱
								this.boxNo = res.code;
								this.loadBox();
							} else {
								if (this.boxNo === '') {
									this.$refs.common.messageToggle('warn', '需要先扫描箱码');
									return;
								}
								this.checkBoxItem();
							}
						} else if (this.stateFlag === 'delete') {
							// 删除
							if (this.AllBox.has(res.code)) {
								// 扫描到了周转箱
								this.boxNo = res.code;
								this.loadBox();
							} else {
								if (this.boxNo === '') {
									this.$refs.common.messageToggle('warn', '需要先扫描箱码');
									return;
								}
								this.deleteItemToBox();
							}
							this.updateSummary();
						} else {
							// 查询
							if (this.boxNo === '') {
								if (this.AllBox.has(res.code)) {
									// 扫描到了周转箱
									this.searchBoxNo();
								} else {
									this.getBoxNo();
								}
							} else {
								uni.$audioManager.play('scan');
								if (this.AllBox.has(res.code)) {
									// 扫描到周转箱码
									this.boxNoClass = 'green';
									return;
								}
								let item = {};
								// 记录符合条件的索引，并置顶
								for (var i = 0; i < this.boxItemDetails.length; i++) {
									if (this.boxItemDetails[i].ItemNo === this.scanCode) {
										item = this.boxItemDetails[i];
										item.backgroundColor = 'green';
										item.color = 'white';
										this.boxItemDetails.splice(i, 1);
										this.boxItemDetails.unshift(item);
										return;
									}
								}
								this.$refs.common.dialogToggle('warn',
									`扫描到的条码[${this.scanCode}]与箱码和物料序列号均不匹配`);
								return;
							}
						}
					})
					.finally(() => {
						this.isScanning = false;
						this.hideLoading();
					});
			});

			uni.$on('scan', (res) => {
				debouncedScanHandler(res);
			})
		},
		methods: {
			handleCheckboxChange() {
				if (this.stateFlag === 'encasement') {
					this.selectedColor = 'green';
				} else if (this.stateFlag === 'delete') {
					this.selectedColor = 'red';
				} else {
					this.selectedColor = 'blue';
				}
			},
			isSelected(index) {
				return this.selectedRow === index;
			},
			selectRow(index) {
				this.selectedRow = index;
			},
			handleRefresh() {
				if (this.isDisabledRefresh) {
					uni.showToast({
						title: '请勿频繁操作',
						icon: 'none'
					});
					return;
				}
				this.isDisabledRefresh = true;
				this.clearData();
				Promise.resolve()
					.then(() => {
						this.loadBox();
					})
					.finally(() => {
						// 确保至少有冷却时间的间隔
						setTimeout(() => {
							this.isDisabledRefresh = false;
						}, 600);
					});
			},
			handleClear() {
				this.boxNo = '';
				this.clearData();
			},
			clearData() {
				this.boxNoClass = '';
				this.summary = '';
				this.boxItemDetails = [];
			},
			handleDevanning() {
				if (this.stateFlag === 'search') {
					this.$refs.common.messageToggle('warn', '查询模式下不允许拆箱');
					return;
				}
				if (this.boxNo === '') {
					this.$refs.common.messageToggle('warn', '没有扫描的箱号');
					return;
				}
				this.flag = 'devanning';
				this.infoDialogContent = '是否确定要拆分该箱所有物料？';
				this.$refs.infoDialog.open();
			},
			async dialogConfirm() {
				if (this.flag === 'devanning') {
					try {
						await getRequest(api.freeBox,
							`?key=${this.sessionId}&Barcode=${this.boxNo}`);
						this.boxItemDetails = [];
					} catch (err) {
						this.$refs.common.dialogToggle('error', err);
						return;
					}
					this.updateSummary();
				} else if (this.flag === 'scanBox') {
					try {
						const res = await getRequest(api.addItemToBox,
							`?key=${this.sessionId}&ItemNo=${this.scanCode}&BoxNo=${this.boxNo}`);
						const obj = {
							ItemNo: res.ItemNo,
							GoodsNo: res.GoodsNo,
							ProductDate: this.formatJsonDate(res.ProductDate),
							Qty: res.Qty,
						};
						this.boxItemDetails.push(obj);
						this.updateSummary();
					} catch (err) {
						this.$refs.common.dialogToggle('error', err);
						return;
					}
				}
			},
			async searchBoxNo() {
				this.boxNo = this.scanCode;
				this.boxNoClass = 'green';
				await this.loadBox();
				await this.updateSummary();
				if (this.boxItemDetails.length <= 0) {
					this.clearData();
					this.$refs.common.messageToggle('info', '该周转箱为空');
					return;
				}
			},
			async loadBox() {
				if (this.boxNo === '') {
					this.$refs.common.messageToggle('warn', '未扫描箱号');
					return;
				}
				this.loading = true;
				try {
					var data = await getRequest(api.listBoxItemDetails,
						`?key=${this.sessionId}&Barcode=${this.boxNo}`);
					if (data === null || data === '') {
						this.$refs.common.messageToggle('warn', '周转箱物料明细为空');
						return;
					}
					uni.$audioManager.play('scan');
					for (var i = 0; i < data.length; i++) {
						const obj = {
							ItemNo: data[i].split(',')[0],
							GoodsNo: data[i].split(',')[1],
							ProductDate: data[i].split(',')[2],
							Qty: data[i].split(',')[3],
						};
						this.boxItemDetails.push(obj);
					}
				} catch (err) {
					this.$refs.common.dialogToggle('error', err);
					this.loading = false;
					return;
				}
				this.updateSummary();
				this.loading = false;
				return;
			},
			updateSummary() {
				let qty = 0;
				if (this.boxItemDetails.length > 0) {
					for (var i = 0; i < this.boxItemDetails.length; i++) {
						qty += parseInt(this.boxItemDetails[i].Qty);
					}
				}
				this.summary = `${this.boxItemDetails.length}/${qty}`;
			},
			async checkBoxItem() {
				try {
					const status = await getRequest(api.checkBoxItem,
						`?key=${this.sessionId}&BoxNo=${this.boxNo}&ItemNo=${this.scanCode}`);
					console.info(status)
					if (status === 0) {
						uni.$audioManager.play('warning');
						this.$refs.common.messageToggle('warn', '不能装入不同物料');
						return;
					} else if (status === 1) {
						uni.$audioManager.play('warning');
						this.flag = 'scanBox';
						this.infoDialogContent = '生产日期不一致,是否继续装入?';
						this.$refs.infoDialog.open();
						return;
					}

					const res = await getRequest(api.addItemToBox,
						`?key=${this.sessionId}&ItemNo=${this.scanCode}&BoxNo=${this.boxNo}`);
					uni.$audioManager.play('scan');
					const obj = {
						ItemNo: res.ItemNo,
						GoodsNo: res.GoodsNo,
						ProductDate: this.formatJsonDate(res.ProductDate),
						Qty: res.Qty,
					};
					this.boxItemDetails.push(obj);
					this.updateSummary();
				} catch (err) {
					this.$refs.common.dialogToggle('error', err);
				}
				return;
			},
			async deleteItemToBox() {
				try {
					await getRequest(api.deleteItemToBox,
						`?key=${this.sessionId}&ItemNo=${this.scanCode}&BoxNo=${this.boxNo}`);
					uni.$audioManager.play('scan');
					// 获取对象的所有键
					const keys = Object.keys(this.boxItemDetails[0]);
					// 获取第一个键
					const firstKey = keys[0];

					let qty = 0;
					for (var i = this.boxItemDetails.length - 1; i >= 0; i--) {
						if (this.boxItemDetails[i][firstKey] === this.scanCode) {
							this.boxItemDetails.splice(i, 1);
						} else {
							qty += parseInt(this.boxItemDetails[i].Qty);
						}
					}
					this.summary = `${this.boxItemDetails.length}/${qty}`;
				} catch (err) {
					this.$refs.common.dialogToggle('error', err);
				}
				return;
			},
			async getBoxNo() {
				try {
					const boxNo = await getRequest(api.getBoxNo,
						`?key=${this.sessionId}&BoxNo=${this.scanCode}`);
					this.boxNo = boxNo;
					this.boxNoClass = '';
					await this.loadBox();

					let item = {};
					// 获取对象的所有键
					const keys = Object.keys(this.boxItemDetails[0]);
					// 获取第一个键
					const firstKey = keys[0];
					// 记录符合条件的索引
					let index = -1;
					for (var i = 0; i < this.boxItemDetails.length; i++) {
						if (this.boxItemDetails[i][firstKey] === this.scanCode) {
							item = this.boxItemDetails[i];
							index = i;
							break;
						}
					}
					if (Object.keys(item).length > 0) {
						item.backgroundColor = 'green';
						item.color = 'white';
						this.boxItemDetails.splice(index, 1);
						this.boxItemDetails.unshift(item);
					}
				} catch (err) {
					this.$refs.common.dialogToggle('error', err);
				}
				return;
			},
			formatJsonDate(jsonDate) {
				const ms = parseInt(jsonDate.match(/\d+/)[0]);
				return new Date(ms).toISOString().slice(0, 10);
			},
			showLoading() {
				uni.showLoading({
					title: '加载中...',
					mask: true
				});
			},
			hideLoading() {
				uni.hideLoading();
			},
		},
	};
</script>

<style>
	.box-container {
		padding: 15px 25px;
		max-height: 88vh;
		overflow: auto;
	}

	.flex-row {
		display: flex;
		align-items: center;
		padding-bottom: 10px;
	}

	.state-cb {
		position: absolute;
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

	.highlight {
		background-color: #5fc7e6 !important;
	}

	.green {
		color: white;
		background-color: green;
	}
</style>