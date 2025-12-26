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
					<label class="item-info-col-lb">出库单号：</label><label>{{ ticketNo }}</label>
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
			<uni-table border :loading='summaryLoading' emptyText="暂无更多数据">
				<uni-tr>
					<uni-th width="150" align="center">推荐库位</uni-th>
					<uni-th width="100" align="center">推荐日期</uni-th>
					<uni-th width="150" align="center">物料号</uni-th>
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
			<uni-table border :loading='detailsLoading' emptyText="暂无更多数据">
				<uni-tr>
					<uni-th width="150" align="center">序列号</uni-th>
					<uni-th width="130" align="center">物料号</uni-th>
					<uni-th width="70" align="center">数量</uni-th>
					<uni-th width="100" align="center">库位</uni-th>
					<uni-th width="200" align="center">物料名称</uni-th>
				</uni-tr>
				<uni-tr v-for="(item, index) in details" :key="index" :class="{ 'highlight': isSelected(index) }"
					@click="selectRow(index)">
					<uni-td align="center"> {{ item.ItemNo }} </uni-td>
					<uni-td align="center"> {{ item.GoodsNo }} </uni-td>
					<uni-td align="center"> {{ item.Qty }} </uni-td>
					<uni-td align="center"> {{ item.LocationNo }} </uni-td>
					<uni-td align="center"> {{ item.GoodsName }} </uni-td>
				</uni-tr>
			</uni-table>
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
				items: ['物料', '汇总', '明细', '拆分来源'],
				sessionId: this.$store.getters.getSessionId,
				current: 0,
				summaryLoading: true,
				detailsLoading: true,
				stockInList: [],
				selectedRow: -1,
				infoDialogContent: '',
				AllLocation: null,
				scanCode: '',
				ticketNo: '',
				info: {},
				summary: [],
				details: [],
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
		onBackPress() {
			this.$emit('refresh-stock-out-list');
		},
		onLoad(option) {
			this.ticketNo = option.ticketNo;
			this.handleClear();
			this.getSummary();
			this.getDetails();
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
				this.info = {};
				this.item = {};
				this.itemNos = [];
				this.currentItemNos = [];
			},
			async handleScan() {
				if (this.currentItemNos.length > 0 && this.currentItemNos.indexOf(this.scanCode) >= 0) {
					this.$refs.common.dialogToggle('warn', `不能扫描重复[${this.scanCode}]`);
					return;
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
							if (scanItems[i].LockTicketNo !== null && scanItems[i].LockTicketNo !== '') {
								console.info(scanItems[i])
								this.$refs.common.dialogToggle('warn', `物料被单据[${scanItems[i].LockTicketNo}]锁定`);
								return;
							}
							if (scanItems[i].LockTicketNo !== null && scanItems[i].LockTicketNo !== '') {
								continue;
							}
							this.itemNos.push(scanItems[i].ItemNo);
						}
						this.handleScanItem();
					} else {
						this.item = await getRequest(api.getItem,
							`?key=${this.sessionId}&ItemNo=${this.scanCode}`);
						if (this.item.LockTicketNo == this.ticketNo) {
							uni.$audioManager.play('warning');
							this.flag = 'deleteItem';
							this.infoDialogContent = '该物料已扫描,是否删除?';
							this.$refs.infoDialog.open();
						} else {
							this.itemNos.push(this.scanCode);
							this.handleScanItem();
						}
					}
				} catch (err) {
					this.$refs.common.dialogToggle('error', err);
				}
			},
			async handleScanItem() {
				try {
					this.item = await getRequest(api.getItem,
						`?key=${this.sessionId}&ItemNo=${this.itemNos[0]}`);
					if (this.item.ItemSplitChild !== null && this.item.ItemSplitChild !== '' &&
						this.item.Status === Enums.ItemStatus_InStock) {
						uni.$audioManager.play('warning');
						this.flag = 'split';
						this.infoDialogContent = `物料号[${this.itemNos[0]}]存在拆分结果，继续当前扫码操作吗？`;
						this.$refs.infoDialog.open();
						return;
					}
					uni.$audioManager.play('scan');
					this.handleScanItemData();
				} catch (err) {
					this.$refs.common.dialogToggle('error', err);
					return;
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
						TicketNo: this.ticketNo,
						ItemNos: this.currentItemNos,
						Ctl: false
					};
					console.info(params)
					const data = await postRequest(api.submitItemStockOut, params);
					console.info(data)
					const res = data.SubmitItemStockOutResult;
					if (res !== null && res.length > 0) {
						for (var i = 0; i < res.length; i++) {
							var obj = {
								ItemNo: res[i].ItemNo,
								GoodsNo: res[i].GoodsNo,
								GoodsName: res[i].GoodsName,
								Qty: res[i].Qty,
								LocationNo: res[i].LocationNo
							};
							this.details.push(obj);
						}
					}
					this.sumQty = 0;
					this.sumCount = this.details.length;
					for (var i = 0; i < this.details.length; i++) {
						this.sumQty += parseInt(this.details[i].Qty);
					}
					this.items = ['物料', '汇总', `明细（${this.sumQty}/${this.sumCount}）`, '拆分来源'];
					this.handleClear();
					this.getSummary();
				} catch (err) {
					this.$refs.common.dialogToggle('error', err);
				}
			},
			async getSummary() {
				this.summary = [];
				try {
					var res = await getRequest(api.listItemStockOutDetail,
						`?key=${this.sessionId}&TicketNo=${this.ticketNo}`
					);
					if (res === null || res === '') {
						this.$refs.common.messageToggle('error', '暂无汇总数据');
						return;
					}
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
						this.summary.push(obj);
					}
					console.log(this.summary)
				} catch (err) {
					this.$refs.common.dialogToggle('error', err);
				}
				this.summaryLoading = false;
			},
			async getDetails() {
				try {
					var res = await getRequest(api.listScanItem,
						`?key=${this.sessionId}&TicketNo=${this.ticketNo}&SType=${Enums.ScanType_StockOut}`
					);
					if (res === null || res === '') {
						this.$refs.common.messageToggle('error', '暂无明细数据');
						return;
					}
					for (var i = 0; i < res.length; i++) {
						var obj = {
							ItemNo: res[i].ItemNo,
							GoodsNo: res[i].GoodsNo,
							GoodsName: res[i].GoodsName,
							Qty: res[i].Qty,
							LocationNo: res[i].LocationNo
						};
						this.details.push(obj);
					}
					// let sumQty = 0;
					for (var i = 0; i < this.details.length; i++) {
						this.sumQty += parseInt(this.details[i].Qty);
					}
					this.sumCount = res.length;
					this.items = ['物料', '汇总', `明细（${this.sumQty}/${this.sumCount}）`, '拆分来源'];
				} catch (err) {
					this.$refs.common.dialogToggle('error', err);
				}
				this.detailsLoading = false;
			},
			async dialogConfirm() {
				try {
					if (this.flag === 'deleteItem') {
						await getRequest(api.delStockOutScan,
							`?key=${this.sessionId}&TicketNo=${this.ticketNo}&ItemNo=${this.item.ItemNo}`
						);
						await this.getSummary();
						uni.$audioManager.play('scan');
						for (var i = this.details.length - 1; i >= 0; i--) {
							if (this.details[i].ItemNo === this.item.ItemNo) {
								this.details = this.details.filter((element, index) => index !== i);
							}
						}
						this.sumCount--;
						this.sumQty -= parseInt(this.item.Qty);
						this.items = ['物料', '汇总', `明细（${this.sumQty}/${this.sumCount}）`, '拆分来源'];
					} else if (this.flag === 'split') {
						this.handleScanItemData();
					}
				} catch (err) {
					this.$refs.common.dialogToggle('error', err);
					return;
				}
			},
			handleScanItemData() {
				console.info(this.itemNos)
				this.info.Qty = this.item.Qty + this.item.Unit;
				this.info.GoodsNo = this.item.GoodsNo;
				this.info.GoodsName = this.item.GoodsName;
				this.info.SupplierName = `[${this.item.SupplierNo}]${this.item.SupplierName}`;
				this.info.ProductDate = this.item.ProductDate;
				this.info.SplitResult = this.item.ItemSplitChild;
				this.splitResult = '';
				if (this.item.ItemNoHis != null && this.item.ItemNoHis != '') {
					const his = this.item.ItemNoHis.split(',');
					for (var i = 0; i < his.length; i++) {
						this.splitResult += his[i] + '\n';
					}
				}
				for (var i = 0; i < this.itemNos.length; i++) {
					if (this.currentItemNos.indexOf(this.itemNos[i]) >= 0) {
						continue;
					}
					this.currentItemNos.push(this.itemNos[i]);
				}
				this.info.ItemNo = `[${this.currentItemNos.length}]${this.itemNos[0]}`;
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
				console.info(1111)
				uni.showLoading({
					title: '加载中...',
					mask: true // 是否显示透明蒙层，防止触摸穿透，默认为 false});
				});
				console.info(222);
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
</style>