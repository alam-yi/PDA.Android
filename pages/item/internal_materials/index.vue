<template>
	<view class="table-container">
		<uni-table border :loading='loading' emptyText="暂无更多数据">
			<uni-tr>
				<uni-th width="200" align="center">单号</uni-th>
				<uni-th width="70" align="center">总数</uni-th>
				<uni-th width="70" align="center">已打印</uni-th>
				<uni-th width="120" align="center">交货日期</uni-th>
				<uni-th width="150" align="center">供应商</uni-th>
			</uni-tr>
			<uni-tr v-for="(item, index) in deliveryList" :key="index" :class="{ 'highlight': isSelected(index) }"
				@click="selectRow(index)">
				<uni-td align="center"> {{ item.Id }} </uni-td>
				<uni-td align="center"> {{ item.TotalQty }} </uni-td>
				<uni-td align="center"> {{ item.TakeQty }} </uni-td>
				<uni-td align="center"> {{ formatJsonDate(item.SupplyDate) }} </uni-td>
				<uni-td align="center"> {{ item.SupplierName }} </uni-td>
			</uni-tr>
		</uni-table>
	</view>
	<view class="tool">
		<uni-row>
			<uni-col :span="8">
				<button type="default" @click="handleRefresh" class="bottom-button">刷新</button>
			</uni-col>
			<uni-col :span="8">
				<button type="primary" @click="handleAudit" class="bottom-button">发货</button>
			</uni-col>
			<uni-col :span="8">
				<button type="warn" @click="jumpToAdd" class="bottom-button">新增</button>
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
	import Footer from '../../footer.vue';

	export default {
		data() {
			return {
				sessionId: this.$store.getters.getSessionId,
				loading: false,
				deliveryList: [],
				selectedRow: -1,
				infoDialogContent: '',
				scanCode: '',
				dialogFlag: '',
			}
		},
		components: {
			Footer,
			common
		},
		onLoad() {
			this.getList();
		},
		methods: {
			isSelected(index) {
				return this.selectedRow === index;
			},
			selectRow(index) {
				this.selectedRow = index;
			},
			async getList() {
				this.loading = true;
				try {
					var data = await getRequest(api.getStockingSupplyTickets, `?key=${this.sessionId}`);
					if (data === null || data === '') {
						this.$refs.common.messageToggle('error', '加载失败，无法获取收货数据');
						return;
					}
					this.deliveryList = data;
				} catch (err) {
					this.$refs.common.dialogToggle('error', err);
				}
				this.loading = false;
			},
			handleRefresh() {
				this.getList();
			},
			async handleAudit() {
				if (this.selectedRow === -1) {
					this.$refs.common.messageToggle('warn', '请选择交货单');
					return;
				}
				
				this.showLoading();
				try {
					await getRequest(api.submitSupplyTicket,
						`?key=${this.sessionId}&TicketNo=${this.deliveryList[this.selectedRow].TicketNo}`
					);
					this.$refs.common.messageToggle('success', '审核成功');
					this.getList();
				} catch (err) {
					this.$refs.common.dialogToggle('error', err);
				}
				this.hideLoading();
			},
			jumpToAdd() {
				uni.navigateTo({
					url: `/pages/item/internal_materials/scan?ticketNo=${this.deliveryList[this.selectedRow].Id}`
				});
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