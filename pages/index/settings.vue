<template>
	<view class="main">
		<uni-row>
			<uni-col>
				<label>WMS唯一识别码：</label>
			</uni-col>
		</uni-row>
		<uni-row>
			<uni-col>
				<input ref="codeInput" class="uni-input" type="text" v-model="code" :focus="focusFlag"
					placeholder="请扫描WMS唯一识别码" />
			</uni-col>
		</uni-row>
	</view>
	<view class="tool">
		<uni-row>
			<uni-col>
				<button type="primary" @click="handleSave" class="bottom-button">保存</button>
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
	import scan from '@/uni_modules/xw-scan/components/xw-scan/xw-scan.vue';
	import common from '@/components/common.vue';
	import Footer from '../footer.vue';

	export default {
		data() {
			return {
				code: '',
				focusFlag: false
			}
		},
		components: {
			scan,
			Footer,
			common
		},
		onLoad() {
			this.code = uni.getStorageSync('wmsCode');
		},
		onReady() {
			this.$nextTick(() => {
				// 1. 先让 input 获得焦点
				this.focusFlag = true
				// 2. 再全选（App 端支持）
				this.$refs.codeInput.select()
			})
		},
		onShow: function() {
			uni.$off('scan'); // 每次进来先 移除全局自定义事件监听器
			uni.$on('scan', (res) => {
				console.log('扫码结果：', res.code);
				this.code = res.code;
			})
		},
		methods: {
			handleSave() {
				uni.setStorageSync('wmsCode', this.code);
				this.$refs.common.messageToggle('success', '保存成功');
			},
		},
	};
</script>

<style>
	.main {
		padding: 30px;
		max-height: 88vh;
		overflow: auto;
	}

	input {
		/* 增加高度 */
		height: 40px;
		/* 增加内边距以提供更多空间 */
		padding: 10px 15px;
		/* 增加左右内边距，同时保持上下内边距不变 */
		width: 100%;
		border: 1px solid #ccc;
		border-radius: 4px;
		box-sizing: border-box;
		/* 确保内边距和边框不会增加宽度 */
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