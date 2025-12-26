<template>
	<view>
		<view class="content"></view>
	</view>
</template>

<script>
	var main, receiver, filter;
	var codeQueryTag = false;
	export default {
		data() {
			return {
				scanCode: ''
			}
		},
		created() {
			this.showLoading();
			this.initScan()
			this.startScan();
			this.hideLoading();
		},
		onHide() {
			this.stopScan();
		},
		destroyed() {
			this.stopScan();
		},
		methods: {
			initScan() {
				//  #ifdef APP
				let that = this;
				main = plus.android.runtimeMainActivity(); //获取activity
				var IntentFilter = plus.android.importClass('android.content.IntentFilter');
				filter = new IntentFilter();
				//下面的addAction内改为自己的广播动作
				filter.addAction("wms.prod");
				receiver = plus.android.implements('io.dcloud.feature.internal.reflect.BroadcastReceiver', {
					onReceive: (context, intent) => {
						plus.android.importClass(intent);
						var code = '';
						// 获取app信息
						uni.getSystemInfo({
							success: (appInfo) => {
								if (appInfo.model === 'TC21') {
									// 斑马
									code = intent.getStringExtra("com.symbol.datawedge.data_string");
								} else if (appInfo.model === 'MV-IDP5204') {
									// 海康威视
									code = intent.getStringExtra("ScanCode");
								}
							},
						});
						that.queryCode(code);
					}
				});
				// #endif
			},
			startScan() {
				//  #ifdef APP
				main.registerReceiver(receiver, filter);
				// #endif
			},
			stopScan() {
				//  #ifdef APP
				console.log('stopScan');
				main.unregisterReceiver(receiver);
				// #endif
			},
			queryCode: function(code) {
				//  #ifdef APP
				if (codeQueryTag) return false;
				codeQueryTag = true;
				setTimeout(function() {
					codeQueryTag = false;
				}, 150);
				var id = code
				uni.$emit('scan', {
					code: id
				})
				// #endif
			},
			showLoading() {
				uni.showLoading({
					title: '加载中...',
					mask: true // 是否显示透明蒙层，防止触摸穿透，默认为 false});
				});
			},
			hideLoading() {
				uni.hideLoading();
			}
		}
	}
</script>

<style>

</style>