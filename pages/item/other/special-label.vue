<template>
	<view class="special-label-container">
		<view class="flex-row">
			<picker mode="selector" :value="index_server" :range="suppliers" @change="bindPickerChange" class="picker">
				<view class="picker-text">{{ iqcStatePickerOption }}<uni-icons type="down" size="15"></uni-icons></view>
			</picker>
		</view>
		<view v-if="iqcStatePickerOption === '格科'" class="tabPage">
			<uni-row>
				<uni-col class="item-info-row">
					<label class="item-info-col-lb">Device ID：</label><label>{{ gkInfo.DeviceId }}</label>
				</uni-col>
			</uni-row>
			<uni-row>
				<uni-col class="item-info-row">
					<label class="item-info-col-lb">编号：</label><label>{{ gkInfo.LabelNo }}</label>
				</uni-col>
			</uni-row>
			<uni-row>
				<uni-col class="item-info-row">
					<label class="item-info-col-lb">LOT ID：</label><label>{{ gkInfo.LotId }}</label>
				</uni-col>
			</uni-row>
			<uni-row>
				<uni-col class="item-info-row">
					<label class="item-info-col-lb">Qty：</label><label>{{ gkInfo.Qty }}</label>
				</uni-col>
			</uni-row>
			<uni-row>
				<uni-col class="item-info-row">
					<label class="item-info-col-lb">物料序列号：</label><label class="special-lb">{{ itemNo }}</label>
				</uni-col>
			</uni-row>
		</view>
		<view v-if="iqcStatePickerOption === '供应商2'" class="tabPage">
			<uni-row>
				<uni-col class="item-info-row">
					<label class="item-info-col-lb">P/N：</label><label>{{ info.DeviceId }}</label>
				</uni-col>
			</uni-row>
			<uni-row>
				<uni-col class="item-info-row">
					<label class="item-info-col-lb">编号：</label><label>{{ info.LabelNo }}</label>
				</uni-col>
			</uni-row>
			<uni-row>
				<uni-col class="item-info-row">
					<label class="item-info-col-lb">LOT ID：</label><label>{{ info.LotId }}</label>
				</uni-col>
			</uni-row>
			<uni-row>
				<uni-col class="item-info-row">
					<label class="item-info-col-lb">Qty：</label><label>{{ info.Qty }}</label>
				</uni-col>
			</uni-row>
			<uni-row>
				<uni-col class="item-info-row">
					<label class="item-info-col-lb">物料序列号：</label><label class="special-lb">{{ info.ItemNo }}</label>
				</uni-col>
			</uni-row>
		</view>
		<view v-if="iqcStatePickerOption === 'SK hynix'" class="tabPage">
			<uni-row>
				<uni-col class="item-info-row">
					<label class="item-info-col-lb">DEVICE：</label><label>{{ skInfo.DeviceId }}</label>
				</uni-col>
			</uni-row>
			<uni-row>
				<uni-col class="item-info-row">
					<label class="item-info-col-lb">LOT NO：</label><label>{{ skInfo.LotId }}</label>
				</uni-col>
			</uni-row>
			<uni-row>
				<uni-col class="item-info-row">
					<label class="item-info-col-lb">编号：</label><label>{{ skInfo.LabelNo }}</label>
				</uni-col>
			</uni-row>
			<uni-row>
				<uni-col class="item-info-row">
					<label class="item-info-col-lb">QTY：</label><label>{{ skInfo.Qty }}</label>
				</uni-col>
			</uni-row>
			<uni-row>
				<uni-col class="item-info-row">
					<label class="item-info-col-lb">TOTAL QTY：</label><label>{{ skInfo.TotalQty }}</label>
				</uni-col>
			</uni-row>
			<uni-row>
				<uni-col class="item-info-row">
					<label class="item-info-col-lb">DATE CODE：</label><label>{{ skInfo.DateCode }}</label>
				</uni-col>
			</uni-row>
			<uni-row>
				<uni-col class="item-info-row">
					<label class="item-info-col-lb">物料序列号：</label><label class="special-lb">{{ itemNo }}</label>
				</uni-col>
			</uni-row>
		</view>
	</view>
	<view class="tool">
		<uni-row>
			<uni-col :span="12">
				<button type="default" @click="handleClear" class="bottom-button">清空</button>
			</uni-col>
			<uni-col :span="12">
				<button type="warn" @click="handleSubmit" class="bottom-button">提交</button>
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
	import Footer from '../../footer.vue';

	export default {
		data() {
			return {
				infoDialogContent: '',
				suppliers: [
					'格科',
					'供应商2',
					'SK hynix'
				],
				iqcStatePickerOption: '格科',
				index_server: 0,
				scanCode: '',
				gkInfo: {},
				info: {},
				skInfo: {},
				itemNo: ''
			}
		},
		components: {
			Footer,
			common,
			scan
		},
		onShow: function() {
			uni.$off('scan'); // 每次进来先 移除全局自定义事件监听器
			uni.$on('scan', (res) => {
				console.log('扫码结果：', res.code);
				this.scanCode = res.code;
				switch (this.iqcStatePickerOption) {
					case '格科':
						if (this.scanCode.startsWith('SB')) {
							this.gkInfo.LabelNo = this.scanCode;
						} else if (this.scanCode.includes('/')) {
							const d = this.scanCode.split('/');
							this.gkInfo.DeviceId = d[0];
							this.gkInfo.LotId = d[1];
							this.gkInfo.Qty = d[2];
						} else {
							this.itemNo = this.scanCode;
						}
						break;
					case '供应商2':
						if (this.scanCode.startsWith('SB')) {
							this.gkInfo.LabelNo = this.scanCode;
						} else if (this.scanCode.includes('/')) {
							const d = this.scanCode.split('/');
							this.info.DeviceId = d[0];
							this.info.LotId = d[1];
							this.info.Qty = d[2];
						} else {
							this.itemNo = this.scanCode;
						}
						break;
					case 'SK hynix':
						if (this.scanCode.split('      ').length === 2) {
							break;
						} else if (this.scanCode.split('    ').length === 2) {
							const d = this.scanCode.split('    ');
							this.skInfo.LabelNo = d[0];
							this.skInfo.Qty = d[1];
						} else if (this.scanCode.startsWith('SK Hynix')) {
							const d = this.scanCode.split(' ');
							this.skInfo.DeviceId = d[2];
							this.skInfo.TotalQty = d[3];
							this.skInfo.DateCode = d[4];
							this.skInfo.LotId = d[5]
						} else {
							this.itemNo = this.scanCode;
						}
						break;
					default:
						break;
				}
			})
		},
		methods: {
			bindPickerChange: function(e) {
				this.index_server = e.detail.value;
				this.iqcStatePickerOption = this.iqcState[this.index_server];
			},
			handleClear() {
				this.gkInfo = {};
				this.info = {};
				this.skInfo = {};
				this.itemNo = '';
			},
			handleSubmit() {
				
			}
		}
	}
</script>

<style>
	.special-label-container {
		padding: 15px 25px;
		/* position: relative;
		display: inline-block; */
	}

	.flex-row {
		display: flex;
		align-items: center;
		padding-bottom: 20px;
	}

	.tabPage {
		padding: 15px;
	}

	.item-info-row {
		height: 40px;
		line-height: 40px;
		width: 730px;
	}

	.special-lb {
		color: blue;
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