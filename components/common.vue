<template>
	<view>
		<!-- 提示信息弹窗 -->
		<uni-popup ref="popupMsg" type="message">
			<uni-popup-message :type="msgType" :message="msgText" :duration="2000"></uni-popup-message>
		</uni-popup>

		<!-- 错误提示窗 -->
		<uni-popup ref="errDialog" type="dialog">
			<uni-popup-dialog :type="msgType" title="系统异常" :showClose="false">
				<scroll-view scroll-y="true" style="max-height: 300px;">
					{{ msgText }}
				</scroll-view>
			</uni-popup-dialog>
		</uni-popup>
	</view>
</template>

<script>
	export default {
		data() {
			return {
				msgType: 'success', // 默认类型
				msgText: '', // 消息文本
			};
		},
		methods: {
			messageToggle(type, msg) {
				this.msgType = type;
				this.msgText = msg;
				this.$refs.popupMsg.open();
			},
			dialogToggle(type, msg) {
				this.msgType = type;
				this.msgText = msg;
				this.$refs.errDialog.open();
				uni.$audioManager.play('error');
			},
		}
	};
</script>

<style>
</style>