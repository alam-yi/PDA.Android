<template>
	<view class="main">
		<uni-segmented-control :current="current" :values="items" style-type="button" @clickItem="onClickItem" />
		<!-- 物料 -->
		<view v-if="current === 0" class="tabPage">
			<uni-row class="item-info-row">
				<uni-col>
					<label class="item-info-col-lb">条码：</label><label class="special-lb">{{ info.ItemNo }}</label>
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
					<label
						class="item-info-col-lb">生产日期：</label><label>{{ parseDateFromISOString(info.ProductDate) }}</label>
				</uni-col>
			</uni-row>
			<uni-row class="item-info-row">
				<uni-col>
					<label class="item-info-col-lb">调拨单号：</label><label>{{ transferInfo.TicketNo }}</label>
				</uni-col>
			</uni-row>
			<uni-row class="item-info-row">
				<uni-col>
					<label class="item-info-col-lb">调入仓：</label><label>{{ info.Warehouse }}</label>
				</uni-col>
			</uni-row>
			<uni-row class="item-info-row">
				<uni-col>
					<label class="item-info-col-lb">拆分结果：</label><label>{{ info.SplitResult }}</label>
				</uni-col>
			</uni-row>
		</view>
		<!-- 汇总 -->
		<view v-if="current === 1" class="tabPage">
			<uni-table border :loading='loading' emptyText="暂无更多数据">
				<uni-tr>
					<uni-th width="130" align="center">推荐库位</uni-th>
					<uni-th width="100" align="center">推荐日期</uni-th>
					<uni-th width="170" align="center">物料号</uni-th>
					<uni-th width="80" align="center">计划</uni-th>
					<uni-th width="80" align="center">已扫</uni-th>
					<uni-th width="250" align="center">物料名称</uni-th>
				</uni-tr>
				<uni-tr v-for="(item, index) in summary" :key="index" :class="{ 'highlight': isSelected(index) }"
					@click="selectRow(index)">
					<uni-td align="center"> {{ item.LocationNo }} </uni-td>
					<uni-td align="center"> {{ item.ProductDate }} </uni-td>
					<uni-td align="center"> {{ item.GoodsNo }} </uni-td>
					<uni-td align="center"> {{ item.Qty }} </uni-td>
					<uni-td align="center"> {{ item.ScanQty }} </uni-td>
					<uni-td align="center"> {{ item.GoodsName }} </uni-td>
				</uni-tr>
			</uni-table>
		</view>
		<!-- 明细 -->
		<view v-if="current === 2" class="tabPage">
			<view>
				<uni-table border :loading='loading' emptyText="暂无更多数据">
					<uni-tr>
						<uni-th width="150" align="center">序列号</uni-th>
						<uni-th width="170" align="center">物料号</uni-th>
						<uni-th width="80" align="center">数量</uni-th>
						<uni-th width="130" align="center">库位</uni-th>
						<uni-th width="300" align="center">物料名称</uni-th>
					</uni-tr>
					<uni-tr v-for="(item, index) in displayedDetails" :key="index"
						:class="{ 'highlight': isSelected(index) }" @click="selectRow(index)">
						<uni-td align="center"> {{ item.ItemNo }} </uni-td>
						<uni-td align="center"> {{ item.GoodsNo }} </uni-td>
						<uni-td align="center"> {{ item.Qty }} </uni-td>
						<uni-td align="center"> {{ item.LocationNo }} </uni-td>
						<uni-td align="center"> {{ item.GoodsName }} </uni-td>
					</uni-tr>
				</uni-table>
				<!-- 加载更多 -->
				<view v-if="hasMoreDetailData" class="load-more" @click="loadMoreDetail">
					<text>加载更多</text>
				</view>
			</view>
		</view>
		<!-- 拆分来源 -->
		<view v-if="current === 3" class="tabPage">
			<label>该物料经过这些物料拆分后得到(如有):</label>
			<uni-easyinput type="textarea" v-model="splitResult" style="margin-top: 20px;" />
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
				@confirm="dialogConfirm" </uni-popup-dialog>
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
				AllWarehouse: [],
				AllLocation: null,
				items: ['物料', '汇总', '明细', '拆分来源'],
				sessionId: this.$store.getters.getSessionId,
				current: 0,
				loading: false,
				stockInList: [],
				selectedRow: -1,
				infoDialogContent: '',
				scanCode: '',
				transferInfo: {},
				warehouseList: [],
				// transferScans: [],
				info: {},
				summary: [],
				details: [],
				displayedDetails: [], // 当前显示的数据
				currentIndex: 0,
				chunkSize: 10, // 每次加载10条
				splitSource: '',
				currentItemNos: [],
				sumCount: 0,
				sumQty: 0,
				item: {},
				splitResult: '',
				flag: '',
				itemNos: [],
				isScanning: false // 扫描锁标志
			}
		},
		components: {
			Footer,
			scan,
			common
		},
		onLoad(option) {
			this.showLoading();
			this.AllLocation = new Set(uni.getStorageSync('AllLocation'));
			let data = decodeURIComponent(option.data);
			try {
				this.transferInfo = JSON.parse(data);
			} catch (e) {
				this.$refs.common.messageToggle('error', '解析查询参数出错');
				return;
			}
			this.AllWarehouse = uni.getStorageSync('AllWarehouse');
			if (this.AllWarehouse.length > 0) {
				for (var i = 0; i < this.AllWarehouse.length; i++) {
					if (this.AllWarehouse[i].indexOf(this.transferInfo.WarehouseNoIn) >= 0) {
						this.info.Warehouse = this.AllWarehouse[i];
						break;
					}
				}
			}
			this.getData();
			this.handleClear();
			this.hideLoading();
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
				console.log('扫码结果：', res.code);
				this.scanCode = res.code;

				Promise.resolve()
					.then(() => {
						this.handleScan();
					})
					.finally(() => {
						this.isScanning = false;
					});
			});

			uni.$on('scan', (res) => {
				debouncedScanHandler(res);
			})
		},
		computed: {
			hasMoreDetailData() {
				return this.currentIndex < this.details.length;
			},
		},
		methods: {
			onClickItem(e) {
				if (this.current !== e.currentIndex) {
					this.current = e.currentIndex
				}
			},
			isSelected(index) {
				return this.selectedRow === index;
			},
			selectRow(index) {
				this.selectedRow = index;
			},
			handleClear() {
				this.info.ItemNo = '';
				this.info.bestStr = '';
				this.info.Qty = '';
				this.info.GoodsNo = '';
				this.info.GoodsName = '';
				this.info.SupplierName = '';
				this.info.ProductDate = '';
				this.currentItemNos = [];
				this.itemNos = [];
			},
			async handleScan() {
				for (var i = 0; i < this.currentItemNos.length; i++) {
					if (this.currentItemNos[i] == this.scanCode) {
						this.$refs.common.dialogToggle('warn', `不能扫描重复[${this.scanCode}]`);
						return;
					}
				}
				try {
					if (this.AllLocation.has(this.scanCode)) {
						//扫描到货位
						const scanItems = await getRequest(api.getItemByLocation,
							`?key=${this.sessionId}&LocationNo=${this.scanCode}`);
						if (scanItems === null || scanItems === '' || scanItems.length <= 0) {
							this.$refs.common.messageToggle('warn', '库位上无物料');
							return;
						}
						for (var i = 0; i < scanItems.length; i++) {
							if (this.currentItemNos.indexOf(scanItems[i].ItemNo) >= 0) {
								continue;
							}
							if (scanItems[i].LockTicketNo !== null && scanItems[i].LockTicketNo !== '' && (this
									.transferInfo.Status === Enums.TransferStatus_In || this.transferInfo.Status ===
									Enums.TransferStatus_Reviewed || this.transferInfo.Status === Enums
									.TransferStatus_DistributedIn || this.transferInfo.Status === Enums
									.TransferStatus_DistributedReviewed)) {
								this.$refs.common.dialogToggle('warn', `物料被单据[${scanItems[i].LockTicketNo}]锁定`);
								return;
							}
							if (scanItems[i].LockTicketNo !== null && scanItems[i].LockTicketNo !== '' && (this
									.transferInfo.Status === Enums.TransferStatus_Out || this.transferInfo.Status ===
									Enums.TransferStatus_DistributedOut)) {
								continue;
							}
							this.itemNos.push(scanItems[i].ItemNo);
						}
						this.handleScanItem();
					} else {
						if (this.transferScans.some(s => s.ItemNo === this.scanCode)) {
							uni.$audioManager.play('warning');
							this.flag = 'deleteItem';
							this.infoDialogContent = '物料已扫描,是否要从扫描列表中删除该物料?';
							this.$refs.infoDialog.open();
							return;
						}
						this.itemNos.push(new String(this.scanCode))
						this.handleScanItem();
					}
				} catch (err) {
					this.$refs.common.dialogToggle('error', err);
				}
			},
			async handleScanItem() {
				uni.$audioManager.play('scan');
				try {
					this.item = await getRequest(api.getItem,
						`?key=${this.sessionId}&ItemNo=${this.itemNos[0]}`);
					if (this.item.ItemSplitChild !== null && this.item.ItemSplitChild !== '' && this.item.Status ===
						Enums.ItemStatus_InStock) {
						uni.$audioManager.play('warning');
						this.flag = 'split';
						this.infoDialogContent = `物料号[${this.itemNos[0]}]存在拆分结果，取消当前扫码操作吗？`;
						this.$refs.infoDialog.open();
						return;
					}
					this.handleScanItemData();
				} catch (err) {
					this.$refs.common.dialogToggle('error', err);
				}
			},
			jumpToList() {
				uni.navigateTo({
					url: `/pages/index/list?currentItemNos=${this.currentItemNos.join(',')}`
				});
			},
			async handleSubmit() {
				if (this.currentItemNos.length === 0) {
					this.$refs.common.messageToggle('warn', '未扫描物料');
					return;
				}

				try {
					const params = {
						Key: this.sessionId,
						TransferNo: this.transferInfo.TicketNo,
						ItemNos: this.currentItemNos,
						LocationNo: null,
						Ctl: false
					};
					console.log(params)
					await postRequest(api.addTransferItem, params);

					this.handleClear();
					this.getData();
				} catch (err) {
					this.$refs.common.dialogToggle('error', err);
				}
			},
			async getData() {
				this.loading = true;
				try {
					// 创建两个独立的异步任务
					const scanTask = this.fetchScanData();
					const summaryTask = this.fetchSummaryData();

					// 同时启动两个任务，不等待彼此
					await Promise.allSettled([scanTask, summaryTask]);
				} finally {
					this.loading = false;
				}
			},
			async dialogConfirm() {
				if (this.flag === 'deleteItem') {
					try {
						await getRequest(api.delTransferItem,
							`?key=${this.sessionId}&TransferNo=${this.transferInfo.TicketNo}&ItemNo=${this.scanCode}`
						);
						this.getData();
					} catch (err) {
						this.$refs.common.dialogToggle('error', err);
					}
				} else if (this.flag === 'split') {
					this.handleScanItemData();
				}
			},
			async fetchScanData() {
				let scanQty = 0;
				try {
					const d = await getRequest(api.listTransferScan,
						`?key=${this.sessionId}&TransferNo=${this.transferInfo.TicketNo}`
					);
					if (d === null || d === '' || d.length === 0) {
						return;
					}
					for (var i = 0; i < d.length; i++) {
						scanQty += d[i].Qty;
					}

					this.details = Object.freeze(d);
					this.currentIndex = 0;
					this.displayedDetails = [];
					this.loadMoreDetail();

					// 这里立即更新UI，不需要等待summary数据
					this.items = ['物料', '汇总', `明细（${scanQty}/${this.details.length}）`, '拆分来源'];
				} catch (err) {
					this.$refs.common.dialogToggle('error', `扫描数据获取失败: ${err}`);
				}
			},
			async fetchSummaryData() {
				try {
					const res = await getRequest(api.listTransferOutItems,
						`?key=${this.sessionId}&TicketNo=${this.transferInfo.TicketNo}`
					);
					if (res === null || res === '' || res.length === 0) {
						return;
					}

					console.info(res);
					const summaryData = [];
					for (var i = 0; i < res.length; i++) {
						const data = res[i].split(',');
						const obj = {
							LocationNo: data[0],
							ProductDate: data[1],
							GoodsNo: data[2],
							Qty: data[3],
							ScanQty: data[4],
							GoodsName: data[5]
						};
						summaryData.push(obj);
					}

					// 使用Vue的$set或直接赋值，确保响应式更新
					this.summary = summaryData;
				} catch (err) {
					this.$refs.common.dialogToggle('error', `汇总数据获取失败: ${err}`);
				}
			},
			loadMoreDetail() {
				try {
					const nextChunk = this.details.slice(
						this.currentIndex,
						this.currentIndex + this.chunkSize
					);
					this.displayedDetails = [...this.displayedDetails, ...nextChunk];
					this.currentIndex += this.chunkSize;
				} catch (err) {
					this.$refs.common.dialogToggle('error', err);
				}
			},
			handleScanItemData() {
				this.info.Qty = this.item.Qty + this.item.Unit;
				this.info.GoodsNo = this.item.GoodsNo;
				this.info.GoodsName = this.item.GoodsName;
				this.info.SupplierName = `[${this.item.SupplierNo}]${this.item.SupplierName}`;
				this.info.ProductDate = this.ProductDate;
				this.info.SplitResult = this.item.ItemSplitChild;
				this.splitResult = '';
				if (this.item.ItemNoHis != null && this.item.ItemNoHis != '') {
					console.info(this.item.ItemNoHis)
					const his = this.item.ItemNoHis.split(',');
					for (var i = 0; i < his.length; i++) {
						this.splitResult += his[i] + '\n';
					}
				}
				console.log(this.currentItemNos)
				console.log(this.itemNos)
				for (var i = 0; i < this.itemNos.length; i++) {
					if (this.currentItemNos.indexOf(this.itemNos[i]) >= 0) {
						continue;
					}
					this.currentItemNos.push(this.itemNos[i]);
				}
				this.info.ItemNo = `[${this.currentItemNos.length}]${this.itemNos[0]}`;
			},
			async getWarehouse() {
				try {
					this.warehouseList = getRequest(api.confirmItemTransfer, '');
					if (this.warehouseList === null || this.warehouseList === '' || this.warehouseList.length === 0) {
						this.$refs.common.messageToggle('warn', '无法获取仓库');
						return;
					}
					for (var i = 0; i < this.warehouseList.length; i++) {
						if (this.warehouseList[i] === this.transferInfo.WarehouseNoIn) {
							this.info.Warehouse = this.warehouseList[i];
							break;
						}
					}
				} catch (err) {
					this.$refs.common.dialogToggle('error', err);
				}
			},
			parseDateFromISOString(dateStr) {
				if (!dateStr) {
					return '';
				}
				// 移除 "/Date(" 和 ")/" 并获取时间戳及时区字符串
				const timestampWithTz = dateStr.replace(/^\/Date\((\d+)[+-]\d{4}\)\/$/, "$1");
				const timestamp = parseInt(timestampWithTz, 10);
				const timezoneOffset = parseInt(timestampWithTz.slice(-4), 10) * 60 * 1000; // 转换为毫秒

				// 创建 Date 对象，考虑时区偏移
				const date = new Date(timestamp + timezoneOffset);

				// 格式化日期
				const year = date.getFullYear();
				const month = (date.getMonth() + 1).toString().padStart(2, '0');
				const day = date.getDate().toString().padStart(2, '0');

				return `${year}-${month}-${day}`;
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

	.load-more {
		padding: 20rpx;
		text-align: center;
		background-color: #f5f5f5;
		color: #007AFF;
	}
</style>