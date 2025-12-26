<template>
	<view class="table-container">
		<uni-table border :loading='loading' emptyText="暂无更多数据" id="packTb" ref="checkTb">
			<uni-tr>
				<uni-th width="130" align="center">入库单号</uni-th>
				<uni-th width="70" align="center">类型</uni-th>
				<uni-th width="70" align="center">计划</uni-th>
				<uni-th width="70" align="center">已扫</uni-th>
				<uni-th width="200" align="center">规格型号</uni-th>
			</uni-tr>
			<uni-tr v-for="(item, index) in stockInList" :key="index" :class="{ 'highlight': isSelected(index) }"
				@click="selectRow(index)">
				<uni-td align="center"> {{ item.TicketNo }} </uni-td>
				<uni-td align="center"> {{ parseItemStockInType(item.StockInType) }} </uni-td>
				<uni-td align="center"> {{ item.TotalQty }} </uni-td>
				<uni-td align="center"> {{ item.ScanQty }} </uni-td>
				<uni-td align="center"> {{ item.TicketName }} </uni-td>
			</uni-tr>
		</uni-table>
	</view>
	<view class="tool">
		<uni-row>
			<uni-col :span="8">
				<button type="default" @click="handleRefresh" class="bottom-button">刷新</button>
			</uni-col>
			<uni-col :span="8">
				<button type="primary" @click="handleAudit" class="bottom-button">审核</button>
			</uni-col>
			<uni-col :span="8">
				<button type="warn" @click="jumpToStockInScan" class="bottom-button">入库</button>
			</uni-col>
		</uni-row>
	</view>
	<Footer />
	<view>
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
				sessionId: this.$store.getters.getSessionId,
				loading: false,
				stockInList: [],
				selectedRow: -1,
				scanCode: '',
			}
		},
		components: {
			Footer,
			scan,
			common
		},
		onLoad() {
			this.getListItemStockIn();
		},
		onShow: function() {
			uni.$on('refresh-stock-in-list', this.getListItemStockIn());

			uni.$off('scan'); // 每次进来先 移除全局自定义事件监听器
			uni.$on('scan', (res) => {
				console.log('扫码结果：', res.code);
				if (this.stockInList && this.stockInList.find(s => s.TicketNo === res.code)) {
					uni.navigateTo({
						url: `/pages/item/stock_in/scan?ticketNo=${res.code}`
					});
				}
			})
		},
		methods: {
			async getListItemStockIn() {
				this.loading = true;
				try {
					var data = await getRequest(api.listItemStockIn, `?key=${this.sessionId}`);
					if (data === null || data === '') {
						this.$refs.common.messageToggle('error', '加载失败，无法获取入库数据');
						return;
					}
					this.stockInList = data;
				} catch (err) {
					this.$refs.common.dialogToggle('error', err);
				}
				this.loading = false;
			},
			handleRefresh() {
				this.getListItemStockIn();
			},
			async dialogConfirm(ticketNo) {
				try {
					await getRequest(api.scanTakeTicket,
						`?key=${this.sessionId}&TicketNo=${this.scanCode}`);
					this.getListTake();
				} catch (err) {
					this.$refs.common.dialogToggle('error', err);
				}
			},
			async handleAudit() {
				if (this.selectedRow === -1) {
					this.$refs.common.messageToggle('warn', '请选择入库单');
					return;
				}
				this.showLoading();
				try {
					await getRequest(api.approveStockIn,
						`?key=${this.sessionId}&TicketNo=${this.stockInList[this.selectedRow].TicketNo}`
					);
					this.$refs.common.messageToggle('success', '审核成功');
					await this.getListItemStockIn();
				} catch (err) {
					this.$refs.common.dialogToggle('error', err);
				}
				this.hideLoading();
			},
			jumpToStockInScan() {
				if (this.selectedRow === -1) {
					this.$refs.common.messageToggle('warn', '请选择入库单');
					return;
				}
				if (this.stockInList[this.selectedRow].StockInType !== Enums.ItemStockInType_Restock) {
					uni.navigateTo({
						url: `/pages/item/stock_in/scan?ticketNo=${this.stockInList[this.selectedRow].TicketNo}`
					});
				} else {
					uni.navigateTo({
						url: '/pages/item/stock_in/scan'
					});
				}
			},
			isSelected(index) {
				return this.selectedRow === index;
			},
			selectRow(index) {
				this.selectedRow = index;
			},
			parseItemStockInType(type) {
				switch (type) {
					case Enums.ItemStockInType_Restock:
						return Enums.ItemStockInType_Val_Restock;
					case Enums.ItemStockInType_ReturnMaterials:
						return Enums.ItemStockInType_Val_ReturnMaterials;
					case Enums.ItemStockInType_OutsourceReturnMaterials:
						return Enums.ItemStockInType_Val_OutsourceReturnMaterials;
					case Enums.ItemStockInType_Other:
						return Enums.ItemStockInType_Val_Other;
					default:
						return '';
				}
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
		}
	};
</script>

<style>
	.table-container {
		/* 设置最大高度为视口高度的90% */
		max-height: 88vh;
		/* 如果内容超出，允许滚动 */
		overflow: auto;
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
</style>