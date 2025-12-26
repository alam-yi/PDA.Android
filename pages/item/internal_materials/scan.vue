<template>
	<view class="main">
		<uni-segmented-control :current="current" :values="items" style-type="button" @clickItem="onClickItem" />
		<!-- 基本 -->
		<view v-if="current === 0" class="tabPage">
			<view class='take-scan-nav'>
				<view style="float: right;">
					<checkbox-group @change="checkboxChange">
						<checkbox :checked="isChecked">删除扫描</checkbox>
					</checkbox-group>
				</view>
			</view>
			<view class="take-scan-tb">
				<uni-table border :loading='itemLoading' emptyText="暂无更多数据">
					<uni-tr>
						<uni-th width="200" align="center">序列号</uni-th>
						<uni-th width="80" align="center">数量</uni-th>
						<uni-th width="150" align="center">物料号</uni-th>
						<uni-th width="300" align="center">规格型号</uni-th>
					</uni-tr>
					<uni-tr v-for="(item, index) in itemList" :key="index">
						<uni-td align="center"> {{ item.ItemNo }} </uni-td>
						<uni-td align="center"> {{ item.Qty }} </uni-td>
						<uni-td align="center"> {{ item.GoodsNo }} </uni-td>
						<uni-td align="center"> {{ item.GoodsName }} </uni-td>
					</uni-tr>
				</uni-table>
			</view>
		</view>
		<!-- 明细 -->
		<view v-if="current === 1" class="tabPage">
			<uni-table border :loading='detailLoading' emptyText="暂无更多数据">
				<uni-tr>
					<uni-th width="200" align="center">采购单号</uni-th>
					<uni-th width="60" align="center">行号</uni-th>
					<uni-th width="80" align="center">总数</uni-th>
					<uni-th width="80" align="center">备货数</uni-th>
					<uni-th width="150" align="center">物料号</uni-th>
					<uni-th width="300" align="center">规格型号</uni-th>
				</uni-tr>
				<uni-tr v-for="(item, index) in details">
					<uni-td align="center"> {{ item.SupplyPlanId }} </uni-td>
					<uni-td align="center"> {{ item.SupplyPlanSn }} </uni-td>
					<uni-td align="center"> {{ item.TotalQty }} </uni-td>
					<uni-td align="center"> {{ item.AddQty }} </uni-td>
					<uni-td align="center"> {{ item.GoodsNo }} </uni-td>
					<uni-td align="center"> {{ item.GoodsName }} </uni-td>
				</uni-tr>
			</uni-table>
		</view>
	</view>
	<view class="tool">
		<uni-row>
			<uni-col>
				<button type="default" @click="handleRefresh" class="bottom-button">刷新</button>
			</uni-col>
		</uni-row>
	</view>
	<Footer />
	<view>
		<!-- 提示窗 -->
		<uni-popup ref="infoDialog" type="dialog">
			<uni-popup-dialog type="info" cancelText="关闭" confirmText="同意" title="通知" :content="infoDialogContent"
				@confirm="dialogConfirm" @close="dialogClose"></uni-popup-dialog>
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
	import {
		Enums
	} from '@/common/enums.js';
	import Footer from '../../footer.vue';

	export default {
		data() {
			return {
				items: ['物料', '明细'],
				current: 0,
				itemLoading: false,
				detailLoading: false,
				infoDialogContent: '',
				sessionId: this.$store.getters.getSessionId,
				isChecked: false,
				scanCode: '',
				ticketNo: '',
				itemList: [],
				details: [],
				isScanning: false // 扫描锁标志
			}
		},
		components: {
			Footer,
			scan,
			common
		},
		onBackPress() {
			this.$emit('refresh-stock-in-list');
		},
		onLoad(option) {
			this.ticketNo = option.ticketNo === undefined ? '' : option.ticketNo;
			this.showLoading();
			Promise.resolve()
				.then(() => {
					this.getItems();
					this.getDetails();
				})
				.finally(() => {
					this.hideLoading();
				});
		},
		onShow: function() {
			console.log(Date.now())
			uni.$off('scan'); // 每次进来先 移除全局自定义事件监听器

			// 创建防抖函数
			const debouncedScanHandler = this.$debounce((res) => {
				// 如果正在执行扫描处理，则忽略新的扫描事件
				if (this.isScanning) {
					return;
				}
				// 加锁
				this.isScanning = true;
				console.log(res)
				console.log('扫码结果：', res.code);
				this.scanCode = res.code;
				this.showLoading();
				Promise.resolve()
					.then(() => {
						if (!this.isChecked) {
							this.scan();
						} else {
							this.deleteScan();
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
			onClickItem(e) {
				if (this.current !== e.currentIndex) {
					this.current = e.currentIndex
				}
			},
			checkboxChange(event) {
				this.isChecked = !this.isChecked;
			},
			async getItems() {
				this.itemLoading = true;
				try {
					var data = await getRequest(api.getItemsByTicketNo,
						`?key=${this.sessionId}&TicketNo=${this.ticketNo}`
					);
					this.itemList = data;
				} catch (err) {
					this.$refs.common.dialogToggle('error', err);
				}
				this.itemLoading = false;
			},
			async getDetails() {
				this.detailLoading = true;
				try {
					var data = await getRequest(api.getSupplyTicketDetailsByTicketNo,
						`?key=${this.sessionId}&TicketNo=${this.ticketNo}`
					);
					this.details = data;
				} catch (err) {
					this.$refs.common.dialogToggle('error', err);
				}
				this.detailLoading = false;

				const totalQty = this.details.reduce((sum, item) => sum + (item.TotalQty || 0), 0);
				const addQty = this.details.reduce((sum, item) => sum + (item.AddQty || 0), 0);
				this.items = ['物料', `明细（${addQty}/${totalQty}）`];
			},
			async scan() {
				try {
					const data = await getRequest(api.scanMesQrCode,
						`?key=${this.sessionId}&TicketNo=${this.ticketNo}&Code=${this.scanCode}`);
					uni.$audioManager.play('scan');
					this.itemList.push(data);
					this.getDetails();
				} catch (err) {
					this.$refs.common.dialogToggle('error', err);
					return;
				}
			},
			async deleteScan() {
				try {
					const data = await getRequest(api.deleteInternalItem,
						`?key=${this.sessionId}&TicketNo=${this.ticketNo}&Code=${this.scanCode}`);
					uni.$audioManager.play('scan');
					this.itemList = this.itemList.filter(s => s.ItemNo !== this.scanCode);
					this.getDetails();
				} catch (err) {
					this.$refs.common.dialogToggle('error', err);
					return;
				}
			},
			handleRefresh() {
				this.getItems();
				this.getDetails();
			},
			async dialogConfirm() {
				try {
					await getRequest(api.delStockInScan,
						`?key=${this.sessionId}&TicketNo=${this.ticketNo}&code=${this.item.ItemNo}`
					);
					this.details = [];
					this.getListScanItemsWithSummary();
				} catch (err) {
					this.$refs.common.dialogToggle('error', err);
					return;
				}
			},
			formatJsonDate(jsonDate) {
				const ms = parseInt(jsonDate.match(/\d+/)[0]);
				return new Date(ms).toISOString().slice(0, 10);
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
	};
</script>

<style>
	.main {
		padding: 15px 0;
		max-height: 80vh;
		overflow: auto;
	}

	.tabPage {
		padding: 15px;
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

	.highlight {
		background-color: #5fc7e6 !important;
	}

	.special-lb {
		color: blue;
	}
</style>