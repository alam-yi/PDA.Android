<template>
	<view class="table-container">
		<uni-table border :loading='loading' emptyText="暂无更多数据">
			<uni-tr>
				<uni-th width="130" align="center">出库单号</uni-th>
				<uni-th width="70" align="center">类型</uni-th>
				<uni-th width="70" align="center">已扫</uni-th>
				<uni-th width="300" align="center">规格型号</uni-th>
			</uni-tr>
			<uni-tr v-for="(item, index) in stockOutList" :key="index" :class="{ 'highlight': isSelected(index) }"
				:style="{ backgroundColor: item.backgroundColor }" @click="selectRow(index)">
				<uni-td align="center" :style="{ color: item.color }"> {{ item.TicketNo }} </uni-td>
				<uni-td align="center" :style="{ color: item.color }"> {{ parseProductStockOutType(item.StockOutType) }}
				</uni-td>
				<uni-td align="center" :style="{ color: item.color }"> {{ item.ScanQty }} </uni-td>
				<uni-td align="center" :style="{ color: item.color }"> {{ item.TicketName }} </uni-td>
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
				<button type="warn" @click="jumpToStockOutScan" class="bottom-button">出库</button>
			</uni-col>
		</uni-row>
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
	import {
		Enums
	} from '@/common/enums.js';
	import Footer from '../../footer.vue';

	export default {
		data() {
			return {
				loading: false,
				stockOutList: [],
				selectedRow: -1,
			}
		},
		components: {
			Footer,
			common
		},
		// onLoad() {
		// 	this.getListProductStockOut();
		// },
		onShow: function() {
			// 这种写法，进入页面时就会执行getListProductStockOut，所以无需再写onLoad
			uni.$on('refresh-stock-out-list', this.getListProductStockOut());
		},
		methods: {
			async getListProductStockOut() {
				this.loading = true;
				this.stockOutList = [];
				try {
					var data = await getRequest(api.listProductStockOut, `?key=${this.$store.getters.getSessionId}`);
					if (data === null || data === '') {
						this.$refs.common.messageToggle('warn', '暂无出库数据');
						return;
					}
					for (var i = 0; i < data.length; i++) {
						if (data[i].StockOutType === Enums.ProductStockOutType_Sales && data[i].IsUrgent === '1') {
							const obj = {
								...data[i],
								backgroundColor: 'red',
								color: 'white'
							};
							this.stockOutList.push(obj);
						} else {
							this.stockOutList.push(data[i]);
						}
					}
				} catch (err) {
					this.$refs.common.dialogToggle('error', err);
				}
				this.loading = false;
			},
			handleRefresh() {
				this.getListProductStockOut();
			},
			async handleAudit() {
				if (this.selectedRow === -1) {
					this.$refs.common.messageToggle('warn', '请选择出库单');
					return;
				}
				try {
					await getRequest(api.approveProductStockOut,
						`?key=${this.$store.getters.getSessionId}&TicketNo=${this.stockOutList[this.selectedRow].TicketNo}`
					);
					this.$refs.common.messageToggle('success', '审核成功');
					this.getListProductStockOut();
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
						url: `/pages/product/stock_out/scan?ticketNo=${ticketNo}`
					});
				}
			},
			isSelected(index) {
				return this.selectedRow === index;
			},
			selectRow(index) {
				this.selectedRow = index;
			},
			parseProductStockOutType(type) {
				switch (type) {
					case Enums.ProductStockOutType_Sales:
						return Enums.ProductStockOutType_Val_Sales;
					case Enums.ProductStockOutType_ProductionReturn:
						return Enums.ProductStockOutType_Val_ProductionReturn;
					case Enums.ProductStockOutType_OtherFinishedStockOut:
						return Enums.ProductStockOutType_Val_OtherFinishedStockOut;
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