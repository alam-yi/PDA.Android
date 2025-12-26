<template>
	<view class="main">
		<uni-segmented-control :current="current" :values="items" style-type="button" @clickItem="onClickItem" />
		<!-- 物料 -->
		<view v-if="current === 0" class="tabPage">
			<uni-row class="item-info-row">
				<uni-col>
					<label>外箱号：</label><label class="special-lb" :style="{color: labelColor}">{{ PackNo }}</label>
				</uni-col>
			</uni-row>
			<uni-row class="item-info-row">
				<uni-col>
					<label>跨越子单号：</label><label class="special-lb"
						:style="{color: labelColor}">{{ KyTransportNo }}</label>
				</uni-col>
			</uni-row>
			<uni-row class="print-row">
				<label class="tips" :class="{'hide': isHide}" :style="{color: tipsColor}">{{ tipsText }}</label>
			</uni-row>
		</view>
		<!-- 明细 -->
		<view v-if="current === 1" class="tabPage">
			<uni-table border :loading='loading' emptyText="暂无更多数据">
				<uni-tr>
					<uni-th align="center">序列号</uni-th>
				</uni-tr>
				<uni-tr v-for="(item, index) in displayedPackNos">
					<uni-td align="center"> {{ item }} </uni-td>
				</uni-tr>
			</uni-table>
			<!-- 加载更多 -->
			<view v-if="hasMoreData" class="load-more" @click="loadMore">
				<text>加载更多</text>
			</view>
		</view>
	</view>
	<view class="tool">
		<uni-row>
			<uni-col :span="8">
				<button type="default" @click="handleClear" class="bottom-button">清空</button>
			</uni-col>
			<uni-col :span="8">
				<button type="primary" @click="getList" class="bottom-button">刷新</button>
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
	import Footer from '../../footer.vue';

	export default {
		data() {
			return {
				items: ['基础', '待核验'],
				current: 0,
				loading: false,
				PackNo: '',
				KyTransportNo: '',
				scanCode: '',
				packNos: [],
				currentIndex: 0,
				chunkSize: 8, // 每次加载8条
				displayedPackNos: [], // 当前显示的数据
				labelColor: 'black',
				isHide: true,
				tipsColor: '',
				tipsText: '检验成功，请提交',
			}
		},
		components: {
			Footer,
			common,
			scan
		},
		onLoad() {
			this.getList();
		},
		onShow: function() {
			uni.$off('scan'); // 每次进来先 移除全局自定义事件监听器
			uni.$on('scan', (res) => {
				console.log('扫码结果：', res.code);
				this.scanCode = res.code;

				if (this.scanCode.indexOf('SWPK') >= 0) {
					this.PackNo = this.scanCode;
				} else {
					this.KyTransportNo = this.scanCode;
				}
				this.handleScan();
			});
		},
		computed: {
			hasMoreData() {
				return this.currentIndex < this.packNos.length;
			}
		},
		methods: {
			onClickItem(e) {
				if (this.current !== e.currentIndex) {
					this.current = e.currentIndex
				}
			},
			handleClear() {
				this.PackNo = '';
				this.KyTransportNo = '';
				this.isHide = true;
			},
			async getList() {
				this.loading = true;
				try {
					const data = await getRequest(api.getNoCheckKyTransportPackNos,
						`?key=${this.$store.getters.getSessionId}`);
					if (data != null && data.length > 0) {
						// 冻结数据
						this.packNos = Object.freeze(data);
						// 初始加载第一批数据
						this.loadMore();
					}
					this.items = ['基础', `待核验（${this.packNos.length}）`];
				} catch (err) {
					this.$refs.common.dialogToggle('error', err);
				}
				this.loading = false;
			},
			async handleScan() {
				// 重置状态
				this.labelColor = 'black';
				this.isHide = true;
				if (this.PackNo != '' && this.KyTransportNo == '') {
					try {
						const res = await getRequest(api.kyTransportNoCheck,
							`?key=${this.$store.getters.getSessionId}&PackNo=${this.PackNo}&KyTransportNo=${this.KyTransportNo}`
						);
						if (res) {
							console.log(res)
							this.tipsText = '已绑定物流子单号：' + res;
							this.tipsColor = 'blue';
							this.isHide = false;
						}

					} catch (err) {
						this.$refs.common.dialogToggle('error', err);
					}
				} else if (this.PackNo == '' && this.KyTransportNo != '') {
					try {
						const res = await getRequest(api.kyTransportNoCheck,
							`?key=${this.$store.getters.getSessionId}&PackNo=${this.PackNo}&KyTransportNo=${this.KyTransportNo}`
						);
						if (res) {
							this.tipsText = '已绑定外箱：' + res;
							this.tipsColor = 'blue';
							this.isHide = false;
						}
					} catch (err) {
						this.$refs.common.dialogToggle('error', err);
					}
				} else {
					try {
						const res = await getRequest(api.kyTransportNoCheck,
							`?key=${this.$store.getters.getSessionId}&PackNo=${this.PackNo}&KyTransportNo=${this.KyTransportNo}`
						);
						this.labelColor = 'green';
						this.tipsColor = 'green';
						this.tipsText = '检验成功，请提交';
						this.isHide = false;
					} catch (err) {
						this.$refs.common.dialogToggle('error', err);
					}
				}
			},
			async handleSubmit() {
				if (this.PackNo === '') {
					this.$refs.common.messageToggle('warn', '没有扫描外箱号');
					return;
				}
				if (this.KyTransportNo === '') {
					this.$refs.common.messageToggle('warn', '没有扫描跨越运输子单号');
					return;
				}

				try {
					await getRequest(api.submitKyTransportCheck,
						`?key=${this.$store.getters.getSessionId}&PackNo=${this.PackNo}&KyTransportNo=${this.KyTransportNo}`
					);
					this.$refs.common.messageToggle('success', '提交成功');
					this.handleClear();
					this.getList();
				} catch (err) {
					this.$refs.common.dialogToggle('error', err);
				}
			},
			loadMore() {
				const nextChunk = this.packNos.slice(
					this.currentIndex,
					this.currentIndex + this.chunkSize
				);
				this.displayedPackNos = [...this.displayedPackNos, ...nextChunk];
				this.currentIndex += this.chunkSize;
			},
		},
	};
</script>

<style>
	.main {
		padding: 15px 0;
		max-height: 80vh;
		overflow: auto;
	}

	.tabPage {
		padding: 15px;
	}

	.item-info-row {
		height: 40px;
		line-height: 40px;
		width: 730px;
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

	.load-more {
		padding: 20rpx;
		text-align: center;
		background-color: #f5f5f5;
		color: #007AFF;
	}

	.print-row {
		padding-top: 10px;
	}

	.tips {
		font-size: 70rpx;
		/* 水平 + 垂直居中 */
		display: flex;
		justify-content: center;
		align-items: center;
		font-weight: bold;
	}

	.hide {
		display: none;
	}
</style>