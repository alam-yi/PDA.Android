<template>
	<view class="main">
		<uni-segmented-control :current="current" :values="items" style-type="button" @clickItem="onClickItem" />
		<!-- 汇总 -->
		<view v-if="current === 0" class="tabPage">
			<uni-table border stripe :loading='loading' emptyText="暂无更多数据">
				<uni-tr>
					<uni-th width="150" align="center">物料号</uni-th>
					<uni-th width="70" align="center">总数</uni-th>
					<uni-th width="70" align="center">未检</uni-th>
					<uni-th width="70" align="center">验收</uni-th>
					<uni-th width="70" align="center">验退</uni-th>
					<uni-th width="250" align="center">物料名称</uni-th>
					<uni-th width="70" align="center">单位</uni-th>
				</uni-tr>
				<uni-tr v-for="(item, index) in summaryList" :key="index" :class="{ 'highlight': isSelected(index) }"
					@click="selectRow(index)">
					<uni-td align="center"> {{ item.GoodsNo }} </uni-td>
					<uni-td align="center"> {{ item.TotalQty }} </uni-td>
					<uni-td align="center"> {{ item.NoIqcQty }} </uni-td>
					<uni-td align="center"> {{ item.TakeQty }} </uni-td>
					<uni-td align="center"> {{ item.BackQty }} </uni-td>
					<uni-td align="center"> {{ item.GoodsName }} </uni-td>
					<uni-td align="center"> {{ item.Unit }} </uni-td>
				</uni-tr>
			</uni-table>
			<view class="supplier-info">
				<uni-row class="supplier-info-row-ticket">
					<uni-col>
						<label>单号：</label><label>{{ ticketNo }}</label>
					</uni-col>
				</uni-row>
				<uni-row class="supplier-info-row-supplier">
					<uni-col>
						<label>供应商：</label><label>{{ supplierName }}</label>
					</uni-col>
				</uni-row>
			</view>
		</view>
		<!-- 未检 -->
		<view v-if="current === 1" class="tabPage">
			<uni-table border stripe :loading='loading' emptyText="暂无更多数据">
				<uni-tr>
					<uni-th width="150" align="center">序列号</uni-th>
					<uni-th width="150" align="center">物料号</uni-th>
					<uni-th width="70" align="center">数量</uni-th>
					<uni-th width="70" align="center">单位</uni-th>
					<uni-th width="250" align="center">物料名称</uni-th>
				</uni-tr>
				<uni-tr v-for="(item, index) in noIqcList" :key="index" :class="{ 'highlight': isSelected(index) }"
					@click="selectRow(index)">
					<uni-td align="center"> {{ item.ItemNo }} </uni-td>
					<uni-td align="center"> {{ item.GoodsNo }} </uni-td>
					<uni-td align="center"> {{ item.Qty }} </uni-td>
					<uni-td align="center"> {{ item.Unit }} </uni-td>
					<uni-td align="center"> {{ item.GoodsName }} </uni-td>
				</uni-tr>
			</uni-table>
		</view>
		<!-- 验收 -->
		<view v-if="current === 2" class="tabPage">
			<uni-table border stripe :loading='loading' emptyText="暂无更多数据">
				<uni-tr>
					<uni-th width="150" align="center">序列号</uni-th>
					<uni-th width="150" align="center">物料号</uni-th>
					<uni-th width="70" align="center">数量</uni-th>
					<uni-th width="70" align="center">单位</uni-th>
					<uni-th width="80" align="center">检验状态</uni-th>
					<uni-th width="250" align="center">物料名称</uni-th>
				</uni-tr>
				<uni-tr v-for="(item, index) in takeList" :key="index" :class="{ 'highlight': isSelected(index) }"
					@click="selectRow(index)">
					<uni-td align="center"> {{ item.ItemNo }} </uni-td>
					<uni-td align="center"> {{ item.GoodsNo }} </uni-td>
					<uni-td align="center"> {{ item.Qty }} </uni-td>
					<uni-td align="center"> {{ item.Unit }} </uni-td>
					<uni-td align="center"> {{ parseIqcStatus(item.QcStatus) }} </uni-td>
					<uni-td align="center"> {{ item.GoodsName }} </uni-td>
				</uni-tr>
			</uni-table>
		</view>
		<!-- 验退 -->
		<view v-if="current === 3" class="tabPage">
			<uni-table border stripe :loading='loading' emptyText="暂无更多数据">
				<uni-tr>
					<uni-th width="150" align="center">序列号</uni-th>
					<uni-th width="150" align="center">物料号</uni-th>
					<uni-th width="70" align="center">数量</uni-th>
					<uni-th width="70" align="center">单位</uni-th>
					<uni-th width="250" align="center">物料名称</uni-th>
				</uni-tr>
				<uni-tr v-for="(item, index) in backList" :key="index" :class="{ 'highlight': isSelected(index) }"
					@click="selectRow(index)">
					<uni-td align="center"> {{ item.ItemNo }} </uni-td>
					<uni-td align="center"> {{ item.GoodsNo }} </uni-td>
					<uni-td align="center"> {{ item.Qty }} </uni-td>
					<uni-td align="center"> {{ item.Unit }} </uni-td>
					<uni-td align="center"> {{ item.GoodsName }} </uni-td>
				</uni-tr>
			</uni-table>
		</view>
	</view>
	<view class="tool">
		<uni-row>
			<uni-col :span="12">
				<button type="default" @click="handleRefresh" class="bottom-button">刷新</button>
			</uni-col>
			<uni-col :span="12">
				<button type="primary" @click="handleAudit" class="bottom-button">审核</button>
			</uni-col>
		</uni-row>
	</view>
	<Footer />
	<view>
		<common ref="common" />
	</view>
