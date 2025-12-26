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
			<view class="itemSummary" v-else-if="this.showFlag === 'item'">
				<uni-row class="item-summary-row" :width="730">
					<uni-col>
						<label class="item_summary-col-lb">序列号：</label><label>{{ itemInfo.ItemNo }}</label>
					</uni-col>
				</uni-row>
				<uni-row class="item-summary-row" :width="730">
					<uni-col>
						<label class="item_summary-col-lb">物料号：</label><label>{{ itemInfo.GoodsNo }}</label>
					</uni-col>
				</uni-row>
				<uni-row class="item-summary-row" :width="730">
					<uni-col>
						<label class="item_summary-col-lb">物料名称：</label><label>{{ itemInfo.GoodsName }}</label>
					</uni-col>
				</uni-row>
				<uni-row class="item-summary-row" :width="730">
					<uni-col>
						<label
							class="item_summary-col-lb">数量：</label><label>{{ itemInfo.Qty && itemInfo.Unit ? itemInfo.Qty + ' ' + itemInfo.Unit : '' }}</label>
					</uni-col>
				</uni-row>
				<uni-row class="item-summary-row" :width="730">
					<uni-col>
						<label class="item_summary-col-lb">仓库号：</label><label>{{ itemInfo.WarehouseNo }}</label>
					</uni-col>
				</uni-row>
				<uni-row class="item-summary-row" :width="730">
					<uni-col>
						<label class="item_summary-col-lb">库位号：</label><label>{{ itemInfo.LocationNo }}</label>
					</uni-col>
				</uni-row>
				<uni-row class="item-summary-row" :width="730">
					<uni-col>
						<label
							class="item_summary-col-lb">生产日期：</label><label>{{ parseDateFromISOString(itemInfo.ProductDate) }}</label>
					</uni-col>
				</uni-row>
				<uni-row class="item-summary-row" :width="730">
					<uni-col>
						<label
							class="item_summary-col-lb">是否冻结：</label><label>{{ itemInfo.IsFreeze ? '是' : '否' }}</label>
					</uni-col>
				</uni-row>
				<uni-row class="item-summary-row" :width="730">
					<uni-col>
						<label
							class="item_summary-col-lb">状态：</label><label>{{ parseItemStatus(itemInfo.Status) }}</label>
					</uni-col>
				</uni-row>
				<uni-row class="item-summary-row" :width="730">
					<uni-col>
						<label
							class="item_summary-col-lb">IQC状态：</label><label>{{ parseIqcStatus(itemInfo.IqcStatus) }}</label>
					</uni-col>
				</uni-row>
				<uni-row class="item-summary-row" :width="730">
					<uni-col>
						<label class="item_summary-col-lb">收货单号：</label><label>{{ itemInfo.TakeTicketNo }}</label>
					</uni-col>
				</uni-row>
				<uni-row class="item-summary-row" :width="730">
					<uni-col>
						<label class="item_summary-col-lb">锁定单号：</label><label>{{ itemInfo.LockTicketNo }}</label>
					</uni-col>
				</uni-row>
				<uni-row class="item-summary-row" :width="730">
					<uni-col>
						<label
							class="item_summary-col-lb">供应商：</label><label>{{ `[${itemInfo.SupplierNo}]${itemInfo.SupplierName}` }}</label>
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
							<uni-th width="150" align="center">序列号</uni-th>
							<uni-th width="150" align="center">物料号</uni-th>
							<uni-th width="70" align="center">数量</uni-th>
							<uni-th width="100" align="center">生产日期</uni-th>
							<uni-th width="250" align="center">物料名称</uni-th>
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
			<view class="itemDetail" v-else-if="this.showFlag === 'item'">
				<view>
					<uni-table border stripe :loading='loading' emptyText="暂无更多数据">
						<uni-tr>
							<uni-th width="150" align="center">序列号</uni-th>
							<uni-th width="70" align="center">数量</uni-th>
							<uni-th width="120" align="center">库位</uni-th>
							<uni-th width="100" align="center">生产日期</uni-th>
							<uni-th width="50" align="center">冻结</uni-th>
						</uni-tr>
						<uni-tr v-for="(item, index) in displayedItemList" :key="index">
							<uni-td v-for="(v, i) in item" :key="i" align="center"> {{ v }} </uni-td>
						</uni-tr>
					</uni-table>
					<!-- 加载更多 -->
					<view v-if="hasMoreItemData" class="load-more" @click="loadMoreItem">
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
	import {
		Enums
	} from '@/common/enums.js';
	import scan from '@/uni_modules/xw-scan/components/xw-scan/xw-scan.vue'
	import common from '@/components/common.vue';
	import Footer from '../../footer.vue';

	export default {
		data() {
			return {
				items: ['概况', '物料列', '输入打印'],
				current: 0,
				count: 0,
				qty: 0,
				AllLocation: [], // 全局库位缓存
				locationSummary: [],
				showFlag: '',
				locationList: [],
				displayedLocationList: [], // 当前显示的数据
				itemInfo: {},
				itemList: [],
				displayedItemList: [], // 当前显示的数据
				currentIndex: 0,
				chunkSize: 10, // 每次加载10条
				loading: false,
				isScanning: false // 扫描锁标志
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
				// 如果正在执行扫描处理，则忽略新的扫描事件
				if (this.isScanning) {
					return;
				}
				// 加锁
				this.isScanning = true;

				console.log('扫码结果：', res.code);
				this.showLoading();
				this.clearData();

				Promise.resolve()
					.then(() => {
						if (this.AllLocation.indexOf(res.code) >= 0) {
							return this.scanLocation(res.code);
						} else {
							return this.scanItem(res.code);
						}
					})
					.finally(() => {
						this.isScanning = false;
						this.hideLoading();
					});
			})
		},
		computed: {
			hasMoreLocationData() {
				return this.currentIndex < this.locationList.length;
			},
			hasMoreItemData() {
				return this.currentIndex < this.itemList.length;
			}
		},
		methods: {
			onClickItem(e) {
				if (this.current !== e.currentIndex) {
					this.current = e.currentIndex
				}
			},
			async scanLocation(code) {
				this.loading = true;
				try {
					const d = await getRequest(api.getLocation,
						`?key=${this.$store.getters.getSessionId}&LocationNo=${code}`);
					if (d === null || d === '') {
						this.$refs.common.messageToggle('warn', '暂无库位信息');
						return;
					}
					uni.$audioManager.play('scan');
					
					// 创建临时变量存储数据
					const tempLocationList = [];
					const tempLocationSummary = [];
					let tempCount = 0;
					let tempQty = 0;
					// 先处理所有数据到临时变量
					for (var i = 0; i < d.length; i++) {
					    var item = d[i].split('@');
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
					const item = await getRequest(api.getItem,
						`?key=${this.$store.getters.getSessionId}&ItemNo=${code}`);
					if (item === null || item === '') {
						this.$refs.common.messageToggle('error', '数据异常，无法获取来料信息');
					}
					this.itemInfo = item;
					// 物料列
					const itemList = await getRequest(api.getItemList,
						`?key=${this.$store.getters.getSessionId}&GoodsNo=${this.itemInfo.GoodsNo}`);
					if (itemList === null || itemList === '' || itemList.length < 1) {
						this.$refs.common.messageToggle('warn', '暂无物料关联的来料信息');
					}
					uni.$audioManager.play('scan');
					// 先处理数据，不直接推送到响应式数组
					const tempItemList = [];
					let count = 0;
					let qty = 0;

					for (var i = 0; i < itemList.length; i++) {
						var obj = itemList[i].split(',');
						tempItemList.push(obj);
						count++;
						qty += parseFloat(obj[1]);
					}

					// 一次性赋值，避免多次响应式更新
					this.itemList = Object.freeze(tempItemList);
					this.count = count;
					this.qty = qty;
					// 初始加载第一批数据
					this.currentIndex = 0;
					this.displayedItemList = [];
					this.loadMoreItem();

					this.showFlag = 'item';
				} catch (err) {
					this.$refs.common.dialogToggle('error', err);
				}
				this.loading = false;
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
			loadMoreItem() {
				try {
					const nextChunk = this.itemList.slice(
						this.currentIndex,
						this.currentIndex + this.chunkSize
					);
					this.displayedItemList = [...this.displayedItemList, ...nextChunk];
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
				this.itemInfo = {};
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
			parseItemStatus(status) {
				switch (status) {
					case Enums.ItemStatus_NoInvalid:
						return Enums.ItemStatus_Val_NoInvalid;
					case Enums.ItemStatus_TobeStocking:
						return Enums.ItemStatus_Val_TobeStocking;
					case Enums.ItemStatus_InStock:
						return Enums.ItemStatus_Val_InStock;
					case Enums.ItemStatus_OutStock:
						return Enums.ItemStatus_Val_OutStock;
					case Enums.ItemStatus_TobeCheck:
						return Enums.ItemStatus_Val_TobeCheck;
					case Enums.ItemStatus_DistributedTransferInComplete:
						return Enums.ItemStatus_Val_DistributedTransferInComplete;
					default:
						return '';
				}
			},
			parseIqcStatus(status) {
				switch (status) {
					case Enums.IqcStatus_NoCheck:
						return Enums.IqcStatus_Val_NoCheck;
					case Enums.IqcStatus_Pass:
						return Enums.IqcStatus_Val_Pass;
					case Enums.IqcStatus_NotPass:
						return Enums.IqcStatus_Val_NotPass;
					case Enums.IqcStatus_SpecialPurchase:
						return Enums.IqcStatus_Val_SpecialPurchase;
					case Enums.IqcStatus_SelectUse:
						return Enums.IqcStatus_Val_SelectUse;
					case Enums.IqcStatus_Processing:
						return Enums.IqcStatus_Val_Processing;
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
	.item-summary-row {
		height: 40px;
		line-height: 40px;
	}

	.item_summary-col-lb {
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

	.load-more {
		padding: 20rpx;
		text-align: center;
		background-color: #f5f5f5;
		color: #007AFF;
	}
</style>