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
					<label class="item-info-col-lb">品名：</label><label>{{ info.GoodsName }}</label>
				</uni-col>
			</uni-row>
			<uni-row class="item-info-row">
				<uni-col>
					<label class="item-info-col-lb">品号：</label><label>{{ info.GoodsNo }}</label>
				</uni-col>
			</uni-row>
			<uni-row class="item-info-row">
				<uni-col>
					<label class="item-info-col-lb">供应商：</label><label>{{ info.SupplierName }}</label>
				</uni-col>
			</uni-row>
			<uni-row class="item-info-row">
				<uni-col>
					<label class="item-info-col-lb">生产日期：</label><label>{{ info.ProductDate }}</label>
				</uni-col>
			</uni-row>
			<uni-row class="item-info-row">
				<uni-col>
					<label class="item-info-col-lb">入库单：</label>
					<label style="font-weight:bold;">{{ ticketNo === '' ? '进货扫描,不限定单号' : ticketNo }}</label>
				</uni-col>
			</uni-row>
		</view>
		<!-- 明细 -->
		<view v-if="current === 1" class="tabPage">
			<uni-table border :loading='loading' emptyText="暂无更多数据">
				<uni-tr>
					<uni-th width="150" align="center">条码</uni-th>
					<uni-th width="80" align="center">位置</uni-th>
					<uni-th width="150" align="center">时间</uni-th>
				</uni-tr>
				<uni-tr v-for="(item, index) in details" :key="index" :class="{ 'highlight': isSelected(index) }"
					@click="selectRow(index)">
					<uni-td align="center"> {{ item.ItemNo }} </uni-td>
					<uni-td align="center"> {{ item.LocationNo }} </uni-td>
					<uni-td align="center"> {{ item.ScanTime }} </uni-td>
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
				items: ['基本', '明细', '推荐'],
				current: 0,
				loading: false,
				selectedRow: -1,
				infoDialogContent: '',
				AllBox: null,
				AllLocation: null,
				sessionId: this.$store.getters.getSessionId,
				scanCode: '',
				boxNo: '',
				ticketNo: '',
				info: {},
				details: [],
				recommends: [],
				currentItemNos: [],
				item: {},
				isScanning: false // 扫描锁标志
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
			this.ticketNo = option.ticketNo === undefined ? '' : option.ticketNo;
			this.handleClear();
			this.getListScanItemsWithSummary();
			this.AllBox = new Set(uni.getStorageSync('AllBox'));
			this.AllLocation = new Set(uni.getStorageSync('AllLocation'));
		},
		onShow: function() {
			uni.$off('scan'); // 每次进来先 移除全局自定义事件监听器

			// 创建防抖函数
			const debouncedScanHandler = this.$debounce((res) => {
				// 如果正在执行扫描处理，则忽略新的扫描事件
				if (this.isScanning) {
					return;
				}
				// 加锁
				this.isScanning = true;
				console.log(res)
				console.log('扫码结果：', res.code);
				this.scanCode = res.code;

				Promise.resolve()
					.then(() => {
						for (var i = 0; i < this.currentItemNos.length; i++) {
							if (this.currentItemNos[i] == this.scanCode) {
								this.$refs.common.dialogToggle('warn', `不能重复扫描[${res.code}]`);
								return;
							}
						}
						if (this.AllBox.has(res.code)) {
							//扫描到了周转箱
							this.handleScanBox();
							this.boxNo = res.code;
						} else if (this.AllLocation.has(res.code)) {
							//扫描到了货位
							this.info.LocationNo = res.code;
							uni.$audioManager.play('scan');
						} else {
							//扫描到了物料
							this.handleScanItem();
						}
					})
					.finally(() => {
						this.isScanning = false;
					});
			});

			uni.$on('scan', (res) => {
				debouncedScanHandler(res);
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
				this.boxNo = '';
				this.info = {};
				this.currentItemNos = [];
				this.recommends = [];
			},
			jumpToList() {
				uni.navigateTo({
					url: `/pages/index/list?currentItemNos=${this.currentItemNos.join(',')}`
				});
			},
			async handleSubmit() {
				if (this.currentItemNos === null || this.currentItemNos.length === 0) {
					console.info(this.currentItemNos);
					this.$refs.common.messageToggle('warn', '没有扫描物料');
					return;
				}
				if (Object.keys(this.info).length <= 0 || this.info.LocationNo === undefined || this.info
					.LocationNo === '') {
					this.$refs.common.messageToggle('warn', '没有扫描库位');
					return;
				}
				try {
					const params = {
						Key: this.sessionId,
						TickedNo: this.ticketNo,
						ItemNos: this.currentItemNos,
						LocationNo: this.info.LocationNo,
						BoxNo: this.boxNo
					};
					await postRequest(api.submitItemStockIn, params);

					for (var i = 0; i < this.currentItemNos.length; i++) {
						const obj = {
							ItemNo: this.currentItemNos[i],
							LocationNo: this.info.LocationNo,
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
						`?key=${this.sessionId}&TicketNo=${this.ticketNo}&ScanType=${Enums.ScanType_StockIn}`
					);
					if (data === null || data === '') {
						this.$refs.common.messageToggle('warn', '暂无入库明细');
						return;
					}
					this.details = data;
				} catch (err) {
					this.$refs.common.dialogToggle('error', err);
				}
				this.loading = false;
			},
			async handleScanBox() {
				const itemNos = await getRequest(api.boxItems,
					`?key=${this.sessionId}&Barcode=${this.scanCode}`);
				uni.$audioManager.play('scan');
				this.scanItem(itemNos.split(','));
			},
			async handleScanItem() {
				try {
					this.item = await getRequest(api.getItem,
						`?key=${this.sessionId}&ItemNo=${this.scanCode}`);
					uni.$audioManager.play('scan');

					if (this.item.LockTicketNo !== null && this.item.LockTicketNo !== undefined && this.item
						.LockTicketNo !== '' && this.item.LockTicketNo == this.ticketNo) {
						uni.$audioManager.play('warning');
						this.infoDialogContent = '物料已扫描,是否删除该物料?';
						this.$refs.infoDialog.open();
					} else {
						this.dialogClose();
					}
				} catch (err) {
					this.$refs.common.dialogToggle('error', err);
					return;
				}
			},
			async scanItem(itemNos) {
				try {
					console.log(this.item)
					if (Object.keys(this.item).length <= 0) {
						this.item = await getRequest(api.getItem, `?key=${this.sessionId}&ItemNo=${itemNos[0]}`);
					}
					if (this.item.Status === Enums.ItemStatus_NoInvalid) {
						this.$refs.common.dialogToggle('error', '无效的物料');
						return;
					} else if (this.item.Status === Enums.ItemStatus_InStock) {
						this.$refs.common.dialogToggle('error', '物料在库');
						return;
					}
					// 基本信息处理
					this.info.Qty = `${this.item.Qty} ${this.item.Unit}`;
					this.info.GoodsName = this.item.GoodsName;
					this.info.GoodsNo = this.item.GoodsNo;
					this.info.SupplierName = this.item.SupplierName;
					this.info.ProductDate = this.formatJsonDate(this.item.ProductDate);

					const itemSet = new Set(
						this.currentItemNos.map(item => item.toString().trim().toUpperCase())
					);
					itemNos.forEach(item =>
						itemSet.add(item.toString().trim().toUpperCase())
					);
					this.currentItemNos = Array.from(itemSet);

					this.info.ItemNo = `[${this.currentItemNos.length}]${itemNos[0]}`;



					getRequest(api.bestInLocation,
							`?key=${this.sessionId}&ItemNo=${itemNos[0]}`)
						.then(bestStrs => {
							this.recommends = [];
							if (bestStrs.length > 0) {
								this.info.bestStr = bestStrs[0];
								this.recommends = bestStrs.map(str => {
									const bestInfo = str.split(',');
									return {
										LocationNo: bestInfo[0],
										Diff: bestInfo[1]
									};
								});
							}
						});

				} catch (err) {
					this.$refs.common.dialogToggle('error', err);
					return;
				}
			},
			async dialogConfirm() {
				try {
					await getRequest(api.delStockInScan,
						`?key=${this.sessionId}&TicketNo=${this.ticketNo}&ItemNo=${this.item.ItemNo}`
					);
					this.details = [];
					this.getListScanItemsWithSummary();
				} catch (err) {
					this.$refs.common.dialogToggle('error', err);
					return;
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
			formatJsonDate(jsonDate) {
				const ms = parseInt(jsonDate.match(/\d+/)[0]);
				return new Date(ms).toISOString().slice(0, 10);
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