</template>

<script>
	import api from '@/api';
	import { getRequest, postRequest } from '@/common/request.js';
	import {
		Enums
	} from '@/common/enums.js';
	import common from '@/components/common.vue';
	import Footer from '../../footer.vue';

	export default {
		data() {
			return {
				ticketNo: '',
				supplierName: '',
				items: ['汇总', '未检', '验收', '验退'],
				sessionId: this.$store.getters.getSessionId,
				current: 0,
				loading: false,
				selectedRow: -1,
				qtyUnCheck: 0,
				cntUnCheck: 0,
				qtyTake: 0,
				cntTake: 0,
				qtyBack: 0,
				cntBack: 0,
				summaryList: [],
				noIqcList: [],
				takeList: [],
				backList: [],
			}
		},
		components: {
			Footer,
			common
		},
		onLoad(option) {
			this.ticketNo = option.ticketNo;
			this.supplierName = option.supplierName;
			this.getListIqcDetail();
		},
		methods: {
			onClickItem(e) {
				if (this.current !== e.currentIndex) {
					this.current = e.currentIndex
				}
			},
			async getListIqcDetail() {
				this.loading = true;
				this.clearData();
				try {
					var data = await getRequest(api.listIqcDetail,
						`?key=${this.sessionId}&TicketNo=${this.ticketNo}`);
					if (data === null || data === '') {
						this.$refs.common.messageToggle('error', '加载失败，无法获取IQC检验明细数据');
						return;
					}

					let listViewItems = {};
					for (var i = 0; i < data.length; i++) {
						if (!(data[i].GoodsNo in listViewItems)) {
							listViewItems[data[i].GoodsNo] = {
								GoodsNo: data[i].GoodsNo,
								TotalQty: 0,
								NoIqcQty: 0,
								TakeQty: 0,
								BackQty: 0,
								GoodsName: data[i].GoodsName,
								Unit: data[i].Unit
							};
						}
						listViewItems[data[i].GoodsNo].TotalQty += data[i].Qty;
						if (data[i].QcStatus === Enums.IqcStatus_NoCheck) {
							listViewItems[data[i].GoodsNo].NoIqcQty += data[i].Qty;
							this.qtyUnCheck += data[i].Qty;
							this.cntUnCheck++;
							this.noIqcList.push(data[i]);
						} else if (data[i].QcStatus === Enums.IqcStatus_NotPass) {
							listViewItems[data[i].GoodsNo].BackQty += data[i].Qty;
							this.qtyBack += data[i].Qty;
							this.cntBack++;
							this.backList.push(data[i]);
						} else {
							listViewItems[data[i].GoodsNo].TakeQty += data[i].Qty;
							this.qtyTake += data[i].Qty;
							this.cntTake++;
							this.takeList.push(data[i]);
						}
					}
					for (let key in listViewItems) {
						this.summaryList.push(listViewItems[key]);
					}
					this.items = ['汇总', `未检${this.qtyUnCheck}/${this.cntUnCheck}`, `验收${this.qtyTake}/${this.cntTake}`,
						`验退${this.qtyBack}/${this.cntBack}`
					];
				} catch (err) {
					this.$refs.common.dialogToggle('error', err);
				}
				this.loading = false;
			},
			handleRefresh() {
				this.getListIqcDetail();
			},
			async handleAudit() {
				this.showLoading();
				try {
					await getRequest(api.approveIqcTicket,
						`?key=${this.sessionId}&TicketNo=${this.ticketNo}`);
					this.$refs.common.messageToggle('success', '审核成功！');
				} catch (err) {
					this.$refs.common.dialogToggle('error', err);
				}
				this.hideLoading();
			},
			clearData() {
				this.items = ['汇总', '未检', '验收', '验退'];
				this.qtyUnCheck = 0;
				this.cntUnCheck = 0;
				this.qtyTake = 0;
				this.cntTake = 0;
				this.qtyBack = 0;
				this.cntBack = 0;
				this.summaryList = [];
				this.noIqcList = [];
				this.takeList = [];
				this.backList = [];
			},
			isSelected(index) {
				return this.selectedRow === index;
			},
			selectRow(index) {
				this.selectedRow = index;
			},
			parseIqcStatus(status) {
				switch (status) {
					case Enums.IqcStatus_NoCheck:
						return Enums.IqcStatus_Val_NoCheck;
					case Enums.IqcStatus_Pass:
						return Enums.IqcStatus_Val_Pass;
					case Enums.IqcStatus_NotPass:
						return Enums.IqcStatus_Val_NotPass;
					case Enums.IqcStatus_SpecialPurchase:
						return Enums.IqcStatus_Val_SpecialPurchase;
					case Enums.IqcStatus_SelectUse:
						return Enums.IqcStatus_Val_SelectUse;
					case Enums.IqcStatus_Processing:
						return Enums.IqcStatus_Val_Processing;
					default:
						return '';
				}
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
		}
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

	.supplier-info-row-ticket {
		padding: 10px 10px;
		font-weight: bold;
	}
	
	.supplier-info-row-supplier {
		padding: 0 10px;
		height: 30px;
		font-weight: bold;
	}

	.supplier-info {
		width: 100%;
		position: fixed;
		bottom: 55px;
		left: 0;
		right: 0;
		height: 16vh;
		background-color: #E6E6E6;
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