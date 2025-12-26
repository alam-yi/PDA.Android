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
					<label class="item-info-col-lb">拆分结果：</label><label>{{ info.SplitResult }}</label>
				</uni-col>
			</uni-row>
		</view>
		<!-- 汇总 -->
		<view v-if="current === 1" class="tabPage">
			<uni-table border :loading='loading' emptyText="暂无更多数据">
				<uni-tr>
					<uni-th width="150" align="center">物料号</uni-th>
					<uni-th width="80" align="center">调出</uni-th>
					<uni-th width="80" align="center">调入</uni-th>
					<uni-th width="250" align="center">物料名称</uni-th>
				</uni-tr>
				<uni-tr v-for="(item, index) in summary" :key="index" :class="{ 'highlight': isSelected(index) }"
					@click="selectRow(index)">
					<uni-td align="center"> {{ item.GoodsNo }} </uni-td>
					<uni-td align="center"> {{ item.ScanQty }} </uni-td>
					<uni-td align="center"> {{ item.TakeQty }} </uni-td>
					<uni-td align="center"> {{ item.GoodsName }} </uni-td>
				</uni-tr>
			</uni-table>
		</view>
		<!-- 待入 -->
		<view v-if="current === 2" class="tabPage">
			<view>
				<uni-table border :loading='loading' emptyText="暂无更多数据">
					<uni-tr>
						<uni-th width="150" align="center">序列号</uni-th>
						<uni-th width="170" align="center">物料号</uni-th>
						<uni-th width="80" align="center">数量</uni-th>
						<uni-th width="300" align="center">物料名称</uni-th>
					</uni-tr>
					<uni-tr v-for="(item, index) in displayedDetails" :key="index"
						:class="{ 'highlight': isSelected(index) }" @click="selectRow(index)">
						<uni-td align="center"> {{ item.ItemNo }} </uni-td>
						<uni-td align="center"> {{ item.GoodsNo }} </uni-td>
						<uni-td align="center"> {{ item.Qty }} </uni-td>
						<uni-td align="center"> {{ item.GoodsName }} </uni-td>
					</uni-tr>
				</uni-table>
				<!-- 加载更多 -->
				<view v-if="hasMoreDetailData" class="load-more" @click="loadMoreDetail">
					<text>加载更多</text>
				</view>
			</view>
		</view>
		<!-- 已扫 -->
		<view v-if="current === 3" class="tabPage">
			<view>
				<uni-table border :loading='loading' emptyText="暂无更多数据">
					<uni-tr>
						<uni-th width="150" align="center">序列号</uni-th>
						<uni-th width="170" align="center">物料号</uni-th>
						<uni-th width="80" align="center">数量</uni-th>
						<uni-th width="150" align="center">库位</uni-th>
						<uni-th width="300" align="center">物料名称</uni-th>
					</uni-tr>
					<uni-tr v-for="(item, index) in displayedDetailScaned" :key="index"
						:class="{ 'highlight': isSelected(index) }" @click="selectRow(index)">
						<uni-td align="center"> {{ item.ItemNo }} </uni-td>
						<uni-td align="center"> {{ item.GoodsNo }} </uni-td>
						<uni-td align="center"> {{ item.Qty }} </uni-td>
						<uni-td align="center"> {{ item.ScanInLocation }} </uni-td>
						<uni-td align="center"> {{ item.GoodsName }} </uni-td>
					</uni-tr>
				</uni-table>
				<!-- 加载更多 -->
				<view v-if="hasMoreDetailScanedData" class="load-more" @click="loadMoreDetailScaned">
					<text>加载更多</text>
				</view>
			</view>
		</view>
		<!-- 拆分来源 -->
		<view v-if="current === 4" class="tabPage">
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
				@confirm="dialogConfirm"></uni-popup-dialog>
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
				currentIndexDetails: 0, // 待入tabpage的读取数据量
				chunkSize: 10, // 每次加载10条
				detailScaned: [],
				displayedDetailScaned: [], // 当前显示的数据
				currentIndexDetailScaned: 0, // 已扫tabpage的读取数据量
				splitSource: '',
				currentItemNos: [],
				sumCount: 0,
				sumQty: 0,
				item: {},
				splitResult: '',
				flag: '',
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
			let data = decodeURIComponent(option.data);
			try {
				this.transferInfo = JSON.parse(data);
				console.log(this.transferInfo)
			} catch (e) {
				this.$refs.common.messageToggle('error', '解析查询参数出错');
				return;
			}
			this.AllLocation = new Set(uni.getStorageSync('AllLocation'));
			this.handleClear();
			this.getData();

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
						this.hideLoading();
					});
			});

			uni.$on('scan', (res) => {
				debouncedScanHandler(res);
			})
		},
		computed: {
			hasMoreDetailData() {
				return this.currentIndexDetails < this.details.length;
			},
			hasMoreDetailScanedData() {
				return this.currentIndexDetailScaned < this.detailScaned.length;
			},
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
				this.currentItemNos = [];
				this.summary = [];
				this.detail = [];
				this.splitSource = '';
			},
			async handleScan() {
				this.showLoading();
				for (var i = 0; i < this.currentItemNos.length; i++) {
					if (this.currentItemNos[i] == this.scanCode) {
						this.$refs.common.dialogToggle('warn', `不能扫描重复[${this.scanCode}]`);
						return;
					}
				}
				try {
					if (this.AllLocation.has(this.scanCode)) {
						//扫描到货位
						uni.$audioManager.play('scan');
						this.info.LocationNo = this.scanCode;
					} else {
						if ((this.transferInfo.TransferType === Enums.TransferType_In || (this.transferInfo
								.TransferType === Enums.TransferType_CrossTransfer && this.transferInfo.Status ===
								Enums.TransferStatus_DistributedIn)) && this.transferScans.some(s => s.ItemNo === this
								.scanCode && s.Status === Enums.ItemTransferScanStatus_InScaned)) {
							uni.$audioManager.play('warning');
							this.flag = 'deleteItem';
							this.infoDialogContent = '物料已扫描,是否要从扫描列表中删除该物料?';
							this.$refs.infoDialog.open();
							return;
						}
						this.handleScanItem([new String(this.scanCode)]);
					}
				} catch (err) {
					this.$refs.common.dialogToggle('error', err);
				}
			},
			async handleScanItem(itemNos) {
				try {
					const item = await getRequest(api.getItem,
						`?key=${this.sessionId}&ItemNo=${itemNos[0]}`);
					if (item.ItemSplitChild !== null && item.ItemSplitChild !== '' && item.Status === Enums
						.ItemStatus_InStock) {
						uni.$audioManager.play('warning');
						this.flag = 'split';
						this.infoDialogContent = `物料号[${itemNos[0]}]存在拆分结果，继续当前扫码操作吗？`;
						this.$refs.infoDialog.open();
						return;
					}
					uni.$audioManager.play('scan');
					this.handleScanItemData(itemNos);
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
				this.showLoading();
				if (this.currentItemNos.length === 0) {
					this.$refs.common.messageToggle('warn', '未扫描物料');
					return;
				}
				if (this.info.LocationNo === undefined || this.info.LocationNo === null || this.info.LocationNo ===
					'') {
					this.$refs.common.messageToggle('warn', '未扫描库位');
					return;
				}

				try {
					const params = {
						Key: this.sessionId,
						TransferNo: this.transferInfo.TicketNo,
						ItemNos: this.currentItemNos,
						LocationNo: this.info.LocationNo,
						Ctl: false
					};
					await postRequest(api.addTransferItem, params);

					this.handleClear();
					this.getData();
				} catch (err) {
					this.$refs.common.dialogToggle('error', err);
				}
				this.hideLoading();
			},
			async getData() {
				this.showLoading();
				try {
					// 创建两个独立的异步任务
					const scanTask = this.fetchScanData();
					const summaryTask = this.fetchSummaryData();

					// 同时启动两个任务，不等待彼此
					await Promise.allSettled([scanTask, summaryTask]);
				} catch (err) {
					this.$refs.common.dialogToggle('error', err);
				}
				this.hideLoading();
			},
			async dialogConfirm() {
				try {
					if (this.flag === 'deleteItem') {
						await getRequest(api.DelTransferItem,
							`?key=${this.sessionId}&TransferNo=${this.transferInfo.TicketNo}&ItemNo=${this.item.ItemNo}`
						);
						this.getData();
					} else if (this.flag === 'split') {
						this.handleScanItemData();
					}
				} catch (err) {
					this.$refs.common.dialogToggle('error', err);
				}
			},
			async fetchScanData() {
				let waitCount = 0;
				let scanCount = 0;
				let waitQty = 0;
				let scanQty = 0;
				const tempDetailScaned = [];
				const tempDetail = [];
				try {
					const d = await getRequest(api.listTransferScan,
						`?key=${this.sessionId}&TransferNo=${this.transferInfo.TicketNo}`
					);
					if (d === null || d === '' || d.length === 0) {
						return;
					}
					console.log(d)
					console.log(new Date().toLocaleTimeString())
					for (var i = 0; i < d.length; i++) {
						if (d[i].Status === Enums.ItemTransferScanStatus_InScaned) {
							tempDetailScaned.push(d[i]);
							scanCount++;
							scanQty += d[i].Qty;
						} else {
							tempDetail.push(d[i]);
							waitCount++;
							waitQty += d[i].Qty;
						}
					}
					this.detailScaned = Object.freeze(tempDetailScaned);
					this.details = Object.freeze(tempDetail);
					this.loadMoreDetail();
					this.loadMoreDetailScaned();
					this.items = ['物料', '汇总', `待入（${waitQty}/${waitCount}）`, `已扫（${scanQty}/${scanCount}）`, '拆分来源'];
				} catch (err) {
					this.$refs.common.dialogToggle('error', err);
				}
			},
			async fetchSummaryData() {
				let scanQty = 0;
				try {
					const res = await getRequest(api.listTransferDetail,
						`?key=${this.sessionId}&TransferNo=${this.transferInfo.TicketNo}`
					);
					if (res === null || res === '' || res.length === 0) {
						return;
					}

					const summaryData = [];
					for (var i = 0; i < res.length; i++) {
						summaryData.push(res[i]);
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
						this.currentIndexDetails,
						this.currentIndexDetails + this.chunkSize
					);
					this.displayedDetails = [...this.displayedDetails, ...nextChunk];
					this.currentIndexDetails += this.chunkSize;
				} catch (err) {
					this.$refs.common.dialogToggle('error', err);
				}
			},
			loadMoreDetailScaned() {
				try {
					const nextChunk = this.detailScaned.slice(
						this.currentIndexDetailScaned,
						this.currentIndexDetailScaned + this.chunkSize
					);
					this.displayedDetailScaned = [...this.displayedDetailScaned, ...nextChunk];
					this.currentIndexDetailScaned += this.chunkSize;
				} catch (err) {
					this.$refs.common.dialogToggle('error', err);
				}
			},
			handleScanItemData(itemNos) {
				this.info.Qty = this.item.Qty + this.item.Unit;
				this.info.GoodsNo = this.item.GoodsNo;
				this.info.GoodsName = this.item.GoodsName;
				this.info.SupplierName = `[${this.item.SupplierNo}]${this.item.SupplierName}`;
				this.info.ProductDate = this.ProductDate;
				this.info.SplitResult = this.item.ItemSplitChild;
				this.splitResult = '';
				if (this.item.ItemNoHis != null && this.item.ItemNoHis != '') {
					const his = this.item.ItemNoHis.split(',');
					for (var i = 0; i < his.length; i++) {
						this.splitResult += his[i] + '\n';
					}
				}
				for (var i = 0; i < itemNos.length; i++) {
					if (this.currentItemNos.indexOf(itemNos[i] >= 0)) {
						continue;
					}
					this.currentItemNos.push(itemNos[i]);
				}
				this.info.ItemNo = `[${this.currentItemNos.length}]${itemNos[0]}`;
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