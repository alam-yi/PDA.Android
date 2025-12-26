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
					<label
						class="item-info-col-lb">生产日期：</label><label>{{ parseDateFromISOString(info.ProductDate) }}</label>
				</uni-col>
			</uni-row>
			<uni-row class="item-info-row">
				<uni-col>
					<label class="item-info-col-lb">出库单号：</label><label>{{ ticketNo }}</label>
				</uni-col>
			</uni-row>
		</view>
		<!-- 汇总 -->
		<view v-if="current === 1" class="tabPage">
			<uni-table border :loading='loading' emptyText="暂无更多数据">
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
			<view>
				<uni-table border :loading='loading' emptyText="暂无更多数据">
					<uni-tr>
						<uni-th width="180" align="center">序列号</uni-th>
						<uni-th width="150" align="center">物料号</uni-th>
						<uni-th width="80" align="center">数量</uni-th>
						<uni-th width="120" align="center">库位</uni-th>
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
				<view v-if="hasMoreData" class="load-more" @click="loadMore">
					<text>加载更多</text>
				</view>
			</view>
		</view>
		<!-- 包装打印 -->
		<view v-if="current === 3" class="tabPage">
			<uni-row>
				<uni-col>
					<label>打印份数：</label>
				</uni-col>
				<uni-col>
					<!-- <input class="uni-input" type="number" :value="printCount" placeholder="请输入打印份数" /> -->
					<uni-number-box :min="1" :width="200" v-model="printCount" @change="changePrintCount" />
				</uni-col>
			</uni-row>
			<uni-row class="print-row">
				<uni-col>
					<label>备注：</label>
				</uni-col>
				<uni-col>
					<textarea v-model="remark" placeholder="请输入备注" />
				</uni-col>
			</uni-row>
			<uni-row class="print-row">
				<uni-col :span="12">
					<checkbox-group @change="handleAutoPrintChange">
						<checkbox :checked="autoPrint">自动打印</checkbox>
					</checkbox-group>
				</uni-col>
				<uni-col :span="12">
					<checkbox-group @change="handleHonorPrintChange">
						<checkbox :checked="honorPrint">A0698强制打印</checkbox>
					</checkbox-group>
				</uni-col>
			</uni-row>
			<uni-row class="print-row">
				<uni-col :span="10">
					<button type="primary" plain="true" @click="handlePrintPack">打印箱标</button>
				</uni-col>
			</uni-row>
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
				items: ['物料', '汇总', '明细', '包装打印'],
				current: 0,
				loading: false,
				stockInList: [],
				selectedRow: -1,
				infoDialogContent: '',
				AllLocation: [],
				scanCode: '',
				ticketNo: '',
				info: {},
				summary: [],
				details: [],
				displayedDetails: [], // 当前显示的数据
				currentIndex: 0,
				chunkSize: 8, // 每次加载8条
				currentProductNos: [],
				sumCount: 0,
				sumQty: 0,
				product: {},
				splitResult: '',
				flag: '',
				productNos: [],
				wmsCode: '',
				printCount: 1,
				remark: '',
				autoPrint: true,
				honorPrint: false,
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
		async onLoad(option) {
			this.wmsCode = uni.getStorageSync('wmsCode');
			this.ticketNo = option.ticketNo;
			this.handleClear();

			this.showLoading();
			try {
				await Promise.all([
					this.getSummary(),
					this.getDetails()
				]);
				this.AllLocation = uni.getStorageSync('AllLocation');
			} catch (error) {
				console.error('加载失败:', error);
			} finally {
				this.hideLoading();
			}
		},
		onShow: function() {
			uni.$off('scan'); // 每次进来先 移除全局自定义事件监听器
			uni.$on('scan', (res) => {
				console.log('扫码结果：', res.code);
				this.scanCode = res.code;

				this.handleScan();
			})
		},
		computed: {
			hasMoreData() {
				return this.currentIndex < this.details.length;
			}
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
				this.summary = [];
				this.detail = [];
				this.productNos = [];
				this.currentProductNos = [];
			},
			async handleScan() {
				const pattern = /[^a-zA-Z0-9-_]/g;
				this.scanCode = this.scanCode.replace(pattern, '');

				for (var i = 0; i < this.currentProductNos.length; i++) {
					if (this.currentProductNos[i] == this.scanCode) {
						this.$refs.common.dialogToggle('warn', `不能扫描重复[${this.scanCode}]`);
						return;
					}
				}
				try {
					if (this.AllLocation.indexOf(this.scanCode) >= 0) {
						//扫描到货位
						const scanItems = await getRequest(api.getProductByLocation,
							`?key=${this.$store.getters.getSessionId}&LocationNo=${this.scanCode}`);
						if (scanItems === null || scanItems === '' || scanItems.length <= 0) {
							this.$refs.common.messageToggle('warn', '库位上无物料');
							return;
						}

						for (var i = 0; i < scanItems.length; i++) {
							if (this.currentProductNos.indexOf(scanItem[i].ProductNo) >= 0) {
								continue;
							}
							if (scanItems[i].LockTicketNo !== null && scanItems[i].LockTicketNo !== '') {
								this.$refs.common.dialogToggle('warn', `物料被单据[${scanItems[i].LockTicketNo}]锁定`);
								return;
							}
							this.productNos.push(scanItem[i].ProductNo);
						}
						this.handleScanProduct();
					} else {
						if (this.scanCode.indexOf("SWPK") >= 0) {
							// 外箱号
							const scanPackProducts = await getRequest(api.getProductListByPack,
								`?key=${this.$store.getters.getSessionId}&PackNo=${this.scanCode}`);
							if (scanPackProducts === null || scanPackProducts === '' || Object.keys(scanPackProducts)
								.length <= 0) {
								this.$refs.common.messageToggle('warn', '箱内无物料');
								return;
							}
							for (var i = 0; i < scanPackProducts.length; i++) {
								if (this.currentProductNos.indexOf(scanPackProducts[i].ProductNo) >= 0) {
									continue;
								}
								if (scanPackProducts[i].LockTicketNo !== null && scanPackProducts[i].LockTicketNo !==
									'') {
									this.$refs.common.dialogToggle('warn',
										`物料被单据[${scanPackProducts[i].LockTicketNo}]锁定`);
									return;
								}
								this.productNos.push(scanPackProducts[i].ProductNo);
							}
							this.handleScanProduct();
						} else {
							const data = await getRequest(api.getProduct,
								`?key=${this.$store.getters.getSessionId}&ProductNo=${this.scanCode}`);
							if (data === null || data === '' || Object.keys(data).length <= 0) {
								this.$refs.common.dialogToggle('warn', `物料不存在[${this.scanCode}]`);
								return;
							}
							this.product = data;
							if (this.product.LockTicketNo == this.ticketNo) {
								this.flag = 'deleteProduct';
								this.infoDialogContent = '该物料已扫描,是否删除?';
								this.$refs.infoDialog.open();
							} else {
								this.productNos.push(this.scanCode);
								this.handleScanProduct();
							}
						}
					}
				} catch (err) {
					this.$refs.common.dialogToggle('error', err);
				}
			},
			async handleScanProduct() {
				try {
					const data = await getRequest(api.getProduct,
						`?key=${this.$store.getters.getSessionId}&ProductNo=${this.productNos[0]}`);
					if (data === null || data === '' || Object.keys(data).length <= 0) {
						this.$refs.common.messageToggle('warn', `物料不存在[${this.productNos[0]}]`);
						return;
					}

					this.info.Qty = data.Qty + data.Unit;
					this.info.GoodsNo = data.GoodsNo;
					this.info.GoodsName = data.GoodsName;
					this.info.ProductDate = data.ProductDate;
					for (var i = 0; i < this.productNos.length; i++) {
						if (this.currentProductNos.indexOf(this.productNos[i]) >= 0) {
							continue;
						}
						this.currentProductNos.push(this.productNos[i]);
					}
					this.info.ItemNo = `[${this.currentProductNos.length}]${this.productNos[0]}`;
				} catch (err) {
					this.$refs.common.dialogToggle('error', err);
				}
			},
			jumpToList() {
				uni.navigateTo({
					url: `/pages/index/list?currentItemNos=${this.currentProductNos.join(',')}`
				});
			},
			async handleSubmit() {
				if (this.currentProductNos.length === 0) {
					this.$refs.common.messageToggle('warn', '未扫描物料');
					return;
				}

				try {
					const params = {
						Key: this.$store.getters.getSessionId,
						TicketNo: this.ticketNo,
						ProductNos: this.currentProductNos,
						pcClientID: ''
					};
					console.info(params);
					await postRequest(api.submitProductStockOut, params);

					// 自动打印内箱标签
					if (this.autoPrint && this.wmsCode != null && this.wmsCode != '') {
						this.handlePrintPack();
					}
					// 加载数据
					this.getDetails();
					this.info = {};
					this.productNos = [];
					this.currentProductNos = [];
					this.getSummary();
				} catch (err) {
					this.$refs.common.dialogToggle('error', err);
				}
			},
			async getSummary() {
				try {
					var res = await getRequest(api.listProductStockOutDetail,
						`?key=${this.$store.getters.getSessionId}&TicketNo=${this.ticketNo}`
					);
					if (res === null || res === '') {
						this.$refs.common.messageToggle('warn', '暂无汇总数据');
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
				} catch (err) {
					this.$refs.common.dialogToggle('error', err);
				}
			},
			async getDetails() {
				try {
					var res = await getRequest(api.listScanItem,
						`?key=${this.$store.getters.getSessionId}&TicketNo=${this.ticketNo}&SType=${Enums.ScanType_StockOut}`
					);
					if (res === null || res === '') {
						this.$refs.common.messageToggle('warn', '暂无明细数据');
						return;
					}
					// 冻结数据
					this.details = Object.freeze(res);
					// 初始加载第一批数据
					this.loadMore();

					let sumQty = 0;
					for (var i = 0; i < this.details.length; i++) {
						sumQty += parseInt(this.details[i].Qty);
					}
					this.items = ['物料', '汇总', `明细（${sumQty}/${res.length}）`, '包装打印'];
				} catch (err) {
					this.$refs.common.dialogToggle('error', err);
				}
			},
			loadMore() {
				const nextChunk = this.details.slice(
					this.currentIndex,
					this.currentIndex + this.chunkSize
				);
				this.displayedDetails = [...this.displayedDetails, ...nextChunk];
				this.currentIndex += this.chunkSize;
			},
			async dialogConfirm() {
				if (this.flag === 'deleteProduct') {
					try {
						console.log(this.item)
						await getRequest(api.delProductStockOutScan,
							`?key=${this.$store.getters.getSessionId}&TicketNo=${this.ticketNo}&ProductNo=${this.product.ProductNo}`
						);
						this.getSummary();
						console.log(this.item)
						for (var i = 0; i < this.details.length - 1; i--) {
							if (this.details[i].ItemNo === this.item.ItemNo) {
								this.details = this.details.filter((element, index) => index !== i);
							}
						}
						console.log(this.item);
						this.getDetails();
						// this.sumCount--;
						// this.sumQty -= this.item.Qty;
						// this.items = ['物料', '汇总', `明细（${this.sumQty}/${this.sumCount}）`, '拆分来源'];
					} catch (err) {
						this.$refs.common.dialogToggle('error', err);
					}
				} else {
					return;
				}
			},
			changePrintCount(value) {
				this.printCount = value;
			},
			handleAutoPrintChange() {
				this.autoPrint = !this.autoPrint;
			},
			handleHonorPrintChange() {
				this.honorPrint = !this.honorPrint;
			},
			async handlePrintPack() {
				try {
					// 生成内箱数据
					const addPacksParams = {
						Key: this.$store.getters.getSessionId,
						PackNos: this.productNos,
						IsPack: false,
						force: this.honorPrint,
						remark: this.remark
					};
					const packs = await postRequest(api.addPackOneByOne, addPacksParams);
					console.log(packs)
					const packNos = packs.AddPackOneByOneResult.map(s => s.PackNo).join(',');
					// 发送打印队列
					const printPacksParams = {
						Key: this.$store.getters.getSessionId,
						PackNo: packNos,
						Copies: this.printCount,
						remark: this.remark,
						pcClientID: this.wmsCode
					};
					console.log(printPacksParams);
					postRequest(api.printPack, printPacksParams);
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

	textarea {
		padding: 10px 15px;
		width: 100%;
		border: 1px solid #ccc;
		border-radius: 4px;
		box-sizing: border-box;
	}

	.print-row {
		padding-top: 10px;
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