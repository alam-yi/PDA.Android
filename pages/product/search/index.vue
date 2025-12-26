<template>
	<view class="main">
		<uni-segmented-control :current="current" :values="items" style-type="button" @clickItem="onClickItem" />
		<!-- 概况 -->
		<view v-if="current === 0" class="tabPage">
			<view class="locationSmmary" v-if="this.showFlag === 'location'">
				<uni-row v-for="(item, index) in locationSummary" :key="index" class="location-summary-row"
					:width="730">
					<uni-col>
						<label>{{ item }}</label>
					</uni-col>
				</uni-row>
			</view>
			<view v-else-if="this.showFlag === 'product'">
				<uni-row class="product-summary-row" :width="730">
					<uni-col>
						<label class="product-summary-col-lb">序列号：</label><label>{{ productInfo.ProductNo }}</label>
					</uni-col>
				</uni-row>
				<uni-row class="product-summary-row" :width="730">
					<uni-col>
						<label class="product-summary-col-lb">物料号：</label><label>{{ productInfo.GoodsNo }}</label>
					</uni-col>
				</uni-row>
				<uni-row class="product-summary-row" :width="730">
					<uni-col>
						<label class="product-summary-col-lb">物料名称：</label><label>{{ productInfo.GoodsName }}</label>
					</uni-col>
				</uni-row>
				<uni-row class="product-summary-row" :width="730">
					<uni-col>
						<label
							class="product-summary-col-lb">数量：</label><label>{{ productInfo.Qty && productInfo.Unit ? productInfo.Qty + ' ' + productInfo.Unit : '' }}</label>
					</uni-col>
				</uni-row>
				<uni-row class="product-summary-row" :width="730">
					<uni-col>
						<label class="product-summary-col-lb">仓库号：</label><label>{{ productInfo.WarehouseNo }}</label>
					</uni-col>
				</uni-row>
				<uni-row class="product-summary-row" :width="730">
					<uni-col>
						<label class="product-summary-col-lb">库位号：</label><label>{{ productInfo.LocationNo }}</label>
					</uni-col>
				</uni-row>
				<uni-row class="product-summary-row" :width="730">
					<uni-col>
						<label class="product-summary-col-lb">包装编号：</label><label>{{ productInfo.PackNo }}</label>
					</uni-col>
				</uni-row>
				<uni-row class="product-summary-row" :width="730">
					<uni-col>
						<label
							class="product-summary-col-lb">生产日期：</label><label>{{ parseDateFromISOString(productInfo.ProductDate) }}</label>
					</uni-col>
				</uni-row>
				<uni-row class="product-summary-row" :width="730">
					<uni-col>
						<label
							class="product-summary-col-lb">是否冻结：</label><label>{{ productInfo.IsFreeze ? '是' : '否' }}</label>
					</uni-col>
				</uni-row>
				<uni-row class="product-summary-row" :width="730">
					<uni-col>
						<label
							class="product-summary-col-lb">状态：</label><label>{{ parseProductStatus(productInfo.Status) }}</label>
					</uni-col>
				</uni-row>
				<uni-row class="product-summary-row" :width="730">
					<uni-col>
						<label class="product-summary-col-lb">锁定单号：</label><label>{{ productInfo.LockTicketNo }}</label>
					</uni-col>
				</uni-row>
			</view>
		</view>
		<!-- 物料列 -->
		<view v-if="current === 1" class="tabPage">
			<view class="locationDetail" v-if="this.showFlag === 'location'">
				<view>
					<uni-table border stripe :loading='loading' emptyText="暂无更多数据">
						<uni-tr>
							<uni-th width="170" align="center">序列号</uni-th>
							<uni-th width="150" align="center">物料号</uni-th>
							<uni-th width="70" align="center">数量</uni-th>
							<uni-th width="100" align="center">生产日期</uni-th>
							<uni-th width="300" align="center">物料名称</uni-th>
						</uni-tr>
						<uni-tr v-for="(item, index) in displayedLocationList" :key="index">
							<uni-td v-for="(v, i) in item" :key="i" align="center"> {{ v }} </uni-td>
						</uni-tr>
					</uni-table>
					<!-- 加载更多 -->
					<view v-if="hasMoreLocationData" class="load-more" @click="loadMoreLocation">
						<text>加载更多</text>
					</view>
				</view>
			</view>
			<view class="itemDetail" v-else-if="this.showFlag === 'product'">
				<view>
					<uni-table border stripe :loading='loading' emptyText="暂无更多数据">
						<uni-tr>
							<uni-th width="170" align="center">序列号</uni-th>
							<uni-th width="70" align="center">数量</uni-th>
							<uni-th width="120" align="center">库位</uni-th>
							<uni-th width="100" align="center">生产日期</uni-th>
							<uni-th width="50" align="center">冻结</uni-th>
						</uni-tr>
						<uni-tr v-for="(item, index) in displayedProductList" :key="index">
							<uni-td v-for="(v, i) in item" :key="i" align="center"> {{ v }} </uni-td>
						</uni-tr>
					</uni-table>
					<!-- 加载更多 -->
					<view v-if="hasMoreProductData" class="load-more" @click="loadMoreProduct">
						<text>加载更多</text>
					</view>
				</view>
			</view>
			<view class="itemColumnCount">
				<uni-row :width="730">
					<uni-col :span="9" :offset="3">
						<label>件数：</label>
						<label>{{ count }}</label>
					</uni-col>
					<uni-col :span="9" :offset="3">
						<label>总数：</label>
						<label>{{ qty }}</label>
					</uni-col>
				</uni-row>
			</view>
		</view>
		<!-- 输入打印 -->
		<view v-if="current === 2" class="tabPage"><text class="content-text">功能开发中...</text></view>
		<!-- 修改品号 -->
		<view v-if="current === 3" class="tabPage">
			<uni-row :width="730">
				<uni-col>
					<label class="edit-num-col-d">序列号：</label>
					<uni-easyinput class="edit-num-col-d" v-model="serialNumber" placeholder="请输入序列号" />
				</uni-col>
			</uni-row>
			<uni-row :width="730">
				<uni-col>
					<label class="edit-num-col-d">新品号：</label>
					<uni-easyinput class="edit-num-col-d" v-model="newNumber" placeholder="请输入新品号" />
				</uni-col>
			</uni-row>
			<uni-row :width="730" style="margin-top:20px;">
				<button type="primary" @click="modifyNum">修改</button>
			</uni-row>
		</view>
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
	import {
		Enums
	} from '@/common/enums.js';
	import scan from '@/uni_modules/xw-scan/components/xw-scan/xw-scan.vue'
	import common from '@/components/common.vue';
	import Footer from '../../footer.vue';

	export default {
		data() {
			return {
				items: ['概况', '物料列', '输入打印', '修改品号'],
				current: 0,
				infoDialogContent: '',
				count: 0,
				qty: 0,
				AllLocation: [], // 全局库位缓存
				locationSummary: [],
				showFlag: '',
				locationList: [],
				displayedLocationList: [], // 当前显示的数据
				productInfo: {},
				productList: [],
				displayedProductList: [], // 当前显示的数据
				currentIndex: 0,
				chunkSize: 10, // 每次加载10条
				loading: false,
				serialNumber: '',
				newNumber: '',
			}
		},
		components: {
			Footer,
			scan,
			common
		},
		onLoad() {
			this.AllLocation = uni.getStorageSync('AllLocation');
		},
		beforeDestroy() {
			uni.$off('scan');
		},
		onShow: function() {
			uni.$off('scan'); // 每次进来先 移除全局自定义事件监听器
			uni.$on('scan', (res) => {
				console.log('扫码结果：', res.code);
				this.showLoading();
				this.showData(res.code);
				this.hideLoading();
			})
		},
		computed: {
			hasMoreLocationData() {
				return this.currentIndex < this.locationList.length;
			},
			hasMoreProductData() {
				return this.currentIndex < this.productList.length;
			}
		},
		methods: {
			onClickItem(e) {
				if (this.current !== e.currentIndex) {
					this.current = e.currentIndex;
					this.currentIndex = 0;
				}
			},
			showData(bar) {
				this.clearData();
				if (this.AllLocation.indexOf(bar) >= 0 || bar.toUpperCase().startsWith('SWPK') || bar.toUpperCase()
					.startsWith('XSWPK')) {
					// 扫描到的是库位或包装箱
					this.scanLocationOrPack(bar);
				} else {
					this.scanItem(bar);
				}
				if (bar.toUpperCase().startsWith('PK-SW')) {
					this.serialNumber = bar;
				}
			},
			async scanLocationOrPack(code) {
				this.loading = true;
				try {
					const d = await getRequest(api.getLocationProduct,
						`?key=${this.$store.getters.getSessionId}&LocationNo=${code}`);
					if (d === null || d === '') {
						this.$refs.common.messageToggle('warn', '暂无库位信息');
					}
					// 创建临时变量存储数据
					const tempLocationList = [];
					const tempLocationSummary = [];
					let tempCount = 0;
					let tempQty = 0;
					// 先处理所有数据到临时变量
					for (var i = 0; i < d.length; i++) {
					    var item = d[i].split(',');
					    if (item.length == 2) {
					        tempLocationSummary.push(`${item[0]}${item[1]}`);
					    } else {
					        tempLocationList.push(item);
					        tempCount++;
					        tempQty += parseFloat(item[2]);
					    }
					}
					// 一次性赋值给响应式数据
					this.locationList = Object.freeze(tempLocationList);
					this.locationSummary = Object.freeze(tempLocationSummary);
					this.count = tempCount;
					this.qty = tempQty;
					// 初始加载第一批数据
					this.currentIndex = 0;
					this.displayedLocationList = [];
					this.loadMoreLocation();
					// 打印包装箱功能开发中
					this.showFlag = 'location';
				} catch (err) {
					this.$refs.common.dialogToggle('error', err);
				}
				this.loading = false;
			},
			async scanItem(code) {
				this.loading = true;
				try {
					// 概况
					const product = await getRequest(api.getProduct,
						`?key=${this.$store.getters.getSessionId}&ProductNo=${code}`);
					if (product === null || product === '') {
						this.$refs.common.messageToggle('warn', '暂无成品信息');
					}
					this.productInfo = product;
					console.info(this.productInfo);
					// 物料列
					const data = await getRequest(api.getProductList,
						`?key=${this.$store.getters.getSessionId}&GoodsNo=${this.productInfo.GoodsNo}`);
					if (data === null || data === '' || data.length < 1) {
						this.$refs.common.messageToggle('warn', '暂无物料关联的成品信息');
					}					
					// 先处理数据，不直接推送到响应式数组
					const tempProductList = [];
					let count = 0;
					let qty = 0;
					
					for (var i = 0; i < data.length; i++) {
						var obj = data[i].split(',');
						tempProductList.push(obj);
						count++;
						qty += parseFloat(obj[1]);
					}
					
					// 一次性赋值，避免多次响应式更新
					this.productList = Object.freeze(tempProductList);
					this.count = count;
					this.qty = qty;
					// 初始加载第一批数据
					this.currentIndex = 0;
					this.displayedProductList = [];
					this.loadMoreProduct();
					// 打印成品todo
					this.showFlag = 'product';
				} catch (err) {
					this.$refs.common.dialogToggle('error', err);
				}
				this.loading = false;
			},
			modifyNum() {
				if (this.serialNumber === '') {
					this.$refs.common.messageToggle('warn', '请输入序列号');
					return;
				}
				if (this.newNumber === '') {
					this.$refs.common.messageToggle('warn', '请输入新品号');
					return;
				}
				this.infoDialogContent = '确认修改品号吗？';
				this.$refs.infoDialog.open();
			},
			async dialogConfirm() {
				this.showLoading();
				try {
					await getRequest(api.updateGoodsNo,
						`?key=${this.$store.getters.getSessionId}&productNo=${this.serialNumber}&newGoodsNo=${this.newNumber}`
					);
					this.$refs.common.messageToggle('success', '修改成功！');
					this.showData(this.serialNumber);
				} catch (err) {
					this.$refs.common.dialogToggle('error', err);
				}
				this.hideLoading();
			},
			loadMoreLocation() {
				try {
					const nextChunk = this.locationList.slice(
						this.currentIndex,
						this.currentIndex + this.chunkSize
					);
					console.log(nextChunk)
					this.displayedLocationList = [...this.displayedLocationList, ...nextChunk];
					this.currentIndex += this.chunkSize;
				} catch (err) {
					console.log(err)
				}
			},
			loadMoreProduct() {
				try {
					const nextChunk = this.productList.slice(
						this.currentIndex,
						this.currentIndex + this.chunkSize
					);
					this.displayedProductList = [...this.displayedProductList, ...nextChunk];
					this.currentIndex += this.chunkSize;
				} catch (err) {
					console.log(err)
				}
			},
			clearData() {
				this.showFlag = '';
				this.count = 0;
				this.qty = 0;
				this.locationSummary = [];
				this.locationList = [];
				this.productInfo = {};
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
			parseProductStatus(status) {
				switch (status) {
					case Enums.ProductStatus_TobeStocking:
						return Enums.ProductStatus_Val_TobeStocking;
					case Enums.ProductStatus_InStock:
						return Enums.ProductStatus_Val_InStock;
					case Enums.ProductStatus_OutStock:
						return Enums.ProductStatus_Val_OutStock;
					case Enums.ProductStatus_DistributedTransferInComplete:
						return Enums.ProductStatus_Val_DistributedTransferInComplete;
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
		padding: 15px;
		max-height: 88vh;
		overflow: auto;
	}

	.tabPage {
		padding: 15px;
	}

	.location-summary-row,
	.product-summary-row {
		height: 40px;
		line-height: 40px;
	}

	.product-summary-col-lb {
		font-weight: bold;
	}

	.itemColumnCount {
		margin-top: auto;
		width: 100%;
		position: fixed;
		bottom: 20px;
		left: 0;
		right: 0;
		height: 45px;
		line-height: 45px;
		background-color: #D3D3D3;
	}

	.edit-num-col-d {
		padding: 10px 0;
	}
	
	.load-more {
		padding: 20rpx;
		text-align: center;
		background-color: #f5f5f5;
		color: #007AFF;
	}
</style>