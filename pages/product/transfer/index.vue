<template>
	<view class="main">
		<uni-segmented-control :current="current" :values="items" style-type="button" @clickItem="onClickItem" />
		<!-- 调出中 -->
		<view v-if="current === 0" class="tabPage">
			<uni-table border :loading='loading' emptyText="暂无更多数据">
				<uni-tr>
					<uni-th width="150" align="center">调拨单号</uni-th>
					<uni-th width="100" align="center">类型</uni-th>
					<uni-th width="80" align="center">计划</uni-th>
					<uni-th width="80" align="center">已扫</uni-th>
				</uni-tr>
				<uni-tr v-for="(item, index) in transferOutList" :key="index"
					:class="{ 'highlight': isSelected(index) }" @click="selectRow(index)">
					<uni-td align="center"> {{ item.TicketNo }} </uni-td>
					<uni-td align="center"> {{ parseTransferType(item.TransferType) }} </uni-td>
					<uni-td align="center"> {{ item.QtyTotal }} </uni-td>
					<uni-td align="center"> {{ item.QtyOut }} </uni-td>
				</uni-tr>
			</uni-table>
		</view>
		<!-- 调入中 -->
		<view v-if="current === 1" class="tabPage">
			<uni-table border :loading='loading' emptyText="暂无更多数据">
				<uni-tr>
					<uni-th width="150" align="center">调拨单号</uni-th>
					<uni-th width="100" align="center">类型</uni-th>
					<uni-th width="80" align="center">计划</uni-th>
					<uni-th width="80" align="center">已扫</uni-th>
				</uni-tr>
				<uni-tr v-for="(item, index) in transferInList" :key="index" :class="{ 'highlight': isSelected(index) }"
					@click="selectRow(index)">
					<uni-td align="center"> {{ item.TicketNo }} </uni-td>
					<uni-td align="center"> {{ item.TransferType }} </uni-td>
					<uni-td align="center"> {{ item.QtyTotal }} </uni-td>
					<uni-td align="center"> {{ item.QtyOut }} </uni-td>
				</uni-tr>
			</uni-table>
		</view>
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
				<button type="warn" @click="handleScan" class="bottom-button">扫描</button>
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
				items: ['调出中', '调入中'],
				current: 0,
				loading: false,
				selectedRow: -1,
				infoDialogContent: '',
				flag: '',
				scanCode: '',
				transferOutList: [],
				transferInList: [],
				transferList: [],
				ticketNo: '',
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
			onClickItem(e) {
				if (this.current !== e.currentIndex) {
					this.current = e.currentIndex;
					this.selectedRow = -1;
				}
			},
			isSelected(index) {
				return this.selectedRow === index;
			},
			selectRow(index) {
				this.selectedRow = index;
			},
			handleRefresh() {
				this.getList();
			},
			handleAudit() {
				if (this.selectedRow === -1) {
					this.$refs.common.messageToggle('warn', '没有选择单据');
					return;
				}
				if (this.current === 0) {
					this.ticketNo = this.transferOutList[this.selectedRow].TicketNo;
					this.flag = 'transferOut';

				} else {
					this.ticketNo = this.transferInList[this.selectedRow].TicketNo;
					this.flag = 'transferIn';
				}
				this.infoDialogContent = `确定要审核调拨单[${this.ticketNo}]吗?`;
				this.$refs.infoDialog.open();
				return;
			},
			handleScan() {
				if (this.selectedRow === -1) {
					this.$refs.common.messageToggle('warn', '没有选择单据');
					return;
				}
				if (this.current === 0) {
					this.ticketNo = this.transferOutList[this.selectedRow].TicketNo;
					const transferInfo = this.transferList.find(s => s.TicketNo == this.ticketNo);
					this.flag = 'transferOut';
					uni.navigateTo({
						url: `/pages/product/transfer/transfer_out_scan?data=${encodeURIComponent(JSON.stringify(transferInfo))}`
					});
				} else {
					this.ticketNo = this.transferInList[this.selectedRow].TicketNo;
					const transferInfo = this.transferList.find(s => s.TicketNo == this.ticketNo);
					this.flag = 'transferIn';
					uni.navigateTo({
						url: `/pages/product/transfer/transfer_in_scan?data=${encodeURIComponent(JSON.stringify(transferInfo))}`
					});
				}

			},
			async dialogConfirm() {
				try {
					if (this.flag === 'transferOut') {
						await getRequest(api.confirmProductTransfer,
							`?key=${this.$store.getters.getSessionId}&TicketNo=${this.ticketNo}`);
					} else if (this.flag === 'transferIn') {
						await getRequest(api.approveProductTransfer,
							`?key=${this.$store.getters.getSessionId}&TicketNo=${this.ticketNo}`);
					}
					this.getList();
				} catch (err) {
					this.$refs.common.dialogToggle('error', err);
				}

			},
			async getList() {
				this.loading = true;
				try {
					this.transferList = await getRequest(api.listProductTransfer,
						`?key=${this.$store.getters.getSessionId}&IsCross=false`);
					if (this.transferList === null || this.transferList === '' || this.transferList.length === 0) {
						this.loading = false;
						return;
					}
					this.transferOutList = [];
					this.transferInList = [];
					let inCnt = 0;
					let outCnt = 0;
					for (var i = 0; i < this.transferList.length; i++) {
						if (this.transferList[i].Status === Enums.TransferStatus_Out) {
							this.transferOutList.push(this.transferList[i]);
							outCnt++;
						} else if (this.transferList[i].Status === Enums.TransferStatus_In) {
							this.transferInList.push(this.transferList[i]);
							inCnt++;
						}
					}
					this.items = [`调出中（${outCnt}）`, `调入中（${inCnt}）`];
				} catch (err) {
					this.$refs.common.dialogToggle('error', err);
				}
				this.loading = false;
			},
			parseTransferType(type) {
				switch (type) {
					case Enums.TransferType_InternalTransfer:
						return Enums.TransferType_Val_InternalTransfer;
					case Enums.TransferType_Out:
						return TransferType_Val_Out;
					case Enums.TransferType_In:
						return TransferType_Val_In;
					case Enums.TransferType_CrossTransfer:
						return Enums.TransferType_Val_CrossTransfer;
					default:
						return '';
				}
			},
		}
	};
</script>

<style>
	.main {
		padding: 15px 0;
		max-height: 88vh;
		overflow: auto;
	}

	.tabPage {
		padding: 15px;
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