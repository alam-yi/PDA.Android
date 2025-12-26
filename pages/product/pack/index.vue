<template>
	<view class="main">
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
				<label>包装数量：</label>
			</uni-col>
			<uni-col>
				<!-- <input class="uni-input" type="number" :value="packCount" placeholder="请输入包装数量" /> -->
				<uni-number-box :min="1" :width="200" v-model="packCount" @change="changePackCount" />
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
			<label class="scan-count">{{ scanCount }}</label>
		</uni-row>
	</view>
	<view class="tool">
		<uni-row>
			<uni-col :span="12">
				<button type="primary" @click="handlePrintPack">打印箱标</button>
			</uni-col>
			<uni-col :span="12">
				<button type="warn" @click="handleClearPacks">清除箱标</button>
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
				scanCode: '',
				wmsCode: '',
				printCount: 1,
				packCount: 1,
				remark: '',
				scanCount: '0/1',
				autoPrint: true,
				honorPrint: false,
				packNos: [],
			}
		},
		components: {
			Footer,
			scan,
			common
		},
		onLoad(option) {
			this.wmsCode = uni.getStorageSync('wmsCode');
		},
		onShow: function() {
			uni.$off('scan'); // 每次进来先 移除全局自定义事件监听器
			uni.$on('scan', (res) => {
				console.log('扫码结果：', res.code);
				this.scanCode = res.code;
				
				if (this.packNos.includes(this.scanCode)) {
					this.$refs.common.dialogToggle('warn', `请勿重复扫描包装[${this.scanCode}]`);
					return;
				}
				this.handleScan();
			})
		},
		methods: {
			changePrintCount(value) {
				this.printCount = value;
			},
			changePackCount(value) {
				this.packNos = [];
				this.packCount = value;
				this.scanCount = `0/${this.packCount}`;
			},
			handleAutoPrintChange() {
				this.autoPrint = !this.autoPrint;
			},
			handleHonorPrintChange() {
				this.honorPrint = !this.honorPrint;
			},
			async handleScan() {
				const pack = await getRequest(api.getPack, `?key=${this.$store.getters.getSessionId}&PackNo=${this.scanCode}`);
				if (pack === null || pack === '' || Object.keys(pack).length <= 0) {
					this.$refs.common.dialogToggle('warn', `包装[${packNo}]不存在`);
					return;
				}
				
				this.packNos.push(this.scanCode);
				this.scanCount = `${this.packNos.length}/${this.packCount}`;
				if (this.autoPrint && this.packCount === this.packNos.length) {
					this.handlePrintPack();
				}
			},
			async handlePrintPack() {
				if (this.packCount !== this.packNos.length) {
					this.$refs.common.dialogToggle('warn', '扫码数量与包装数量需要一致!');
					return;
				}
				try {
					// 生成外箱标签
					const addPackParams = {
						Key: this.$store.getters.getSessionId,
						PackNos: this.packNos,
						IsPack: true,
						force: this.honorPrint,
						remark: this.remark
					};
					console.log(addPackParams)
					const packs = await postRequest(api.addPack, addPackParams);
					console.log(packs)
					// 发送打印队列
					const printPackParams = {
						Key: this.$store.getters.getSessionId,
						PackNo: packs.AddPackResult.PackNo,
						Copies: this.printCount,
						remark: this.remark,
						pcClientID: this.wmsCode
					};
					console.log(printPackParams)
					postRequest(api.printPack, printPackParams);
					this.handleClearPacks();
				} catch (err) {
					this.$refs.common.dialogToggle('error', err);
				}

			},
			handleClearPacks() {
				this.packNos = [];
				this.scanCount = `0/${this.packCount}`;
			},
		}
	};
</script>

<style>
	.main {
		padding: 15px;
		max-height: 80vh;
		overflow: auto;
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

	.scan-count {
		font-size: 150rpx;
		/* 水平 + 垂直居中 */
		display: flex;
		justify-content: center;
		align-items: center;
		color: blue;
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