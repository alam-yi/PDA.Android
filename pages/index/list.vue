<template>
	<view class="stock-in-list-container">
		<view class="flex-row">
			<uni-row>
				<uni-col :span="12">
					<label>件数：{{ count }}</label>
				</uni-col>
				<uni-col :span="12">
					<label>总数：{{ qty }}</label>
				</uni-col>
			</uni-row>
		</view>
		<uni-table border emptyText="暂无更多数据">
			<uni-tr>
				<uni-th width="160" align="center">条码</uni-th>
				<uni-th width="150" align="center">物料号</uni-th>
				<uni-th width="100" align="center">生产日期</uni-th>
				<uni-th width="70" align="center">数量</uni-th>
				<uni-th width="150" align="center">供应商</uni-th>
				<uni-th width="250" align="center">物料名称</uni-th>
			</uni-tr>
			<uni-tr v-for="(item, index) in stockInList" :key="index">
				<uni-td align="center"> {{ item.ItemNo }} </uni-td>
				<uni-td align="center"> {{ item.GoodsNo }} </uni-td>
				<uni-td align="center"> {{ item.ProductDate }} </uni-td>
				<uni-td align="center"> {{ item.Qty }} </uni-td>
				<uni-td align="center"> {{ item.SupplierName }} </uni-td>
				<uni-td align="center"> {{ item.GoodsName }} </uni-td>
			</uni-tr>
		</uni-table>
	</view>
	<Footer />
	<view>
		<!-- 提示窗 -->
		<uni-popup ref="infoDialog" type="dialog">
			<uni-popup-dialog type="info" cancelText="关闭" confirmText="同意" title="通知" :content="infoDialogContent"
				@confirm="dialogConfirm"></uni-popup-dialog>
		</uni-popup>
	</view>
</template>

<script>
	import api from '@/api';
	import {
		getRequest,
		postRequest
	} from '@/common/request.js';
	import common from '@/components/common.vue';
	import Footer from '../footer.vue';

	export default {
		data() {
			return {
				loading: false,
				selectedRow: -1,
				infoDialogContent: '',
				currentItemNos: [],
				count: 0,
				qty: 0,
				stockInList: [],
			}
		},
		components: {
			Footer,
			common
		},
		onLoad(option) {
			if (option.currentItemNos !== null || option.currentItemNos !== undefined || option.currentItemNos !== '') {
				this.currentItemNos = option.currentItemNos.split(',');
			}
			this.getGetItemListFromBars();
		},
		methods: {
			async getGetItemListFromBars() {
				try {
					const param = {
						Key: this.$store.getters.getSessionId,
						ItemNos: this.currentItemNos
					};
					const rtns = await postRequest(api.getItemListFromBars, param);
					if (rtns === null || rtns === '') {
						this.$refs.common.messageToggle('error', '加载失败，无法获取入库列表');
						return;
					}
					const result = rtns.GetItemListFromBarsResult;
					this.count = result.length;
					for (var i = 0; i < result.length; i++) {
						const data = result[i].split(',');
						this.qty += Number(data[3]);

						const obj = {
							ItemNo: data[0],
							GoodsNo: data[1],
							ProductDate: data[2],
							Qty: data[3],
							SupplierName: data[4],
							GoodsName: data[5]
						};
						this.stockInList.push(obj);
					}
				} catch (err) {
					this.$refs.common.dialogToggle('error', err);
				}
			},
		},
	};
</script>

<style>
	.stock-in-list-container {
		padding: 15px 25px;
	}

	.flex-row {
		/* display: flex;
		align-items: center; */
		padding-bottom: 20px;
	}
</style>