<template>
	<view class="iqc-inspect-container">
		<view class="flex-row">
			<uni-data-checkbox v-model="stateFlag" :localdata="state" class="state-cb"></uni-data-checkbox>
			<picker mode="selector" :value="index_server" :range="iqcState" @change="bindPickerChange"
				:disabled="isPickerDisabled" class="picker">
				<view class="picker-text">{{ iqcStatePickerOption }}<uni-icons type="down" size="15"></uni-icons></view>
			</picker>
		</view>
		<uni-table border emptyText="暂无更多数据">
			<uni-tr>
				<uni-th width="150" align="center">序列号</uni-th>
				<uni-th width="80" align="center">检验结果</uni-th>
				<uni-th width="150" align="center">物料号</uni-th>
				<uni-th width="250" align="center">物料名称</uni-th>
				<uni-th width="70" align="center">数量</uni-th>
			</uni-tr>
			<uni-tr v-for="(item, index) in scanList" :key="index" :class="getStatusClass(item.QcStatus)">
				<uni-td align="center">
					<view style="color:white;">{{ item.ItemNo }}</view>
				</uni-td>
				<uni-td align="center">
					<view style="color:white;">{{ parseIqcStatusVal(item.QcStatus) }}</view>
				</uni-td>
				<uni-td align="center">
					<view style="color:white;">{{ item.GoodsNo }}</view>
				</uni-td>
				<uni-td align="center">
					<view style="color:white;">{{ item.GoodsName }}</view>
				</uni-td>
				<uni-td align="center">
					<view style="color:white;">{{ item.Qty }}</view>
				</uni-td>
			</uni-tr>
		</uni-table>
	</view>
	<Footer />
	<view>
		<!-- 提示窗 -->
		<uni-popup ref="infoDialog" type="dialog">
			<uni-popup-dialog type="info" cancelText="关闭" confirmText="同意" title="通知" :content="infoDialogContent"
				@confirm="dialogConfirm"></uni-popup-dialog>
		</uni-popup>
		<!-- 扫描 -->
		<scan />
		<common ref="common" />
	</view>
</template>

<script>
	import {
		Enums
	} from '@/common/enums.js';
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
				infoDialogContent: '',
				stateFlag: 'pass',
				state: [{
					text: '删除',
					value: 'delete'
				}, {
					text: '验退',
					value: 'back'
				}, {
					text: '',
					value: 'pass'
				}],
				sessionId: this.$store.getters.getSessionId,
				iqcState: [
					Enums.IqcStatus_Val_Pass,
					Enums.IqcStatus_Val_Processing,
					Enums.IqcStatus_Val_SpecialPurchase,
					Enums.IqcStatus_Val_SelectUse
				],
				iqcStatePickerOption: Enums.IqcStatus_Val_Pass,
				index_server: 0,
				status: Enums.IqcStatus_NoCheck,
				scanList: [],
				rtnDetails: [],
				details: [],
				existDetail: {},
				scanCode: '',
				isScanning: false // 扫描锁标志
			}
		},
		components: {
			Footer,
			common,
			scan
		},
		computed: {
			isPickerDisabled() {
				return this.stateFlag !== 'pass';
			}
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
				if (this.stateFlag === 'delete') {
					this.status = Enums.IqcStatus_NoCheck;
				} else if (this.stateFlag === 'back') {
					this.status = Enums.IqcStatus_NotPass;
				} else {
					this.status = this.parseIqcStatus(this.iqcStatePickerOption);
				}
				Promise.resolve()
					.then(() => {
						this.handleSubmitIQC();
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
		methods: {
			bindPickerChange: function(e) {
				this.index_server = e.detail.value;
				this.iqcStatePickerOption = this.iqcState[this.index_server];
			},
			getStatusClass(iqcStatus) {
				if (iqcStatus === Enums.IqcStatus_NoCheck) {
					return 'no-check-row';
				} else if (iqcStatus === Enums.IqcStatus_NotPass) {
					return 'not-pass-row';
				} else if (iqcStatus === Enums.IqcStatus_Pass) {
					return 'pass-row';
				} else {
					return 'other-row';
				}
			},
			async handleSubmitIQC() {
				this.showLoading();
				try {
					this.rtnDetails = await getRequest(api.submitIQC,
						`?key=${this.sessionId}&Bar=${this.scanCode}&Status=${this.status}`);
					console.log(this.rtnDetails)
					uni.$audioManager.play('scan');
					if (this.rtnDetails.length === 1) {
						this.existDetail = this.details.find(s => s.ItemNo === this.rtnDetails[0].ItemNo);
						console.log(this.existDetail)
						if (this.existDetail && Object.keys(this.existDetail).length > 0) {
							uni.$audioManager.play('warning');
							this.infoDialogContent = '物料已扫描,是否重复提交?';
							this.$refs.infoDialog.open();
						}
					}
					for (var i = 0; i < this.rtnDetails.length; i++) {
						this.details.push(this.rtnDetails[i]);
						this.scanList.push(this.rtnDetails[i]);
					}
				} catch (err) {
					this.$refs.common.dialogToggle('error', err);
				}
			},
			dialogConfirm() {
				if (Object.keys(this.existDetail).length > 0) {
					this.details.splice(this.existDetail, 1);
				}
			},
			parseIqcStatusVal(status) {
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
			parseIqcStatus(statusVal) {
				switch (statusVal) {
					case Enums.IqcStatus_Val_NoCheck:
						return Enums.IqcStatus_NoCheck;
					case Enums.IqcStatus_Val_Pass:
						return Enums.IqcStatus_Pass;
					case Enums.IqcStatus_Val_NotPass:
						return Enums.IqcStatus_NotPass;
					case Enums.IqcStatus_Val_SpecialPurchase:
						return Enums.IqcStatus_SpecialPurchase;
					case Enums.IqcStatus_Val_SelectUse:
						return Enums.IqcStatus_SelectUse;
					case Enums.IqcStatus_Val_Processing:
						return Enums.IqcStatus_Processing;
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
	.iqc-inspect-container {
		padding: 15px 25px;
		/* position: relative;
		display: inline-block; */
	}

	.flex-row {
		display: flex;
		align-items: center;
		padding-bottom: 20px;
	}

	.state-cb {
		position: absolute;
	}

	.picker {
		position: absolute;
		left: 200px;
		top: 16px;
		width: 100%;
	}

	.picker-text {
		width: 85px;
		position: absolute;
		left: 40;
		top: 100%;
	}

	.no-check-row {
		background-color: darkgray;
	}

	.not-pass-row {
		background-color: red;
	}

	.pass-row {
		background-color: darkgreen;
	}

	.other-row {
		background-color: blue;
	}
</style>