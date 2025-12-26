<template>
	<view class="table-container">
		<uni-table border :loading='loading' emptyText="暂无更多数据">
			<uni-tr>
				<uni-th width="130" align="center">单号</uni-th>
				<uni-th width="70" align="center">总数</uni-th>
				<uni-th width="70" align="center">已收</uni-th>
				<uni-th width="90" align="center">供应商</uni-th>
				<uni-th width="160" align="center">时间</uni-th>
			</uni-tr>
			<uni-tr v-for="(item, index) in takeList" :key="index" :class="{ 'highlight': isSelected(index) }"
				@click="selectRow(index)">
				<uni-td align="center"> {{ item.TicketNo }} </uni-td>
				<uni-td align="center"> {{ item.TotalQty }} </uni-td>
				<uni-td align="center"> {{ item.TakeQty }} </uni-td>
				<uni-td align="center"> {{ item.SupplierNo }} </uni-td>
				<uni-td align="center"> {{ parseDateFromISOString(item.AddTime) }} </uni-td>
			</uni-tr>
		</uni-table>
	</view>
	<view class="tool">
		<uni-row>
			<uni-col :span="8">
				<button type="default" @click="handleRefresh" class="bottom-button">刷新</button>
			</uni-col>
			<uni-col :span="8">
				<button type="primary" @click="handleAudit" class="bottom-button">审核</button>
			</uni-col>
			<uni-col :span="8">
				<button type="warn" @click="jumpToReceive" class="bottom-button">收货</button>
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
	import Footer from '../../footer.vue';

	export default {
		data() {
			return {
				sessionId: this.$store.getters.getSessionId,
				loading: false,
				takeList: [],
				selectedRow: -1,
				infoDialogContent: '',
				scanCode: '',
				dialogFlag: '',
			}
		},
		components: {
			Footer,
			scan,
			common
		},
		onLoad() {
			this.getListTake();
		},
		onShow: function() {
			uni.$on('refresh-take-list', this.getListTake());

			uni.$off('scan'); // 每次进来先 移除全局自定义事件监听器
			uni.$on('scan', (res) => {
				console.log('扫码结果：', res.code);
				uni.$audioManager.play('warning');
				this.scanCode = res.code;
				this.dialogFlag = 'create';
				this.infoDialogContent = `[${this.scanCode}]是否创建收货单`;
				this.$refs.infoDialog.open();
			})
		},
		// onPullDownRefresh() {
		// 	this.getListTake();
		// 	uni.stopPullDownRefresh();
		// },
		methods: {
			async getListTake() {
				this.loading = true;
				try {
					var data = await getRequest(api.listTake, `?key=${this.sessionId}`);
					if (data === null || data === '') {
						this.$refs.common.messageToggle('error', '加载失败，无法获取收货数据');
						return;
					}
					this.takeList = data;
				} catch (err) {
					this.$refs.common.dialogToggle('error', err);
				}
				this.loading = false;
			},
			handleRefresh() {
				this.getListTake();
			},
			async dialogConfirm(ticketNo) {
				this.showLoading();
				try {
					if (this.dialogFlag === 'create') {
						await getRequest(api.scanTakeTicket,
							`?key=${this.sessionId}&TicketNo=${this.scanCode}`);
						this.getListTake();
					} else if (this.dialogFlag === 'audit') {
						await getRequest(api.approveTake,
							`?key=${this.sessionId}&TakeTicketNo=${this.takeList[this.selectedRow].TicketNo}`
						);
						this.$refs.common.messageToggle('success', '审核成功');
						this.getListTake();
					}
				} catch (err) {
					this.$refs.common.dialogToggle('error', err);
				}
				this.hideLoading();
			},
			async handleAudit() {
				if (this.selectedRow === -1) {
					this.$refs.common.messageToggle('warn', '请选择收货单');
					return;
				}
				if (this.takeList[this.selectedRow].TotalQty != this.takeList[this.selectedRow].TakeQty) {
					uni.$audioManager.play('warning');
					this.dialogFlag = 'audit';
					this.infoDialogContent = `收货单[${ticketNo}]的总数和已收数不一致（存在退料数），是否继续审核?`;
					this.$refs.infoDialog.open();
				} else {
					this.showLoading();
					try {
						await getRequest(api.approveTake,
							`?key=${this.sessionId}&TakeTicketNo=${this.takeList[this.selectedRow].TicketNo}`
						);
						this.$refs.common.messageToggle('success', '审核成功');
						this.getListTake();
					} catch (err) {
						this.$refs.common.dialogToggle('error', err);
					}
					this.hideLoading();
				}
			},
			jumpToReceive() {
				uni.navigateTo({
					url: '/pages/item/receive_goods/scan'
				});
			},
			isSelected(index) {
				return this.selectedRow === index;
			},
			selectRow(index) {
				this.selectedRow = index;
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
			parseDateFromISOString(dateStr) {
				// 正则表达式匹配时间戳和时区偏移
				const regexMatch = dateStr.match(/\/Date\((\d+)([+-]\d{4})\)\//);
				if (!regexMatch) {
					return '';
				}

				// 提取时间戳和时区偏移
				const timestamp = parseInt(regexMatch[1], 10);
				const timezoneOffset = parseInt(regexMatch[2], 10);

				// 将时区偏移转换为分钟
				const offsetInMinutes = timezoneOffset * 60;

				// 创建Date对象
				const date = new Date(timestamp + offsetInMinutes * 1000);

				// 格式化日期
				const year = date.getFullYear();
				const month = (date.getMonth() + 1).toString().padStart(2, '0');
				const day = date.getDate().toString().padStart(2, '0');
				const hours = date.getHours().toString().padStart(2, '0');
				const minutes = date.getMinutes().toString().padStart(2, '0');
				const seconds = date.getSeconds().toString().padStart(2, '0');

				return `${year}-${month}-${day} ${hours}:${minutes}:${seconds}`;
			},
		}
	};
</script>

<style>
	.table-container {
		/* 设置最大高度为视口高度的90% */
		max-height: 88vh;
		/* 如果内容超出，允许滚动 */
		overflow: auto;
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
</style>