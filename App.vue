<script>
	import socket from 'plus-websocket';
	import audioManager from '@/common/audioManager.js';

	export default {
		onLaunch: function() {
			console.log('App Launch');
			// 系统更新
			this.updateApk();
			// 设置手机通知权限
			this.setPermissions();
			// 初始化音频管理器
			// this.initAudioManager();
			// 提前初始化音频管理器
			uni.$audioManager = audioManager;
			uni.$audioManager.init().catch(err => {
				console.error('音频管理器初始化失败:', err);
			});


			// this.socket();
		},
		onShow: function() {
			console.log('App Show');
		},
		onHide: function() {
			console.log('App Hide')
		},
		onUnload: function() {
			console.log('App Unload');
			// 销毁音频管理器，释放资源
			if (audioManager) {
				audioManager.destroy();
			}
		},
		methods: {
			socket() {
				// uni.connectSocket({
				// 	url: 'ws://192.168.8.48:9787/Service/ServerService.svc/Api/SystemNotification',
				// 	success: function(d) {
				// 		console.log("WebSocket连接成功");
				// 		console.info(d);
				// 		uni.onSocketOpen(function(res) {
				// 			console.info(res);
				// 		});
				// 	},
				// });

				// 连接 WebSocket
				socket.connectSocket({
					url: 'ws://192.168.8.48:10000'
				});

				// 设置监听事件
				socket.onSocketOpen(() => {
					console.log('WebSocket 连接已打开');
				});

				socket.onSocketMessage((message) => {
					console.log('收到服务器内容：', message.data);
				});

				// 发送消息
				socket.sendSocketMessage({
					data: '要发送的数据'
				});

				// 关闭连接
				socket.closeSocket();
			},
			setPermissions() {
				if (plus.os.name == 'Android') { // 判断是Android
					var main = plus.android.runtimeMainActivity();
					var pkName = main.getPackageName();
					var uid = main.getApplicationInfo().plusGetAttribute("uid");
					var NotificationManagerCompat = plus.android.importClass(
						"android.support.v4.app.NotificationManagerCompat");
					//android.support.v4升级为androidx
					if (NotificationManagerCompat == null) {
						NotificationManagerCompat = plus.android.importClass(
							"androidx.core.app.NotificationManagerCompat");
					}
					var areNotificationsEnabled = NotificationManagerCompat.from(main).areNotificationsEnabled();
					// 未开通‘允许通知’权限，则弹窗提醒开通，并点击确认后，跳转到系统设置页面进行设置  
					if (!areNotificationsEnabled) {
						uni.showModal({
							title: '通知权限开启提醒',
							content: '您还没有开启通知权限，无法接受到消息通知，请前往设置！',
							showCancel: false,
							confirmText: '去设置',
							success: function(res) {
								if (res.confirm) {
									var Intent = plus.android.importClass('android.content.Intent');
									var Build = plus.android.importClass("android.os.Build");
									//android 8.0引导  
									if (Build.VERSION.SDK_INT >= 26) {
										var intent = new Intent('android.settings.APP_NOTIFICATION_SETTINGS');
										intent.putExtra('android.provider.extra.APP_PACKAGE', pkName);
									} else if (Build.VERSION.SDK_INT >= 21) { //android 5.0-7.0  
										var intent = new Intent('android.settings.APP_NOTIFICATION_SETTINGS');
										intent.putExtra("app_package", pkName);
										intent.putExtra("app_uid", uid);
									} else { //(<21)其他--跳转到该应用管理的详情页  
										intent.setAction(Settings.ACTION_APPLICATION_DETAILS_SETTINGS);
										var uri = Uri.fromParts("package", mainActivity.getPackageName(),
											null);
										intent.setData(uri);
									}
									// 跳转到该应用的系统通知设置页  
									main.startActivity(intent);
								}
							}
						});
					}
				}
			},
			async updateApk() {
				// 对比版本号
				uni.request({
					url: `http://192.168.8.202:8090/findappname?search=WMS手持PDA仓库管理系统`,
					method: 'GET',
					success: (res) => {
						if (res.statusCode === 200 && res.data !== null && res.data !== '' && Object
							.keys(res.data).length > 0 && res.data.status === 200) {
							if (res.data.data !== null && res.data.data !== '' && res.data.data
								.length > 0 && Object.keys(res.data.data[0]).length > 0) {
								const version = res.data.data[0].version;
								const updatemessage = res.data.data[0].updatemessage;
								// 获取app信息
								uni.getSystemInfo({
									success: (appInfo) => {
										console.info(appInfo.model); // 获取手机品牌
										if (version !== appInfo.appWgtVersion) {
											// 发现新版本，提示用户更新
											uni.showModal({
												title: '更新应用',
												content: `检测到新版本 ${version}，是否更新？`,
												success: (modalRes) => {
													if (modalRes.confirm) {
														uni.navigateTo({
															url: `/pages/index/upgrade?version=${version}&updatemessage=${updatemessage}`
														})
													}
												}
											});
										}
									}
								});
							}
						}
					}
				});
			},
			notificationSocket() {
				let options = {
					"cover": true, //覆盖上次，只保留最后一个
					"when": new Date(),
					'title': "预警消息"
				};
				let body = {
					'id': 'id',
					'key': "key"
				}
				let payload = JSON.stringify(body);
				// 发送消息通知
				plus.push.createMessage("content", payload, options);
			},
			async initAudioManager() {
				try {
					console.log('开始初始化音频管理器...');
					await audioManager.init();
					console.log('音频管理器初始化成功');
					// 将音频管理器挂载到全局，方便页面使用
					this.globalData.audioManager = audioManager;
					uni.$audioManager = audioManager;
				} catch (error) {
					console.error('音频管理器初始化失败:', error);
					// 即使初始化失败也不影响应用运行
				}
			},
			globalData: {
				audioManager: null
			}
		},
	}
</script>

<style>
	/*每个页面公共css */
</style>