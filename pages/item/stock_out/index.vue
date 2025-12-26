<template>
	<view class="table-container">
		<uni-table border :loading='loading' emptyText="暂无更多数据">
			<uni-tr>
				<uni-th width="130" align="center">出库单号</uni-th>
				<uni-th width="120" align="center">类型</uni-th>
				<uni-th width="90" align="center">已扫</uni-th>
				<uni-th width="280" align="center">计划</uni-th>
				<uni-th width="350" align="center">规格型号</uni-th>
			</uni-tr>
			<uni-tr v-for="(item, index) in stockOutList" :key="index" :class="{ 'highlight': isSelected(index) }"
				@click="selectRow(index)">
				<uni-td align="center"> {{ item.TicketNo }} </uni-td>
				<uni-td align="center"> {{ parseItemStockOutType(item.StockOutType) }} </uni-td>
				<uni-td align="center"> {{ item.ScanQty }} </uni-td>
				<uni-td align="center"> {{ truncateText(item.Plan) }} </uni-td>
				<uni-td align="center"> {{ truncateText(item.GoodsName) }} </uni-td>
			</uni-tr>
		</uni-table>
	</view>
	<view class="tool">
		<uni-row>
			<uni-col :span="12">
				<button type="default" @click="handleRefresh" class="bottom-button">刷新</button>
			</uni-col>
			<uni-col :span="12">
				<button type="warn" @click="jumpToStockOutScan" class="bottom-button">出库</button>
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
				stockOutList: [],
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
			this.getListItemStockOut();
		},
		onShow: function() {
			uni.$on('refresh-stock-out-list', this.getListItemStockOut());

			uni.$off('scan'); // 每次进来先 移除全局自定义事件监听器
			uni.$on('scan', (res) => {
				console.log('扫码结果：', res.code);
				var stockOut = this.stockOutList.find(s => s.TicketNo === res.code);
				if (stockOut !== null && Object.keys(stockOut).length > 0) {
					uni.navigateTo({
						url: `/pages/item/stock_out/scan?ticketNo=${stockOut.TicketNo}`
					});
				} else {
					this.$refs.common.dialogToggle('warn', `单据不在任务列表中:${res.code}`);
					return;
				}
			})
		},
		methods: {
			async getListItemStockOut() {
				this.loading = true;
				try {
					var data = await getRequest(api.listItemStockOut, `?key=${this.sessionId}`);
					if (data === null || data === '') {
						this.$refs.common.messageToggle('error', '加载失败，无法获取出库数据');
						return;
					}
					this.stockOutList = [];
					for (var i = 0; i < data.length; i++) {
						const index = data[i].TicketName.indexOf(' ');
						let plan = '';
						let goodsName = '';
						if (index !== -1) {
							plan = data[i].TicketName.substring(0, index);
							goodsName = data[i].TicketName.substring(index);
						}
						const obj = {
							TicketNo: data[i].TicketNo,
							StockOutType: data[i].StockOutType,
							Plan: plan,
							ScanQty: data[i].ScanQty,
							GoodsName: goodsName
						};
						this.stockOutList.push(obj);
					}
				} catch (err) {
					this.$refs.common.dialogToggle('error', err);
				}
				this.loading = false;
			},
			handleRefresh() {
				this.getListItemStockOut();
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
			jumpToStockOutScan() {
				if (this.selectedRow === -1) {
					this.$refs.common.messageToggle('warn', '请先选择出库单');
					return;
				} else {
					const ticketNo = this.stockOutList[this.selectedRow].TicketNo;
					uni.navigateTo({
						url: `/pages/item/stock_out/scan?ticketNo=${ticketNo}`
					});
				}
			},
			isSelected(index) {
				return this.selectedRow === index;
			},
			selectRow(index) {
				this.selectedRow = index;
			},
			truncateText(text) {
				if (text.length > 70) {
					return text.substring(0, 70) + '...';
				}
				return text;
			},
			parseItemStockOutType(type) {
				switch (type) {
					case Enums.StockOutType_ItemMaterialsOut:
						return Enums.StockOutType_Val_ItemMaterialsOut;
					case Enums.StockOutType_ItemOther:
						return Enums.StockOutType_Val_ItemOther;
					case Enums.StockOutType_ItemReturnOut:
						return Enums.StockOutType_Val_ItemReturnOut;
					case Enums.StockOutType_ItemSalesOut:
						return Enums.StockOutType_Val_ItemSalesOut;
					default:
						return '';
				}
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