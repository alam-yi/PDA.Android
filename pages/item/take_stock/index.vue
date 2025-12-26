<template>
	<view class="main">
		<uni-row style="height: 40px;">
			<uni-col :span="16" style="height: 30px;line-height: 30px;">库位：<label
					:class="locationNoClass">{{ locationNo }}</label></uni-col>
			<uni-col :span="8">
				<checkbox :checked="checked" />自动开始
			</uni-col>
		</uni-row>
		<uni-segmented-control :current="current" :values="items" style-type="button" @clickItem="onClickItem" />
		<!-- 已盘 -->
		<view v-if="current === 0" class="tabPage">
			<uni-table border :loading='loading' emptyText="暂无更多数据">
				<uni-tr>
					<uni-th width="150" align="center">序列号</uni-th>
					<uni-th width="150" align="center">物料号</uni-th>
					<uni-th width="70" align="center">数量</uni-th>
				</uni-tr>
				<uni-tr v-for="(item, index) in counteds" :key="index"
					:style="{ backgroundColor: item.backgroundColor }">
					<uni-td align="center" :style="{ color: item.color }"> {{ item.ItemNo }} </uni-td>
					<uni-td align="center" :style="{ color: item.color }"> {{ item.GoodsNo }} </uni-td>
					<uni-td align="center" :style="{ color: item.color }"> {{ item.Qty }} </uni-td>
				</uni-tr>
			</uni-table>
		</view>
		<!-- 未盘 -->
		<view v-if="current === 1" class="tabPage">
			<uni-table border :loading='loading' emptyText="暂无更多数据">
				<uni-tr>
					<uni-th width="150" align="center">序列号</uni-th>
					<uni-th width="150" align="center">物料号</uni-th>
					<uni-th width="70" align="center">数量</uni-th>
				</uni-tr>
				<uni-tr v-for="(item, index) in unCounteds" :key="index">
					<uni-td align="center"> {{ item.ItemNo }} </uni-td>
					<uni-td align="center"> {{ item.GoodsNo }} </uni-td>
					<uni-td align="center"> {{ item.Qty }} </uni-td>
				</uni-tr>
			</uni-table>
		</view>
	</view>
	<view class="tool">
		<uni-row>
			<uni-col :span="8">
				<button type="default" @click="handleLocation" class="bottom-button">库位</button>
			</uni-col>
			<uni-col :span="8">
				<button type="warn" @click="handleDelLocation" class="bottom-button">删库位</button>
			</uni-col>
			<uni-col :span="8">
				<button type="primary" @click="handleSubmit" class="bottom-button">提交</button>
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
		<!-- 第二个弹窗（用于处理弹出提示窗并点击同意/关闭后再次弹窗） -->
		<uni-popup ref="infoDialog2" type="dialog">
			<uni-popup-dialog type="info" cancelText="关闭" confirmText="同意" title="通知" :content="infoDialogContent2"
				@confirm="dialogConfirm2"></uni-popup-dialog>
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
				sessionId: this.$store.getters.getSessionId,
				infoDialogContent: '',
				infoDialogContent2: '',
				dialogFlag: '',
				AllLocation: null,
				scanCode: '',
				locationNo: '',
				locationNoClass: '',
				checked: true,
				items: ['已盘', '未盘'],
				current: 0,
				selectedRow: -1,
				loading: false,
				counteds: [],
				unCounteds: [],
				currentInventory: {},
				currentInventoryLocation: {},
				scanList: [],
				inventoryLocation: {},
				item: {},
				isScanning: false // 扫描锁标志
			}
		},
		components: {
			Footer,
			scan,
			common
		},
		onLoad(option) {
			let data = decodeURIComponent(option.data);
			try {
				this.currentInventory = JSON.parse(data);
			} catch (e) {
				this.$refs.common.messageToggle('error', '解析查询参数出错');
				return;
			}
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
						if (this.AllLocation.has(res.code)) {
							uni.$audioManager.play('scan');
							//扫描到了货位
							this.changeLocation();
						} else {
							this.scanItem();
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
					this.selectedRow = -1;
				}
			},
			handleLocation() {
				uni.navigateTo({
					url: `/pages/item/take_stock/location?ticketNo=${this.currentInventory.TicketNo}`
				});
			},
			handleDelLocation() {
				if (Object.keys(this.currentInventoryLocation).length <= 0) {
					this.$refs.common.messageToggle('warn', '没有盘点库位');
					return;
				}
				if (this.currentInventoryLocation.Status === Enums.InventoryLocationStatus_EndCounted) {
					this.$refs.common.messageToggle('warn', '不能删除盘点结束的盘点单');
					return;
				}
				this.dialogFlag = 'delLocation';
				this.infoDialogContent = '确定要删除该库位的盘点记录?删除后需要重新盘点!';
				this.$refs.infoDialog.open();
			},
			handleSubmit() {
				if (Object.keys(this.currentInventoryLocation).length <= 0) {
					this.$refs.common.messageToggle('warn', '没有扫描库位');
					return;
				}
				console.info(this.currentInventoryLocation)
				if (this.currentInventoryLocation.Status !== Enums.InventoryLocationStatus_Counting) {
					this.$refs.common.messageToggle('warn', '该库位已盘');
					return;
				}
				uni.$audioManager.play('warning');
				if (this.unCounteds.length > 0) {
					this.dialogFlag = 'submit';
					this.infoDialogContent = '确定要提交吗?库位还没有盘点完成,提交后将无法撤回,且未盘的物料作盘亏处理';
					this.$refs.infoDialog.open();
				} else {
					this.dialogFlag = 'submitAgain';
					this.infoDialogContent2 = '确定要提交该库位的盘点结果吗?';
					this.$refs.infoDialog2.open();
				}
			},
			async scanItem() {
				if (Object.keys(this.currentInventoryLocation).length <= 0) {
					this.$refs.common.messageToggle('warn', '没有扫描库位');
					return;
				}
				if (this.currentInventoryLocation.Status === Enums.InventoryLocationStatus_EndCounted) {
					this.$refs.common.messageToggle('warn', '库位盘点已结束');
					return;
				}
				try {
					this.item = await getRequest(api.getItem,
						`?key=${this.sessionId}&ItemNo=${this.scanCode}`);
					if (this.item.LocationNo !== this.currentInventoryLocation.LocationNo) {
						uni.$audioManager.play('warning');
						this.dialogFlag = 'surplus';
						this.infoDialogContent = `物料当前库位【${this.item.LocationNo}】,是否盘盈处理?`;
						this.$refs.infoDialog.open();
					} else {
						await getRequest(api.inventory,
							`?key=${this.sessionId}&TicketNo=${this.currentInventory.TicketNo}&LocationNo=${this.currentInventoryLocation.LocationNo}&ItemNo=${this.item.ItemNo}`
						);
						uni.$audioManager.play('scan');
						this.loadLocationData();
					}
				} catch (err) {
					this.$refs.common.dialogToggle('error', err);
				}
			},
			async loadLocationData() {
				this.clear();
				this.currentInventoryLocation = this.inventoryLocation;
				try {
					this.scanList = await getRequest(api.listItemInventoryScan,
						`?key=${this.sessionId}&TicketNo=${this.currentInventory.TicketNo}&LocationNo=${this.inventoryLocation.LocationNo}`
					);
					this.locationNo = this.inventoryLocation.LocationNo;
					this.locationNoClass = this.inventoryLocation.Status === Enums.InventoryLocationStatus_EndCounted ?
						'blue' : 'green';

					let done = 0;
					let unDone = 0;
					let doneCount = 0;
					let unDoneCount = 0;
					for (var i = 0; i < this.scanList.length; i++) {
						const d = this.scanList[i];
						if (d.Status === Enums.InventoryStatus_NoDisk) {
							unDone += parseInt(d.Qty);
							unDoneCount++;
							this.unCounteds.push(d);
						} else {
							done += parseInt(d.Qty);
							doneCount++;
							let obj = d;
							if (d.Status === Enums.InventoryStatus_Surplus) {
								obj.backgroundColor = 'red';
								obj.color = 'white';
							}
							this.counteds.push(obj);
						}
						this.items = [`已盘（${done}/${doneCount}）`, `未盘（${unDone}/${unDoneCount}）`];
					}
				} catch (err) {
					this.$refs.common.dialogToggle('error', err);
				}
			},
			changeLocation() {
				if (Object.keys(this.currentInventoryLocation).length > 0 && this.currentInventoryLocation.LocationNo ===
					this.scanCode) {
					//扫描到现有库位
					return;
				}
				console.info(this.currentInventoryLocation)
				if (Object.keys(this.currentInventoryLocation).length > 0 && this.currentInventoryLocation.Status === Enums
					.InventoryLocationStatus_Counting) {
					uni.$audioManager.play('warning');
					this.dialogFlag = 'switchLocation';
					this.infoDialogContent = '当前库位还没有盘点完成,是否切换到其他库位?';
					this.$refs.infoDialog.open();
				}
				this.switchLocation();
			},
			async switchLocation() {
				this.inventoryLocation = await getRequest(api.getInventoryLocation,
					`?key=${this.sessionId}&TicketNo=${this.currentInventory.TicketNo}&LocationNo=${this.scanCode}`
				);
				if (Object.keys(this.inventoryLocation).length <= 0) {
					this.$refs.common.dialogToggle('warn', `库位【${this.scanCode}】不在盘点计划中`);
					return;
				}
				if (this.inventoryLocation.Status === Enums.InventoryLocationStatus_Uncounted) {
					if (this.checked) {
						await getRequest(api.addLocation,
							`?key=${this.sessionId}&TicketNo=${this.currentInventory.TicketNo}&LocationNo=${this.inventoryLocation.LocationNo}`
						);
						this.inventoryLocation = await getRequest(api.getInventoryLocation,
							`?key=${this.sessionId}&TicketNo=${this.currentInventory.TicketNo}&LocationNo=${this.scanCode}`
						);
						this.loadLocationData();
					} else {
						uni.$audioManager.play('warning');
						this.dialogFlag = 'takeStock';
						this.infoDialogContent2 = '该库位未盘点,是否现在盘点?';
						this.$refs.infoDialog2.open();
					}
					return;
				}
				this.loadLocationData();
			},
			async dialogConfirm() {
				try {
					if (this.dialogFlag === 'switchLocation') {
						this.switchLocation();
					} else if (this.dialogFlag === 'surplus') {
						await getRequest(api.inventory,
							`?key=${this.sessionId}&TicketNo=${this.currentInventory.TicketNo}&LocationNo=${this.currentInventoryLocation.LocationNo}&ItemNo=${this.item.ItemNo}`
						);
						this.loadLocationData();
					} else if (this.dialogFlag === 'delLocation') {
						await getRequest(api.delInventoryLocation,
							`?key=${this.sessionId}&TicketNo=${this.currentInventory.TicketNo}&LocationNo=${this.currentInventoryLocation.LocationNo}`
						);
						this.clear();
					} else if (this.dialogFlag === 'submit') {
						this.dialogFlag = 'submitAgain';
						this.infoDialogContent2 = '确定要提交该库位的盘点结果吗?';
						this.$refs.infoDialog2.open();
					}
				} catch (err) {
					this.$refs.common.dialogToggle('error', err);
				}
			},
			async dialogConfirm2() {
				try {
					if (this.dialogFlag === 'takeStock') {
						await getRequest(api.addLocation,
							`?key=${this.sessionId}&TicketNo=${this.currentInventory.TicketNo}&LocationNo=${this.inventoryLocation.LocationNo}`
						);
						this.inventoryLocation = await getRequest(api.getInventoryLocation,
							`?key=${this.sessionId}&TicketNo=${this.currentInventory.TicketNo}&LocationNo=${this.scanCode}`
						);
						this.loadLocationData();
					} else if (this.dialogFlag === 'submitAgain') {
						await getRequest(api.confirmInventoryLocation,
							`?key=${this.sessionId}&TicketNo=${this.currentInventory.TicketNo}&LocationNo=${this.currentInventoryLocation.LocationNo}`
						);
						this.clear();
					}
				} catch (err) {
					this.$refs.common.dialogToggle('error', err);
				}
			},
			clear() {
				this.currentInventoryLocation = {};
				this.scanList = [];
				this.locationNo = '';
				this.locationNoClass = '';
				this.counteds = [];
				this.unCounteds = [];
				this.items = ['已盘（0/0）', '未盘（0/0）'];
			},
		},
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

	.green {
		background-color: green;
		color: white;
	}

	.blue {
		background-color: blue;
		color: white;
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