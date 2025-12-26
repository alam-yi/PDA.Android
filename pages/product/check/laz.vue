<template>
	<view class="table-container">
		<label id="lb-zero-nine">{{ zeroNineCode }}</label>
		<uni-table border :loading='loading' emptyText="暂无更多数据">
			<uni-tr>
				<uni-th align="center">序列号</uni-th>
			</uni-tr>
			<uni-tr v-for="(item, index) in lazList" :key="index"
				:style="{ backgroundColor: item.backgroundColor }">
				<uni-td align="center" :style="{ color: item.color }"> {{ item.number }} </uni-td>
			</uni-tr>
		</uni-table>
	</view>
	<view class="tool">
		<uni-row>
			<uni-col :span="8">
				<button type="default" @click="handleRefresh" class="bottom-button">刷新</button>
			</uni-col>
			<uni-col :span="8">
				<button type="primary" @click="handleClear" class="bottom-button">清空</button>
			</uni-col>
			<uni-col :span="8">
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
	import common from '@/components/common.vue';
	import scan from '@/uni_modules/xw-scan/components/xw-scan/xw-scan.vue'
	import {
		Enums
	} from '@/common/enums.js';
	import Footer from '../../footer.vue';

	export default {
		data() {
			return {
				loading: false,
				zeroNineCode: '',
				lazList: [],
				scanCode: ''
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
				if (this.scanCode === null || this.scanCode === '') {
					this.$refs.common.messageToggle('warn', '扫描信息为空');
					return;
				}
				if (this.scanCode.startsWith('LAZ') === false) {
					this.zeroNineCode = this.scanCode;
				}
				this.showData();
			});
		},
		methods: {
			async handleRefresh() {
				this.lazList = [];
				if (this.zeroNineCode === '') {
					return;
				}
				try {
					const data = await getRequest(api.getRyPackIdsByCusSaleOrderNo,
						`?key=${this.$store.getters.getSessionId}&cusSaleOrderNo=${this.zeroNineCode}`);
					if (data !== null && data !== '' && data.length > 0) {
						data.forEach((item, index) => {
							var obj = {
								number: item,
								backgroundColor: '',
								color: ''
							};
							this.lazList.push(obj);
						});
					}
				} catch (err) {
					this.$refs.common.dialogToggle('error', err);
				}
			},
			handleClear() {
				this.zeroNineCode = '';
				this.lazList = [];
			},
			async handleSubmit() {
				if (this.zeroNineCode === '') {
					this.$refs.common.messageToggle('warn', '没有扫描客户订单条码');
					return;
				}
				if (this.lazList === [] || this.lazList.length <= 0) {
					this.$refs.common.messageToggle('warn', '没有LAZ数据');
					return;
				}
				this.lazList.forEach((item, index) => {
					if (item.backgroundColor !== 'green') {
						this.$refs.common.dialogToggle('warn', `[${item.number}]未核验`);
						return;
					}
				});
				try {
					await getRequest(api.addHonorLAZCheckDetail,
						`?key=${this.$store.getters.getSessionId}&cusSaleOrderNo=${this.zeroNineCode}`);
					this.$refs.common.messageToggle('success', '提交成功');
					this.handleClear();
				} catch (err) {
					this.$refs.common.dialogToggle('error', err);
				}
			},
			async showData() {
				if (this.scanCode.startsWith('LAZ')) {
					if (this.lazList === [] || this.lazList.length <= 0) {
						this.$refs.common.messageToggle('warn', '暂无数据，请确认是否正确扫描客户销售订单条码');
						return;
					}
					// 列表是否存在该条码
					var exist = false;
					for (var i = 0; i < this.lazList.length; i++) {
						if (this.lazList[i] === this.scanCode) {
							this.lazList[i].backgroundColor = 'green';
							this.lazList[i].color = 'white';
							exist = true;
							break;
						}
					}
					if (!exist) {
						this.$refs.common.messageToggle('warn', '该条码不在此客户单下的LAZ中，请确认后重试');
						return;
					}
				} else {
					this.lazList = [];
					try {
						const data = await getRequest(api.getRyPackIdsByCusSaleOrderNo,
							`?key=${this.$store.getters.getSessionId}&cusSaleOrderNo=${this.zeroNineCode}`);
						if (data !== null && data !== '' && data.length > 0) {
							data.forEach((item, index) => {
								var obj = {
									number: item,
									backgroundColor: '',
									color: ''
								};
								this.lazList.push(obj);
							});
						}
					} catch (err) {
						this.$refs.common.dialogToggle('error', err);
					}
				}
			}
		},
	};
</script>

<style>
	.table-container {
		/* 设置最大高度为视口高度的90% */
		max-height: 90vh;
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

	#lb-zero-nine {
		height: 40px;
		line-height: 40px;
		padding-left: 15px;
	}
</style>