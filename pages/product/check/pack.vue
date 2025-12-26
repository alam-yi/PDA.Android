<template>
	<view class="main">
		<uni-segmented-control :current="current" :values="items" style-type="button" @clickItem="onClickItem" />
		<!-- 检查 -->
		<view v-if="current === 0" class="tabPage">
			<uni-row class="check-row">
				<uni-col :span="17">
					<label>{{ productNo }}</label>
				</uni-col>
				<uni-col :span="5" :offset="2">
					<label>{{ percent }}</label>
				</uni-col>
			</uni-row>
			<uni-table border stripe :loading='loading' emptyText="暂无更多数据">
				<uni-tr>
					<uni-th width="150" align="center">序列号</uni-th>
				</uni-tr>
				<uni-tr v-for="(item, index) in packs" :key="index" :style="{ backgroundColor: item.backgroundColor }">
					<uni-td align="center" :style="{ color: item.color }"> {{ item.number }} </uni-td>
				</uni-tr>
			</uni-table>
			<view class="itemColumnCount">
				<uni-row>
					<uni-col :span="15" :offset="1"><label>{{ zeroNineCode }}&nbsp;</label></uni-col>
					<uni-col :span="4"><label :class="psnClass">{{ psn }}&nbsp;</label></uni-col>
					<uni-col :span="4"><label :class="qrClass">{{ qr }}&nbsp;</label></uni-col>
				</uni-row>
				<uni-row>
					<uni-col :span="11" :offset="1">
						<label :class="customerNoClass">{{ customerNo }}&nbsp;</label>
					</uni-col>
					<uni-col :span="4">
						<label :class="asnClass">{{ asn }}&nbsp;</label>
					</uni-col>
					<uni-col :span="4">
						<label :class="zeroNineClass">{{ zeroNine }}&nbsp;</label>
					</uni-col>
					<uni-col :span="4">
						<label :class="qtyClass">{{ qty }}&nbsp;</label>
					</uni-col>
				</uni-row>
			</view>
		</view>
		<!-- 内包待查 -->
		<view v-if="current === 1" class="tabPage">
			<uni-table border stripe :loading='loading' emptyText="暂无更多数据">
				<uni-tr>
					<uni-th width="150" align="center">序列号</uni-th>
				</uni-tr>
				<uni-tr v-for="(item, index) in innerPacks" :key="index">
					<uni-td align="center"> {{ item }} </uni-td>
				</uni-tr>
			</uni-table>
		</view>
		<!-- 外包待查 -->
		<view v-if="current === 2" class="tabPage">
			<uni-table border stripe :loading='loading' emptyText="暂无更多数据">
				<uni-tr>
					<uni-th width="150" align="center">序列号</uni-th>
				</uni-tr>
				<uni-tr v-for="(item, index) in outerPacks" :key="index">
					<uni-td align="center"> {{ item }} </uni-td>
				</uni-tr>
			</uni-table>
		</view>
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
				<button type="warn" @click="handleSubmit" class="bottom-button">确认</button>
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
	import {
		Enums
	} from '@/common/enums.js';
	import scan from '@/uni_modules/xw-scan/components/xw-scan/xw-scan.vue'
	import common from '@/components/common.vue';
	import Footer from '../../footer.vue';

	export default {
		data() {
			return {
				items: ['检查', '内包待查', '外包待查'],
				current: 0,
				loading: false,
				scanCode: '',
				productNo: '',
				percent: '',
				packs: [],
				currentPack: {},
				currentSubPacks: [],
				lsLists: [],
				lotNoCorrect: -1,
				dCCorrect: -1,
				deckQRCorrect: -1,
				zeroNineCode: '',
				psn: '',
				psnClass: '',
				qr: '',
				qrClass: '',
				customerNo: '',
				customerNoClass: '',
				asn: '',
				asnClass: '',
				zeroNine: '',
				zeroNineClass: '',
				qty: 0,
				qtyClass: '',
				innerPacks: [],
				outerPacks: [],
			}
		},
		components: {
			Footer,
			scan,
			common
		},
		onLoad() {
			this.clearData();
			this.showSummary();
		},
		beforeDestroy() {
			uni.$off('scan');
		},
		onShow: function() {
			uni.$off('scan'); // 每次进来先 移除全局自定义事件监听器
			uni.$on('scan', (res) => {
				console.log('扫码结果：', res.code);
				this.scanCode = res.code.toUpperCase();
				// this.showLoading();
				this.handleScan();
				// this.hideLoading();
			})
		},
		methods: {
			onClickItem(e) {
				if (this.current !== e.currentIndex) {
					this.current = e.currentIndex;
				}
			},
			handleRefresh() {
				this.showSummary();
			},
			handleClear() {
				this.clearData();
			},
			handleSubmit() {
				if (this.currentPack == {} || Object.keys(this.currentPack).length === 0) {
					this.$refs.common.messageToggle('warn', '无记录');
					return;
				}
				if ((this.currentPack.HwPackId !== undefined && this.currentPack.HwPackId !== null && this
						.currentPack.HwPackId !== '') || (this.currentPack.RyPackId !== undefined && this.currentPack
						.RyPackId !== null && this.currentPack.RyPackId !== '')) {
					// if (this.customerNoClass !== 'green') {
					// 	this.$refs.common.messageToggle('warn', '客户物料号未扫描');
					// 	return;
					// }
					if (this.qtyClass !== 'green' && this.currentPack.HwPackId !== undefined && this.currentPack
						.HwPackId !== null && this.currentPack.HwPackId !== '') {
						this.$refs.common.messageToggle('warn', '客户数量未扫描');
						return;
					}
					// if (this.lotNoCorrect !== 1) {
					// 	this.$refs.common.messageToggle('warn', '工单号校验未完成');
					// 	return;
					// }
					// if (this.dCCorrect !== 1) {
					// 	this.$refs.common.messageToggle('warn', 'DC周期校验未完成');
					// 	return;
					// }
					if (this.deckQRCorrect !== 1 && this.currentPack.PackLevel == 1) {
						this.$refs.common.messageToggle('warn', '单盘标签二维码校验未完成');
						return;
					}
				}
				// 校验客户标签是否已扫描
				if (this.currentPack.PackLevel === 2) {
					if (this.customerNoClass !== 'green') {
						this.$refs.common.messageToggle('warn', '客户物料号未扫描');
						return;
					}
					if (this.qtyClass !== 'green') {
						this.$refs.common.messageToggle('warn', '客户数量未扫描');
						return;
					}
				}
				// 校验所有子包装
				console.info(this.packs)
				if (Object.keys(this.packs).length <= 0) {
					return;
				}
				for (var i = 0; i < this.packs.length; i++) {
					if (this.packs[i].backgroundColor !== 'green') {
						this.$refs.common.messageToggle('warn', '子包装未扫描完成');
						return;
					}
				}

				if (this.asn !== '' && this.asnClass !== 'green') {
					this.$refs.common.dialogToggle('warn', `${this.asn}校验未完成`);
					return;
				}
				if (this.zeroNine !== '' && this.zeroNineClass !== 'green') {
					this.$refs.common.messageToggle('warn', '09码校验未完成');
					return;
				}
				if (this.currentPack.RyPackId !== null && this.currentPack.RyPackId !== '' && this.currentPack
					.PackLevel === 1) {
					// if (this.psn !== '' && this.psnClass !== 'green') {
					// 	this.$refs.common.messageToggle('warn', 'PSN校验未完成');
					// 	return;
					// }
					if (this.qr !== '' && this.qrClass !== 'green') {
						this.$refs.common.messageToggle('warn', 'QR校验未完成');
						return;
					}
				}
				try {
					getRequest(api.packConfirm,
						`?key=${this.$store.getters.getSessionId}&PackNo=${this.currentPack.PackNo}`);
				} catch (err) {
					this.$refs.common.dialogToggle('error', err);
					return;
				}
				this.clearData();
				this.showSummary();
			},
			clearData() {
				this.lotNoCorrect = -1;
				this.dCCorrect = -1;
				this.deckQRCorrect = -1;
				this.productNo = '';
				this.percent = '';
				this.zeroNineCode = '';
				this.psn = '';
				this.psnClass = '';
				this.qr = '';
				this.qrClass = '';
				this.customerNo = '';
				this.customerNoClass = '';
				this.qty = '';
				this.qtyClass = '';
				this.asn = '';
				this.asnClass = 'white';
				this.zeroNine = '';
				this.zeroNineClass = 'white';
				this.packs = [];
				this.currentPack = {};
				this.lsLists = [];
			},
			async showSummary() {
				this.loading = true;
				this.innerPacks = [];
				this.outerPacks = [];
				try {
					const packs1 = await getRequest(api.unCheckPacks,
						`?key=${this.$store.getters.getSessionId}&Level=1`);
					if (packs1 === null || packs1 === '') {
						this.$refs.common.messageToggle('warn', '内包待查无数据');
					} else {
						this.innerPacks = packs1;
					}

					const packs2 = await getRequest(api.unCheckPacks,
						`?key=${this.$store.getters.getSessionId}&Level=2`);
					if (packs2 === null || packs2 === '') {
						this.$refs.common.messageToggle('warn', '外包待查无数据');
					} else {
						this.outerPacks = packs2;
					}

					this.items = ['检查', `内包待查（${this.innerPacks.length}）`,
						`外包待查（${this.outerPacks.length}）`
					];
				} catch (err) {
					this.$refs.common.dialogToggle('error', err);
				}
				this.loading = false;
			},
			deleteControlChar(sourceString) {
				if (!sourceString) return '';
				let sBuilder = [];
				for (let i = 0; i < sourceString.length; i++) {
					let unicode = sourceString.charCodeAt(i);
					if (unicode > 31 && unicode !== 127) {
						sBuilder.push(sourceString[i]);
					}
				}
				return sBuilder.join('');
			},
			async showPack() {
				const packNo = this.scanCode;
				console.info(packNo);
				this.zeroNineCode = '';
				try {
					this.showLoading();
					const remotePack = await getRequest(api.getPack,
							`?key=${this.$store.getters.getSessionId}&PackNo=${packNo}`)
						.then(res => {
							uni.hideLoading();
							return res;
						})
						.catch(error => {
							uni.hideLoading(); // 隐藏加载动画
							throw error;
						});
					if (remotePack === null || remotePack === '' || Object.keys(remotePack).length <= 0) {
						this.$refs.common.dialogToggle('warn', `包装[${packNo}]不存在`);
						return;
					}
					if (remotePack.Confirmed) {
						this.$refs.common.dialogToggle('warn', `包装[${packNo}]已复核`);
						return;
					}
					if (remotePack.Remark !== null && remotePack.Remark !== '' && remotePack.Remark
						.indexOf(
							'云烧录出货验证失败') >= 0) {
						this.$refs.common.messageToggle('warn', remotePack.Remark);
						return;
					}
					this.currentPack = remotePack;
					this.productNo =
						`[${this.currentPack.PackLevel === 1 ? '内' : '外'}]${this.currentPack.PackNo}`;
					// 判断是否需要校验ASN(华为专用)
					var asnNeed = await getRequest(api.asnNeed,
						`?key=${this.$store.getters.getSessionId}&PackNo=${this.currentPack.PackNo}`);
					if (this.currentPack.PackLevel > 1 && asnNeed === true) {
						this.asn = "ASN";
						this.asnClass = 'red';
						this.zeroNine = '09';
						this.zeroNineClass = 'red';
					}
					if (this.currentPack.PackLevel > 1 && this.currentPack.AsnCode09668 !== null && this
						.currentPack
						.AsnCode09668 !== '') {
						this.zeroNineCode = this.currentPack.AsnCode09668;
					}
					if (this.currentPack.PackLevel === 1) {
						this.lsLists = await getRequest(api.getLsList,
							`?key=${this.$store.getters.getSessionId}&PackNo=${this.currentPack.PackNo}`
						);
						if (this.lsLists !== null && this.lsLists !== '' && this.lsLists.length > 0) {
							this.asn = 'LS';
							this.asnClass = 'red';
						}
					}
					this.customerNo = this.currentPack.CusItemNo;
					this.qty = this.currentPack.Qty;
					console.info(this.currentPack)
					// VIVO和传音、小天才不需要扫描客户物料号和数量
					if (this.currentPack.GoodsNameShort !== null && this.currentPack.GoodsNameShort !== '' &&
						this.currentPack.GoodsNameShort.length > 7 && (this.currentPack.GoodsNameShort
							.substring(4, 7) === '669' || this.currentPack.GoodsNameShort.substring(4, 7) === '666') ||
						this.currentPack.GoodsNameShort.indexOf('989-VA') > 0 ||
						(this.currentPack.QrCode !== null && this.currentPack.QrCode !== undefined && this.currentPack
							.QrCode !== '' && this.currentPack.QrCode.startsWith('B042'))) {
						this.customerNoClass = 'green';
						this.qtyClass = 'green';
					}
					// 天珑不需要扫描数量
					if (this.currentPack.PackLevel === 2 && this.currentPack.AsnCode09668 !== null && this.currentPack
						.AsnCode09668.startsWith('O800648')) {
						this.qtyClass = 'green';
					}
					// 荣耀和华为不需要扫描客户物料号
					if (this.currentPack.PackLevel === 1 && ((this.currentPack.HwPackId !== null && this.currentPack
							.HwPackId !== '') || (this.currentPack.RyPackId !== null && this.currentPack
							.RyPackId !== ''))) {
						this.customerNoClass = 'green';
					}
					// 荣耀不需要扫描数量
					if (this.currentPack.PackLevel === 1 && this.currentPack.RyPackId !== null && this.currentPack
						.RyPackId !== '') {
						this.qtyClass = 'green';
					}
					// 北极芯微不需要扫描客户物料号
					if (this.currentPack.CustomerNo == 'S0182') {
						this.customerNoClass = 'green';
					}
					// 奥比不需要扫描数量
					if (this.currentPack.PackLevel === 2 && this.currentPack.GoodsNo === '9011-40400509-01') {
						this.qtyClass = 'green';
					}

					const subPackData = await getRequest(api.subPacks,
						`?key=${this.$store.getters.getSessionId}&PackNo=${this.currentPack.PackNo}`);
					this
						.currentSubPacks = subPackData;
					if (subPackData !== null && subPackData !== '' && subPackData.length > 0) {
						for (var i = 0; i < this.currentSubPacks.length; i++) {
							var obj = {
								number: this.currentSubPacks[i],
								backgroundColor: '',
								color: ''
							};
							this.packs.push(obj);
						}
					}
					this.updatePercent();
				} catch (err) {
					this.$refs.common.dialogToggle('error', err);
				}
			},
			async handleScan() {
				this.scanCode = this.deleteControlChar(this.scanCode);
				console.info(this.currentPack);
				// 扫描新包装
				if (Object.keys(this.currentPack).length <= 0) {
					this.showPack();
					return;
				}
				// 扫描子包装
				if (this.currentSubPacks.includes(this.scanCode)) {
					this.packs.forEach((item, index) => {
						if (item.number === this.scanCode) {
							item.backgroundColor = 'green';
							item.color = 'white';
						}
					});
					console.info(this.packs);
					this.updatePercent();
					return;
				}
				// 扫描客户标签
				if (this.scanCode.indexOf(this.currentPack.CusItemNo) >= 0 && this.scanCode.length <= this
					.currentPack.CusItemNo.length + 2) {
					this.customerNoClass = 'green';
					return;
				}
				// 扫描到数量标签
				var qtyStr = this.scanCode;
				if (qtyStr.startsWith('QTY')) {
					qtyStr.substring(3);
				}
				if (qtyStr.startsWith('Q')) {
					qtyStr = qtyStr.substring(1);
				}
				if (Number(qtyStr) === Number(this.currentPack.Qty)) {
					this.qtyClass = 'green';
					return;
				}
				// 检查LS
				console.info(this.lsLists);
				if (this.lsLists.length > 0 && this.lsLists.includes(this.scanCode)) {
					this.asnClass = 'green';
					return;
				}
				// 检查ASN
				if (this.currentPack.PackLevel === 2 && this.scanCode.startsWith('[)>')) {
					if (this.asn === '') {
						this.$refs.common.messageToggle('warn', '不需要校验ASN');
						return;
					}
					try {
						await getRequest(api.asnChcek,
							`?key=${this.$store.getters.getSessionId}&PackNo=${this.currentPack.PackNo}&Asn=${this.scanCode}`
						);
						this.asnClass = 'green';
						return;
					} catch (err) {
						this.$refs.common.dialogToggle('error', err);
						return;
					}
				}
				// 检查09码
				if (this.scanCode.startsWith('09')) {
					try {
						await getRequest(api.zeroNineChcek,
							`?key=${this.$store.getters.getSessionId}&PackNo=${this.currentPack.PackNo}&Code=${this.scanCode}`
						);
						this.zeroNineCode = 'green';
						return;
					} catch (err) {
						this.$refs.common.dialogToggle('error', err);
						return;
					}
				}

				if ((this.currentPack.HwPackId !== null && this.currentPack.HwPackId !== '') || (this
						.currentPack.RyPackId !== null && this.currentPack.RyPackId !== '')) {
					var dcRev = '';
					if (this.currentPack.HwPackId !== null && this.currentPack.HwPackId !== '') {
						var dc = '';
						if (this.scanCode.startsWith('1D') && this.scanCode.indexOf(' 1Q') >= 0 && this
							.scanCode.indexOf('2D') < 0) {
							dc = this.scanCode.replace('1D', '').Replace(" 1Q", "(");
							dc += ')';

							if (dc !== this.currentPack.DateCode668) {
								this.$refs.common.messageToggle('warn', 'DC周期校验失败');
								return;
							} else {
								this.dCCorrect = 1;
								return;
							}
						}
						if (this.scanCode.startsWith('1D') && this.scanCode.indexOf(' 1Q') >= 0 && this
							.scanCode.indexOf('2D') >= 0) {
							dc = this.scanCode.replace('1D', '').Replace(" 1Q", "(").Replace(" 2D", ")/")
								.Replace(" 2Q", "(");
							dc += ')';

							const dcArray668 = this.currentPack.DateCode668.split('/');
							dcRev = '';
							dcArray668.forEach((item, index) => {
								dcRev += `${item}/`;
							});
							// 去除字符串末尾的斜杠
							dcRev = dcRev.replace(/\/+$/, '');
							if (dc !== this.currentPack.DateCode668 && dc !== dcRev) {
								this.$refs.common.messageToggle('warn', 'DC周期校验失败');
								return;
							} else {
								this.dCCorrect = 1;
								return;
							}
						}
					}
					// 检查工单号
					if (this.scanCode.startsWith('1T')) {
						this.lotNoCorrect = 0;
						const gd = this.scanCode.substring(2);
						if (gd !== this.currentPack.LotCode) {
							this.$refs.common.messageToggle('warn', '工单号校验失败');
							return;
						} else {
							this.lotNoCorrect = 1;
							return;
						}
					}
					// 检查DC周期
					if (this.scanCode.startsWith('9D')) {
						this.dCCorrect = 0;
						const dc = this.scanCode.substring(2);
						if (dc.length === 4) {
							if (dc !== this.currentPack.DateCode) {
								this.$refs.common.messageToggle('warn', 'DC周期校验失败');
								return;
							} else {
								this.dCCorrect = 1;
								return;
							}
						}
						if (dc.length === 9 && dc.indexOf('/') === 4) {
							var dcArray = this.currentPack.DateCode.split('/');
							dcRev = '';
							dcArray.forEach((item, index) => {
								dcRev += `${item}/`;
							});
							// 去除字符串末尾的斜杠
							dcRev = dcRev.replace(/\/+$/, '');
							if (dc !== this.currentPack.DateCode && dc !== dcRev) {
								this.$refs.common.messageToggle('warn', 'DC周期校验失败');
								return;
							} else {
								this.dCCorrect = 1;
								return;
							}
						}
					}
					if (this.scanCode.startsWith('[)>') === false && this.scanCode.indexOf(this.currentPack
							.DateCode)) {
						this.dCCorrect = 1;
						return;
					}

					// PSN校验
					if (this.scanCode.startsWith('R') && this.scanCode.indexOf('S100Z0239S') >= 0) {
						try {
							var psnCheck = await getRequest(api.psnCheck,
								`?key=${this.$store.getters.getSessionId}&PackNo=${this.currentPack.PackNo}&Psn=${this.scanCode}`
							);
							if (psnCheck === false) {
								this.$refs.common.messageToggle('warn', 'PSN校验失败');
							} else {
								this.psn = 'PSN';
								this.psnClass = 'green';
							}
							return;
						} catch (err) {
							this.$refs.common.dialogToggle('error', err);
							return;
						}
					}

					// QR校验
					console.info(this.scanCode)
					if (this.scanCode.startsWith('[)>') && this.currentPack.PackLevel === 1 && this.scanCode
						.indexOf('VZ0239S') >= 0 && this.scanCode.indexOf('<GS>') < 0) {
						try {
							var qrCheck = await getRequest(api.qrCheck,
								`?key=${this.$store.getters.getSessionId}&PackNo=${this.currentPack.PackNo}&QR=${this.scanCode}`
							);
							if (qrCheck === false) {
								this.$refs.common.messageToggle('warn', 'QR校验失败');
							} else {
								this.qr = 'QR';
								this.qrClass = 'green';
							}
							return;
						} catch (err) {
							this.$refs.common.dialogToggle('error', err);
							return;
						}
					}

					// 单盘标签二维码
					if (this.currentPack.PackLevel === 1 && this.scanCode.startsWith('[)>') && this.scanCode.indexOf(
							'<GS>') >= 0) {
						try {
							var ryOrHonorDeckQRCheck = await getRequest(api.ryOrHonorDeckQRCheck,
								`?key=${this.$store.getters.getSessionId}&PackNo=${this.currentPack.PackNo}&QR=${this.scanCode}`
							);
							if (ryOrHonorDeckQRCheck === false) {
								this.$refs.common.messageToggle('warn', '单盘标签二维码校验失败');
							} else {
								this.deckQRCorrect = 1;
							}
							return;
						} catch (err) {
							this.$refs.common.dialogToggle('error', err);
							return;
						}
					}
				}
				this.$refs.common.messageToggle('warn', `扫描到的条码[${this.scanCode}]无效`);
				return;
			},
			updatePercent() {
				if (this.packs.length === 0) {
					this.percent = '';
				}
				let check = 0;
				this.packs.forEach((item, index) => {
					if (item.backgroundColor === 'green') {
						check++;
					}
				});
				this.percent = `${check}/${this.packs.length}`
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
		},
	};
</script>

<style>
	.main {
		padding: 25px;
		max-height: 88vh;
		overflow: auto;
	}

	.tabPage {
		padding: 15px;
	}

	.check-row {
		height: 35px;
		line-height: 35px;
	}

	label {
		font-weight: bold;
	}

	.white {
		color: white;
	}

	.green {
		color: white;
		background-color: green;
	}

	.red {
		color: white;
		background-color: red;
	}

	.green-bg {
		background-color: green !important;
	}

	.itemColumnCount {
		margin-top: auto;
		width: 100%;
		position: fixed;
		bottom: 60px;
		left: 0;
		right: 0;
		height: 70px;
		line-height: 35px;
		background-color: #D3D3D3;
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