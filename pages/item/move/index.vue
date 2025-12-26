<template>
	<view class="main">
		<uni-segmented-control :current="current" :values="items" style-type="button" @clickItem="onClickItem" />
		<!-- 基本 -->
		<view v-if="current === 0" class="tabPage">
			<uni-row class="item-summary-row" :width="730">
				<uni-col>
					<label class="item-summary-col-lb">条码：</label>
					<label class="special-lb">{{ info.ItemNo }}</label>
				</uni-col>
			</uni-row>
			<uni-row class="item-summary-row" :width="730">
				<uni-col>
					<label class="item-summary-col-lb">库位：</label>
					<label class="special-lb">{{ info.LocationNo }}</label>
				</uni-col>
			</uni-row>
			<uni-row class="item-summary-row" :width="730">
				<uni-col>
					<label class="item-summary-col-lb">推荐：</label><label>{{ info.Best }}</label>
				</uni-col>
			</uni-row>
			<uni-row class="item-summary-row" :width="730">
				<uni-col>
					<label class="item-summary-col-lb">数量：</label><label>{{ info.Qty }}</label>
				</uni-col>
			</uni-row>
			<uni-row class="item-summary-row" :width="730">
				<uni-col>
					<label class="item-summary-col-lb">名称：</label><label>{{ info.GoodsName }}</label>
				</uni-col>
			</uni-row>
			<uni-row class="item-summary-row" :width="730">
				<uni-col>
					<label class="item-summary-col-lb">料号：</label><label>{{ info.GoodsNo }}</label>
				</uni-col>
			</uni-row>
			<uni-row class="item-summary-row" :width="730">
				<uni-col>
					<label class="item-summary-col-lb">供应商：</label><label>{{ info.Supplier }}</label>
				</uni-col>
			</uni-row>
			<uni-row class="item-summary-row" :width="730">
				<uni-col>
					<label
						class="item-summary-col-lb">生产日期：</label><label>{{ parseDateFromISOString(info.ProductDate) }}</label>
				</uni-col>
			</uni-row>
			<uni-row class="item-summary-row" :width="730">
				<uni-col>
					<label class="item-summary-col-lb">目标位置：</label><label
						class="target-position">{{ targetPostion }}</label>
				</uni-col>
			</uni-row>
		</view>
		<!-- 推荐 -->
		<view v-if="current === 1" class="tabPage">
			<uni-table border :loading='loading' emptyText="暂无更多数据">
				<uni-tr>
					<uni-th width="150" align="center">货位号</uni-th>
					<uni-th width="80" align="center">差异</uni-th>
				</uni-tr>
				<uni-tr v-for="(item, index) in recommendeds" :key="index">
					<uni-td align="center"> {{ item.LocationNo }} </uni-td>
					<uni-td align="center"> {{ item.Diff }} </uni-td>
				</uni-tr>
			</uni-table>
		</view>
	</view>
	<view class="tool">
		<uni-row>
			<uni-col :span="12">
				<button type="default" @click="handleClear" class="bottom-button">清除</button>
			</uni-col>
			<uni-col :span="12">
				<button type="primary" @click="handleMove" class="bottom-button">移库</button>
			</uni-col>
		</uni-row>
	</view>
	<Footer />
	<view>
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
				items: ['基本', '推荐'],
				current: 0,
				selectedRow: -1,
				loading: false,
				AllBox: null,
				AllLocation: null,
				sessionId: this.$store.getters.getSessionId,
				scanCode: '',
				currentItemNos: [],
				info: {},
				targetPostion: '',
				itemNos: [],
				recommendeds: [],
				isScanning: false // 扫描锁标志
			}
		},
		components: {
			Footer,
			scan,
			common
		},
		onLoad() {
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
			});
		},
		methods: {
			onClickItem(e) {
				if (this.current !== e.currentIndex) {
					this.current = e.currentIndex;
					this.selectedRow = -1;
				}
			},
			handleClear() {
				this.info = {};
				this.targetPostion = '';
				this.currentItemNos = [];
				this.recommendeds = [];
			},
			async handleMove() {
				if (this.currentItemNos === [] || this.currentItemNos.length <= 0) {
					this.$refs.common.messageToggle('warn', '没有物料');
					return;
				}
				if (this.targetPostion === '') {
					this.$refs.common.messageToggle('warn', '没有扫描目标库位!');
					return;
				}
				try {
					const params = {
						Key: this.sessionId,
						ItemNos: this.currentItemNos,
						LocationNo: this.targetPostion,
					};
					await postRequest(api.move, params);
					this.handleClear();
				} catch (err) {
					this.$refs.common.dialogToggle('error', err);
				}
			},
			async handleScan() {
				if (this.currentItemNos.length > 0 && this.currentItemNos.includes(this.scanCode)) {
					this.$refs.common.dialogToggle('warn', `不能扫描重复[${this.scanCode}]`);
					return;
				}
				if (this.AllBox.has(this.scanCode)) {
					this.$refs.common.messageToggle('warn', '不能扫描周转箱移库!');
					return;
				}
				// 扫描到了库位
				if (this.AllLocation.has(this.scanCode)) {
					// 读取库位中的物料
					if (this.currentItemNos === [] || this.currentItemNos.length <= 0) {
						try {
							const itemNos = await getRequest(api.locationItems,
								`?key=${this.sessionId}&LocationNo=${this.scanCode}`);
							if (itemNos !== null && itemNos.length > 0) {
								this.itemNos = itemNos;
								this.handleScanProduct();
							}
						} catch (err) {
							this.$refs.common.dialogToggle('error', err);
						}
						return;
					} else {
						uni.$audioManager.play('scan');
						this.targetPostion = this.scanCode;
						return;
					}
				} else {
					// 扫描到了物料
					this.itemNos = [this.scanCode];
					this.handleScanProduct();
					return;
				}
			},
			async handleScanProduct() {
				try {
					const item = await getRequest(api.getItem,
						`?key=${this.sessionId}&ItemNo=${this.itemNos[0]}`);
					if (item === null || item === '') {
						this.$refs.common.dialogToggle('warn', `物料不存在${this.itemNos[0]}`);
						return;
					}
					if (item.WarehouseNo !== this.$store.getters.getWarehouse) {
						this.$refs.common.messageToggle('warn', '物料不属于当前登录仓库');
						return;
					}
					uni.$audioManager.play('scan');
					this.info.LocationNo = item.LocationNo;
					this.info.Qty = item.Qty + ' ' + item.Unit;
					this.info.Unit = item.Unit;
					this.info.GoodsName = item.GoodsName;
					this.info.GoodsNo = item.GoodsNo;
					this.info.Supplier = `[${item.SupplierNo}] ${item.SupplierName}`;
					this.info.ProductDate = item.ProductDate;
					console.log(this.currentItemNos);
					console.log(this.itemNos)
					this.itemNos.forEach((item, index) => {
						if (this.currentItemNos.includes(item) === false) {
							this.currentItemNos.push(item);
						}
					});
					this.info.ItemNo = `[${this.currentItemNos.length}]${this.itemNos[0]}`;
					// 显示推荐
					this.recommendeds = [];
					const bestStrs = await getRequest(api.bestInLocation,
						`?key=${this.sessionId}&ItemNo=${this.itemNos[0]}`);
					if (bestStrs !== null && bestStrs.length > 0) {
						this.info.Best = bestStrs[0];
					}
					for (var i = 0; i < bestStrs.length; i++) {
						const d = bestStrs[i].split(',');
						const obj = {
							LocationNo: d[0],
							Diff: d[1]
						};
						this.recommendeds.push(obj);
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
		},
	}
</script>

<style>
	.main {
		padding: 15px;
		max-height: 88vh;
		overflow: auto;
	}

	.tabPage {
		padding: 15px;
	}

	.item-summary-row {
		height: 40px;
		line-height: 40px;
		width: 730px;
	}

	.special-lb {
		color: blue;
		font-weight: bold;
	}

	.target-position {
		background-color: #00C0C0;
		color: white;
		font-weight: bold;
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