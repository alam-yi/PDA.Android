<template>
	<view class="main">
		<uni-row class="product-summary-row" :width="730">
			<uni-col>
				<label class="product-summary-col-lb">条码：</label>
				<label class="special-lb">{{ info.ItemNo }}</label>
			</uni-col>
		</uni-row>
		<uni-row class="product-summary-row" :width="730">
			<uni-col>
				<label class="product-summary-col-lb">库位：</label>
				<label class="special-lb">{{ info.LocationNo }}</label>
			</uni-col>
		</uni-row>
		<uni-row class="product-summary-row" :width="730">
			<uni-col>
				<label class="product-summary-col-lb">推荐：</label><label>{{ info.Best }}</label>
			</uni-col>
		</uni-row>
		<uni-row class="product-summary-row" :width="730">
			<uni-col>
				<label
					class="product-summary-col-lb">数量：</label><label>{{ info.Qty }}</label>
			</uni-col>
		</uni-row>
		<uni-row class="product-summary-row" :width="730">
			<uni-col>
				<label class="product-summary-col-lb">名称：</label><label>{{ info.GoodsName }}</label>
			</uni-col>
		</uni-row>
		<uni-row class="product-summary-row" :width="730">
			<uni-col>
				<label class="product-summary-col-lb">料号：</label><label>{{ info.GoodsNo }}</label>
			</uni-col>
		</uni-row>
		<uni-row class="product-summary-row" :width="730">
			<uni-col>
				<label
					class="product-summary-col-lb">生产日期：</label><label>{{ parseDateFromISOString(info.ProductDate) }}</label>
			</uni-col>
		</uni-row>
		<uni-row class="product-summary-row" :width="730">
			<uni-col>
				<label class="product-summary-col-lb">目标位置：</label><label
					class="target-position">{{ targetPostion }}</label>
			</uni-col>
		</uni-row>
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
				AllBox: [],
				AllLocation: [],
				scanCode: '',
				currentProductNos: [],
				info: {},
				targetPostion: '',
				productNos: []
			}
		},
		components: {
			Footer,
			scan,
			common
		},
		onLoad() {
			this.AllBox = uni.getStorageSync('AllBox');
			this.AllLocation = uni.getStorageSync('AllLocation');
		},
		onShow: function() {
			uni.$off('scan'); // 每次进来先 移除全局自定义事件监听器
			uni.$on('scan', (res) => {
				console.log('扫码结果：', res.code);
				this.scanCode = res.code;
				this.handleScan();
			});
		},
		methods: {
			handleClear() {
				this.info = {};
				this.currentProductNos = [];
			},
			async handleMove() {
				if (this.currentProductNos === [] || this.currentProductNos.length <= 0) {
					this.$refs.common.messageToggle('warn', '没有物料');
					return;
				}
				if (this.targetPostion === '') {
					this.$refs.common.messageToggle('warn', '没有扫描目标位置!');
					return;
				}
				try {
					const params = {
						Key: this.$store.getters.getSessionId,
						ProductNos: this.currentProductNos,
						LocationNo: this.targetPostion,
					};
					await postRequest(api.productMove, params);
					this.handleClear();
				} catch (err) {
					this.$refs.common.dialogToggle('error', err);
				}
			},
			async handleScan() {
				if (this.AllBox.includes(this.scanCode)) {
					this.$refs.common.messageToggle('warn', '不能扫描周转箱移库!');
					return;
				}
				// 扫描到了库位
				if (this.AllLocation.includes(this.scanCode)) {
					// 读取库位中的物料
					if (this.currentProductNos === [] || this.currentProductNos.length <= 0) {
						try {
							const productNos = await getRequest(api.locationProducts,
								`?key=${this.$store.getters.getSessionId}&LocationNo=${this.scanCode}`);
							if (productNos !== null && productNos !== '') {
								this.productNos = productNos;
								this.handleScanProduct();
							}
						} catch (err) {
							this.$refs.common.dialogToggle('error', err);
							return;
						}
					} else {
						this.targetPostion = this.scanCode;
					}
				} else {
					// 扫描到了物料
					this.productNos = [this.scanCode];
					this.handleScanProduct();
				}
			},
			async handleScanProduct() {
				try {
					const product = await getRequest(api.getProduct,
						`?key=${this.$store.getters.getSessionId}&ProductNo=${this.productNos[0]}`);
					if (product === null || product === '') {
						this.$refs.common.dialogToggle('warn', `物料不存在${this.productNos[0]}`);
						return;
					}
					if (product.WarehouseNo !== this.$store.getters.getWarehouse) {
						this.$refs.common.messageToggle('warn', '物料不属于当前登录仓库');
						return;
					}
					this.info.LocationNo = product.LocationNo;
					this.info.Qty = product.Qty + ' ' + product.Unit;
					this.info.Unit = product.Unit;
					this.info.GoodsName = product.GoodsName;
					this.info.GoodsNo = product.GoodsNo;
					this.info.ProductDate = product.ProductDate;
					this.productNos.forEach((item, index) => {
						if (this.currentProductNos.includes(item) === false) {
							this.currentProductNos.push(item);
						}
					});
					this.info.ItemNo = `[${this.currentProductNos.length}]${this.productNos[0]}`;
					const bests = await getRequest(api.bestProductLocation,
						`?key=${this.$store.getters.getSessionId}&ProductNo=${product.ProductNo}`);
					this.info.Best = bests.join(',');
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
		padding: 20px;
		max-height: 80vh;
		overflow: auto;
	}

	.product-summary-row {
		height: 40px;
		line-height: 40px;
		width: 730px;
	}

	.special-lb {
		color: blue;
		font-weight: bold;
	}

	.target-position {
		color: red;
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