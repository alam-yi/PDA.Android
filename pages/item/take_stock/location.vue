<template>
	<view class="main">
		<uni-segmented-control :current="current" :values="items" style-type="button" @clickItem="onClickItem" />
		<!-- 未盘点 -->
		<view v-if="current === 0" class="tabPage">
			<uni-table border :loading='loading' emptyText="暂无更多数据">
				<uni-tr>
					<uni-th width="150" align="center">库位号</uni-th>
				</uni-tr>
				<uni-tr v-for="(item, index) in counteds" :key="index">
					<uni-td align="center"> {{ item }} </uni-td>
				</uni-tr>
			</uni-table>
		</view>
		<!-- 盘点中 -->
		<view v-if="current === 1" class="tabPage">
			<uni-table border :loading='loading' emptyText="暂无更多数据">
				<uni-tr>
					<uni-th width="150" align="center">库位号</uni-th>
				</uni-tr>
				<uni-tr v-for="(item, index) in unCounteds" :key="index">
					<uni-td align="center"> {{ item }} </uni-td>
				</uni-tr>
			</uni-table>
		</view>
	</view>
	<view>
		<!-- 公共组件 -->
		<common ref="common" />
	</view>
</template>

<script>
	import api from '@/api';
	import {
		getRequest,
		postRequest
	} from '@/common/request.js';
	import common from '@/components/common.vue';
	import {
		Enums
	} from '@/common/enums.js';
	import Footer from '../../footer.vue';

	export default {
		data() {
			return {
				items: ['未盘点（0）', '盘点中（0）'],
				sessionId: this.$store.getters.getSessionId,
				current: 0,
				selectedRow: -1,
				loading: false,
				counteds: [],
				unCounteds: [],
			}
		},
		components: {
			Footer,
			common,
		},
		onLoad(option) {
			this.loading = true;
			this.ticketNo = option.ticketNo;
			this.getUnFinishLocation();
			this.loading = false;
		},
		methods: {
			onClickItem(e) {
				if (this.current !== e.currentIndex) {
					this.current = e.currentIndex;
					this.selectedRow = -1;
				}
			},
			async getUnFinishLocation() {
				try {
					const locations = await getRequest(api.unFinishLocation,
						`?key=${this.sessionId}&TicketNo=${this.ticketNo}`
					);
					let doing = 0
					let unDo = 0;
					for (var i = 0; i < locations.length; i++) {
						if (locations[i].Status === Enums.InventoryLocationStatus_Counting) {
							this.unCounteds.push(locations[i].LocationNo);
							doing++;
						} else {
							this.counteds.push(locations[i].LocationNo);
							unDo++;
						}
					}
					this.items = [`未盘点（${unDo}）`, `盘点中（${doing}）`];
				} catch (err) {
					this.$refs.common.dialogToggle('error', err);
				}
			},
		},
	}
</script>

<style>
	.main {
		padding: 15px;
		max-height: 88vh;
		overflow: auto;
	}

	.tabPage {
		padding: 15px;
	}
</style>