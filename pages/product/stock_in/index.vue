<template>
	<view class="table-container">
		<uni-table border :loading='loading' emptyText="暂无更多数据">
			<uni-tr>
				<uni-th width="130" align="center">入库单号</uni-th>
				<uni-th width="80" align="center">类型</uni-th>
				<uni-th width="70" align="center">总数量</uni-th>
				<uni-th width="70" align="center">已扫</uni-th>
				<uni-th width="300" align="center">规格型号</uni-th>
			</uni-tr>
			<uni-tr v-for="(item, index) in stockInList" :key="index" :class="{ 'highlight': isSelected(index) }"
				@click="selectRow(index)">
				<uni-td align="center"> {{ item.TicketNo }} </uni-td>
				<uni-td align="center"> {{ parseProductStockInType(item.StockInType) }} </uni-td>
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
			this.getListProductStockIn();
		},
		onShow: function() {
			uni.$on('refresh-stock-in-list', this.getListProductStockIn());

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
			async getListProductStockIn() {
				this.loading = true;
				try {
					var data = await getRequest(api.listProductStockIn, `?key=${this.$store.getters.getSessionId}`);
					if (data === null || data === '') {
						this.$refs.common.messageToggle('warn', '暂无入库数据');
						return;
					}
					this.stockInList = data;
				} catch (err) {
					this.$refs.common.dialogToggle('error', err);
				}
				this.loading = false;
			},
			handleRefresh() {
				this.getListProductStockIn();
			},
			async dialogConfirm(ticketNo) {
				try {
					await getRequest(api.scanTakeTicket,
						`?key=${this.$store.getters.getSessionId}&TicketNo=${this.scanCode}`);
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
				try {
					await getRequest(api.approveProductStockIn,
						`?key=${this.$store.getters.getSessionId}&TicketNo=${this.stockInList[this.selectedRow].TicketNo}`
					);
					this.$refs.common.messageToggle('success', '审核成功');
					this.getListProductStockIn();
				} catch (err) {
					this.$refs.common.dialogToggle('error', err);
				}
			},
			jumpToStockInScan() {
				if (this.selectedRow === -1) {
					this.$refs.common.messageToggle('warn', '请选择入库单');
					return;
				}
				uni.navigateTo({
					url: `/pages/product/stock_in/scan?ticketNo=${this.stockInList[this.selectedRow].TicketNo}`
				});
			},
			isSelected(index) {
				return this.selectedRow === index;
			},
			selectRow(index) {
				this.selectedRow = index;
			},
			parseProductStockInType(type) {
				switch (type) {
					case Enums.ProductStockInType_Production:
						return Enums.ProductStockInType_Val_Production;
					case Enums.ProductStockInType_Cancellation:
						return Enums.ProductStockInType_Val_Cancellation;
					case Enums.ProductStockInType_Other:
						return Enums.ProductStockInType_Val_Other;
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