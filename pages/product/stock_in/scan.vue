<template>
	<view class="main">
		<uni-segmented-control :current="current" :values="items" style-type="button" @clickItem="onClickItem" />
		<!-- 基本 -->
		<view v-if="current === 0" class="tabPage">
			<uni-row class="item-info-row">
				<uni-col>
					<label class="item-info-col-lb">条码：</label><label class="special-lb">{{ info.ItemNo }}</label>
				</uni-col>
			</uni-row>
			<uni-row class="item-info-row">
				<uni-col>
					<label class="item-info-col-lb">库位：</label><label class="special-lb">{{ info.LocationNo }}</label>
				</uni-col>
			</uni-row>
			<uni-row class="item-info-row">
				<uni-col>
					<label class="item-info-col-lb">推荐：</label><label>{{ info.bestStr }}</label>
				</uni-col>
			</uni-row>
			<uni-row class="item-info-row">
				<uni-col>
					<label class="item-info-col-lb">数量：</label><label>{{ info.Qty }}</label>
				</uni-col>
			</uni-row>
			<uni-row class="item-info-row">
				<uni-col>
					<label class="item-info-col-lb">名称：</label><label>{{ info.GoodsName }}</label>
				</uni-col>
			</uni-row>
			<uni-row class="item-info-row">
				<uni-col>
					<label class="item-info-col-lb">料号：</label><label>{{ info.GoodsNo }}</label>
				</uni-col>
			</uni-row>
			<uni-row class="item-info-row">
				<uni-col>
					<label class="item-info-col-lb">工单号：</label><label>{{ info.SupplierName }}</label>
				</uni-col>
			</uni-row>
			<uni-row class="item-info-row">
				<uni-col>
					<label class="item-info-col-lb">生产日期：</label><label>{{ info.ProductDate }}</label>
				</uni-col>
			</uni-row>
			<uni-row class="item-info-row">
				<uni-col>
					<label
						class="item-info-col-lb">入库单：</label><label>{{ ticketNo === '' ? '进货扫描,不限定单号' : ticketNo }}</label>
				</uni-col>
			</uni-row>
		</view>
		<!-- 物料 -->
		<view v-if="current === 1" class="tabPage">
			<uni-table border :loading='loading' emptyText="暂无更多数据">
				<uni-tr>
					<uni-th width="180" align="center">条码</uni-th>
					<uni-th width="110" align="center">位置</uni-th>
					<uni-th width="170" align="center">时间</uni-th>
				</uni-tr>
				<uni-tr v-for="(item, index) in details" :key="index" :class="{ 'highlight': isSelected(index) }"
					@click="selectRow(index)">
					<uni-td align="center"> {{ item.ItemNo }} </uni-td>
					<uni-td align="center"> {{ item.LocationNo }} </uni-td>
					<uni-td align="center"> {{ parseFullDateFromISOString(item.ScanTime) }} </uni-td>
				</uni-tr>
			</uni-table>
		</view>
		<!-- 推荐 -->
		<view v-if="current === 2" class="tabPage">
			<uni-table border :loading='loading' emptyText="暂无更多数据">
				<uni-tr>
					<uni-th width="150" align="center">货位号</uni-th>
					<uni-th width="80" align="center">差异</uni-th>
				</uni-tr>
				<uni-tr v-for="(item, index) in recommends" :key="index" :class="{ 'highlight': isSelected(index) }"
					@click="selectRow(index)">
					<uni-td align="center"> {{ item.LocationNo }} </uni-td>
					<uni-td align="center"> {{ item.Diff }} </uni-td>
				</uni-tr>
			</uni-table>
		</view>
		<!-- 单据 -->
		<view v-if="current === 3" class="tabPage">
			<uni-table border :loading='loading' emptyText="暂无更多数据">
				<uni-tr>
					<uni-th width="150" align="center">物料号</uni-th>
					<uni-th width="70" align="center">计划数</uni-th>
					<uni-th width="70" align="center">扫描数</uni-th>
					<uni-th width="200" align="center">规格型号</uni-th>
				</uni-tr>
				<uni-tr v-for="(item, index) in tickets" :key="index" :class="{ 'highlight': isSelected(index) }"
					@click="selectRow(index)">
					<uni-td align="center"> {{ item.GoodsNo }} </uni-td>
					<uni-td align="center"> {{ item.QtyTotal }} </uni-td>
					<uni-td align="center"> {{ item.QtyScan }} </uni-td>
					<uni-td align="center"> {{ item.GoodsName }} </uni-td>
				</uni-tr>
			</uni-table>
		</view>
	</view>
	<view class="tool">
		<uni-row>
			<uni-col :span="8">
				<button type="default" @click="handleClear" class="bottom-button">清空</button>
			</uni-col>
			<uni-col :span="8">
				<button type="primary" @click="jumpToList" class="bottom-button">列表</button>
			</uni-col>
			<uni-col :span="8">
				<button type="warn" @click="handleSubmit" class="bottom-button">提交</button>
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
				items: ['基本', '物料', '推荐', '单据'],
				current: 0,
				loading: false,
				selectedRow: -1,
				infoDialogContent: '',
				AllLocation: [],
				scanCode: '',
				ticketNo: '',
				info: {},
				details: [],
				recommends: [],
				tickets: [],
				currentProductNos: [], // 当前扫描到的物料
				item: {},
				currentProductNosInDB: [], // 当前数据库扫描到的物料
				flag: '',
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
			this.ticketNo = option.ticketNo;
			this.handleClear();
			this.getListScanItemsWithSummary();
			this.LoadTicketDetails();
			this.AllLocation = uni.getStorageSync('AllLocation');
		},
		onShow: function() {
			uni.$off('scan'); // 每次进来先 移除全局自定义事件监听器
			uni.$on('scan', (res) => {
				console.log('扫码结果：', res.code);
				this.scanCode = res.code;

				if (this.AllLocation.indexOf(res.code) >= 0) {
					//扫描到了货位
					this.info.LocationNo = res.code;
				} else {
					//扫描到了物料
					this.handleScanItem();
				}
			})
		},
		methods: {
			onClickItem(e) {
				if (this.current !== e.currentIndex) {
					this.current = e.currentIndex;
				}
			},
			isSelected(index) {
				return this.selectedRow === index;
			},
			selectRow(index) {
				this.selectedRow = index;
			},
			handleClear() {
				this.info = {};
				this.currentProductNos = [];
				this.recommends = [];
			},
			jumpToList() {
				uni.navigateTo({
					url: `/pages/index/list?currentProductNos=${this.currentProductNos.join(',')}`
				});
			},
			async LoadTicketDetails() {
				this.loading = true;
				try {
					var data = await getRequest(api.listProductStockInDetails,
						`?key=${this.$store.getters.getSessionId}&TicketNo=${this.ticketNo}`
					);
					if (data === null || data === '' || data.length <= 0) {
						this.$refs.common.messageToggle('warn', '暂无单据信息');
						return;
					}
					this.tickets = data;
				} catch (err) {
					this.$refs.common.dialogToggle('error', err);
				}
				this.loading = false;
			},
			async handleSubmit() {
				if (this.currentProductNos === null || this.currentProductNos.length === 0) {
					this.$refs.common.messageToggle('warn', '没有扫描物料');
					return;
				}
				if (Object.keys(this.info).length <= 0 || this.info.LocationNo === '') {
					this.$refs.common.messageToggle('warn', '没有扫描库位');
					return;
				}
				try {
					const params = {
						Key: this.$store.getters.getSessionId,
						TickedNo: this.ticketNo,
						ProductNos: this.currentProductNos,
						LocationNo: this.info.LocationNo,
					};
					await postRequest(api.submitProductStockIn, params);

					for (var i = 0; i < this.currentProductNos.length; i++) {
						const obj = {
							ProductNo: this.currentProductNos[i],
							Location: this.info.LocationNo,
							ScanTime: this.getDateTimeNow()
						};
						this.details.push(obj);
					}
					this.handleClear();
				} catch (err) {
					this.$refs.common.dialogToggle('error', err);
				}
			},
			async getListScanItemsWithSummary() {
				this.loading = true;
				try {
					var data = await getRequest(api.listScanItemsWithSummary,
						`?key=${this.$store.getters.getSessionId}&TicketNo=${this.ticketNo}&ScanType=${Enums.ScanType_StockIn}`
					);
					if (data === null || data === '') {
						this.$refs.common.messageToggle('warn', '暂无入库明细');
						return;
					}
					this.details = data;
					for (var i = 0; i < data.length; i++) {
						this.currentProductNosInDB.push(data[i].ItemNo);
					}
				} catch (err) {
					this.$refs.common.dialogToggle('error', err);
				}
				this.loading = false;
			},
			async handleScanItem() {
				if (this.currentProductNosInDB.length >= 0 && this.currentProductNosInDB.includes(this.scanCode)) {
					this.infoDialogContent = `之前已扫描${this.scanCode},是否要从扫描列表中删除该项?`;
					this.$refs.infoDialog.open();
					this.flag = 'productNosInDB';
					return;
				}
				if (this.currentProductNos.length >= 0 && this.currentProductNos.includes(this.scanCode)) {
					this.infoDialogContent = `之前已扫描${this.scanCode},是否要从扫描列表中删除该项?`;
					this.$refs.infoDialog.open();
					this.flag = 'productNos';
					return;
				}
				this.scanItem([new String(this.scanCode)]);
			},
			async scanItem(productNos) {
				try {
					const strs = await getRequest(api.storeInProductInfo,
						`?key=${this.$store.getters.getSessionId}&ProductNo=${productNos[0]}`);
					if (strs === null || strs.length <= 0 || Object.keys(strs).length <= 0) {
						this.$refs.common.messageToggle('error', `数据获取异常[${productNos[0]}]`);
						return;
					}
					//返回了错误信号
					if (Object.keys(strs).length === 1) {
						this.$refs.common.dialogToggle('error', strs[0]);
						return;
					}
					this.info.Qty = `${strs[0]} ${strs[1]}`;
					this.info.GoodsName = strs[2];
					this.info.GoodsNo = strs[3];
					this.info.ProductDate = strs[4];
					for (var i = 0; i < productNos.length; i++) {
						if (this.currentProductNos.indexOf(productNos[i]) < 0) {
							this.currentProductNos.push(productNos[i].toString());
						}
					}
					this.info.ItemNo = `[${this.currentProductNos.length}]${productNos[0]}`;
					this.recommends = [];
					const bestStrs = await getRequest(api.bestInProductLocation,
						`?key=${this.$store.getters.getSessionId}&ProductNo=${productNos[0]}`);
					if (bestStrs.length > 0) {
						this.info.bestStr = bestStrs[0];
					}

					for (var i = 0; i < bestStrs.length; i++) {
						const bestInfo = bestStrs[i].split(',');
						const obj = {
							LocationNo: bestInfo[0],
							Diff: bestInfo[1]
						};
						this.recommends.push(obj);
					}
				} catch (e) {
					this.$refs.common.dialogToggle('error', err);
				}
			},
			async dialogConfirm() {
				try {
					if (this.flag === 'productNosInDB') {
						await getRequest(api.deleteProductStockInScan,
							`?key=${this.$store.getters.getSessionId}&TicketNo=${this.ticketNo}&ProductNo=${this.scanCode}`
						);
						this.details = [];
						this.currentProductNosInDB = [];
						const listDetails = await getRequest(api.listScanItemsWithSummary,
							`?key=${this.$store.getters.getSessionId}&TicketNo=${this.ticketNo}&ScanType=${Enums.ScanType_StockIn}`
						);
						for (var i = 0; i < listDetails.length; i++) {
							this.details.push(listDetails[i]);
							this.currentProductNosInDB.push(listDetails[i].ItemNo.toString());
						}
					} else if (this.flag === 'productNos') {
						this.currentProductNos.splice(this.scanCode, 1);
						if (this.currentProductNos.length > 0) {
							this.info.ItemNo = this.info.ItemNo.replace(`[${this.currentProductNos.length + 1}]`,
								`[${this.currentProductNos}]`)
						} else {
							this.info = {};
						}
					}
				} catch (err) {
					this.$refs.common.dialogToggle('error', err);
				}
			},
			dialogClose() {
				if ((this.item.StockInTicketNo === null || this.item.StockInTicketNo === undefined || this.item
						.StockInTicketNo === '') &&
					this.item.LockTicketType !== Enums.LockTicketType_StockIn && (this.ticketNo === null || this
						.ticketNo === '' || this.ticketNo === undefined) && this.item.Status === Enums
					.ItemStatus_TobeStocking && this.item.LogisticStatus === Enums.LogisticStatus_Acceptance) {
					this.$refs.common.dialogToggle('error',
						`请联系IQC核实物料[${this.item.ItemNo}]所属的[${this.item.IqcTicketNo}]是否已生成入库单`);
					return;
				}
				this.scanItem([new String(this.scanCode)]);
			},
			getDateTimeNow() {
				const date = new Date();
				const year = date.getFullYear();
				const month = (date.getMonth() + 1).toString().padStart(2, '0');
				const day = date.getDate().toString().padStart(2, '0');
				const hours = date.getHours().toString().padStart(2, '0');
				const minutes = date.getMinutes().toString().padStart(2, '0');
				const seconds = date.getSeconds().toString().padStart(2, '0');
				return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
			},
			parseFullDateFromISOString(dateStr) {
				// 正则表达式匹配时间戳和时区偏移
				const regexMatch = dateStr.match(/\/Date\((\d+)([+-]\d{4})\)\//);
				if (!regexMatch) {
					return '';
				}

				// 提取时间戳和时区偏移
				const timestamp = parseInt(regexMatch[1], 10);
				const timezoneOffset = parseInt(regexMatch[2], 10);

				// 将时区偏移转换为分钟
				const offsetInMinutes = timezoneOffset * 60;

				// 创建Date对象
				const date = new Date(timestamp + offsetInMinutes * 1000);

				// 格式化日期
				const year = date.getFullYear();
				const month = (date.getMonth() + 1).toString().padStart(2, '0');
				const day = date.getDate().toString().padStart(2, '0');
				const hours = date.getHours().toString().padStart(2, '0');
				const minutes = date.getMinutes().toString().padStart(2, '0');
				const seconds = date.getSeconds().toString().padStart(2, '0');

				return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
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

	.item-info-row {
		height: 40px;
		line-height: 40px;
		width: 730px;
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