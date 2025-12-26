<template>
	<view class="container">
		<uni-row>
			<uni-col :span="4"><label class="label-center">部门：</label></uni-col>
			<uni-col :span="20">
				<song-data-picker :localdata="departments" popup-title="请选择部门" :openSearch="true"
					:searchFn="deptSearchFn" @change="deptOnchange" />
			</uni-col>
		</uni-row>
		<uni-row>
			<uni-col :span="4"><label class="label-center">位置：</label></uni-col>
			<uni-col :span="20">
				<song-data-picker :localdata="positions" popup-title="请选择位置" :openSearch="true"
					:searchFn="positionSearchFn" @change="positionOnchange" />
			</uni-col>
		</uni-row>
		<view class="summary" v-if="this.showFlag">
			<uni-row class="summary-row" :width="730">
				<uni-col>
					<label class="summary-col-lb">货主组织：</label><label>{{ summary.OwnerOrgName }}</label>
				</uni-col>
			</uni-row>
			<uni-row class="summary-row" :width="730">
				<uni-col>
					<label class="summary-col-lb">资产类别：</label><label>{{ summary.GoodsNo }}</label>
				</uni-col>
			</uni-row>
			<uni-row class="summary-row" :width="730">
				<uni-col>
					<label class="summary-col-lb">卡片编码：</label><label>{{ itemInfo.GoodsName }}</label>
				</uni-col>
			</uni-row>
			<uni-row class="summary-row" :width="730">
				<uni-col>
					<label
						class="summary-col-lb">资产名称：</label><label>{{ itemInfo.Qty && itemInfo.Unit ? itemInfo.Qty + ' ' + itemInfo.Unit : '' }}</label>
				</uni-col>
			</uni-row>
			<uni-row class="summary-row" :width="730">
				<uni-col>
					<label class="summary-col-lb">单位：</label><label>{{ itemInfo.WarehouseNo }}</label>
				</uni-col>
			</uni-row>
			<uni-row class="summary-row" :width="730">
				<uni-col>
					<label class="summary-col-lb">规格型号：</label><label>{{ itemInfo.LocationNo }}</label>
				</uni-col>
			</uni-row>
			<uni-row class="summary-row" :width="730">
				<uni-col>
					<label
						class="summary-col-lb">账存资产位置：</label><label>{{ parseDateFromISOString(itemInfo.ProductDate) }}</label>
				</uni-col>
			</uni-row>
			<uni-row class="summary-row" :width="730">
				<uni-col>
					<label class="summary-col-lb">账存使用部门：</label><label>{{ itemInfo.IsFreeze ? '是' : '否' }}</label>
				</uni-col>
			</uni-row>
			<uni-row class="summary-row" :width="730">
				<uni-col>
					<label class="summary-col-lb">账存使用人：</label><label>{{ parseItemStatus(itemInfo.Status) }}</label>
				</uni-col>
			</uni-row>
		</view>

	</view>
	<view class="tool">
		<uni-row>
			<uni-col :span="12">
				<button type="primary" @click="handleClear" class="bottom-button">清空</button>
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
	import common from '@/components/common.vue';
	import scan from '@/uni_modules/xw-scan/components/xw-scan/xw-scan.vue'
	import songDataPicker from '@/uni_modules/song-data-picker/components/song-data-picker/song-data-picker.vue'
	import {
		Enums
	} from '@/common/enums.js';
	import Footer from '../../footer.vue';

	export default {
		data() {
			return {
				departments: [],
				deptName: '', // 当前选中的部门值
				positions: [],
				positionName: '', // 当前选中的位置值
				summary: {}
			};
		},
		components: {
			Footer,
			common,
			scan,
			songDataPicker
		},
		mounted() {
			this.showLoading();
			this.getRDepartments();
			this.getRPositions();
			this.hideLoading();
		},
		methods: {
			async getRDepartments(input) {
				if (input === undefined) {
					input = '';
				}
				try {
					const data = await getRequest(api.getRDepartments,
						`?key=${this.$store.getters.getSessionId}&FName=${input}`);
					if (data === null || data === undefined || data.length <= 0) {
						return;
					}
					this.departments = data.map(s => ({
						text: s.FName,
						value: s.FNumber
					}));
					console.info(this.departments)
				} catch (e) {
					this.$refs.common.dialogToggle('error', err);
				}
			},
			async getRPositions(input) {
				if (input === undefined) {
					input = '';
				}
				try {
					const data = await getRequest(api.getRPositions,
						`?key=${this.$store.getters.getSessionId}&FName=${input}`);
					if (data === null || data === undefined || data.length <= 0) {
						return;
					}
					this.positions = data.map(s => ({
						text: s.FName,
						value: s.FNumber
					}));
					console.info(this.departments)
				} catch (e) {
					this.$refs.common.dialogToggle('error', err);
				}
			},
			deptOnchange(e) {
				const value = e.detail.value;
				this.deptName = value[0].text;
			},
			deptSearchFn(searchList, searchWord) {
				return searchList.filter(x => x.searchText.includes(searchWord));
			},
			positionSearchFn(searchList, searchWord) {
				return searchList.filter(x => x.searchText.includes(searchWord));
			},
			positionOnchange(e) {
				const value = e.detail.value;
				this.positionName = value[0].text;
			},
			showLoading() {
				uni.showLoading({
					title: '加载中...',
					mask: true // 是否显示透明蒙层，防止触摸穿透，默认为 false});
				});
			},
			hideLoading() {
				uni.hideLoading();
			},
		},
	};
</script>

<style scoped>
	.container {
		/* 设置最大高度为视口高度的90% */
		max-height: 88vh;
		/* 如果内容超出，允许滚动 */
		overflow: auto;
		padding: 15px;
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

	.highlight {
		background-color: #5fc7e6 !important;
	}

	.label-center {
		line-height: 38px;
		display: inline-block;
		vertical-align: middle;
	}
</style>