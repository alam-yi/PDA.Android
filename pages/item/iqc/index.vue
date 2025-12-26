<template>
	<view class="table-container">
		<uni-table border :loading='loading' emptyText="暂无更多数据">
			<uni-tr class="table-header">
				<uni-th width="130" align="center">IQC单号</uni-th>
				<uni-th width="70" align="center">总数</uni-th>
				<uni-th width="70" align="center">验收</uni-th>
				<uni-th width="70" align="center">验退</uni-th>
				<uni-th width="170" align="center">供应商</uni-th>
			</uni-tr>
			<uni-tr v-for="(item, index) in iqcList" :key="index" :class="{ 'highlight': isSelected(index) }"
				@click="selectRow(index)">
				<uni-td align="center"> {{ item.TicketNo }} </uni-td>
				<uni-td align="center"> {{ item.TotalQty }} </uni-td>
				<uni-td align="center"> {{ item.TakeQty }} </uni-td>
				<uni-td align="center"> {{ item.BackQty }} </uni-td>
				<uni-td align="center"> {{ `[${item.SupplierNo}]${item.SupplierName}` }} </uni-td>
			</uni-tr>
		</uni-table>
	</view>
	<view class="tool">
		<uni-row>
			<uni-col :span="8">
				<button type="default" @click="handleRefresh" class="bottom-button">刷新</button>
			</uni-col>
			<uni-col :span="8">
				<button type="primary" @click="jumpToDetail" class="bottom-button">明细</button>
			</uni-col>
			<uni-col :span="8">
				<button type="warn" @click="jumpToInspect" class="bottom-button">检验</button>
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
	</view>
</template>

<script>
	import api from '@/api';
	import { getRequest, postRequest } from '@/common/request.js';
	import common from '@/components/common.vue';
	import Footer from '../../footer.vue';

	export default {
		data() {
			return {
				sessionId: this.$store.getters.getSessionId,
				loading: false,
				iqcList: [],
				selectedRow: -1,
				infoDialogContent: '',
			}
		},
		components: {
			Footer,
			common
		},
		onLoad() {
			this.getListIqcTicket();
		},
		methods: {
			async getListIqcTicket() {
				this.loading = true;
				try {
					var data = await getRequest(api.listIqcTicket, `?key=${this.sessionId}`);
					if (data === null || data === '') {
						this.$refs.common.messageToggle('error', '加载失败，无法获取IQC检验数据');
						return;
					}
					this.iqcList = data;
				} catch (err) {
					this.$refs.common.dialogToggle('error', err);
				}
				this.loading = false;
			},
			handleRefresh() {
				this.getListIqcTicket();
			},
			jumpToDetail() {
				if (this.selectedRow === -1) {
					this.$refs.common.messageToggle('warn', '请选择IQC检验单');
					return;
				}
				uni.navigateTo({
					url: `/pages/item/iqc/detail?ticketNo=${this.iqcList[this.selectedRow].TicketNo}&supplierName=[${this.iqcList[this.selectedRow].SupplierNo}]${this.iqcList[this.selectedRow].SupplierName}`
				});
			},
			jumpToInspect() {
				uni.navigateTo({
					url: '/pages/item/iqc/inspect'
				});
			},
			isSelected(index) {
				return this.selectedRow === index;
			},
			selectRow(index) {
				this.selectedRow = index;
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