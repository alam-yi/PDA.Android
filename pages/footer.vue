<template>
	<view class="footer">
		<uni-row>
			<uni-col :offset="2" :span="6" class="footer-col">
				{{ this.$store.getters.getServer }}
			</uni-col>
			<uni-col :span="11" class="footer-col">
				{{ this.$store.getters.getFullWarehouse }}
			</uni-col>
			<uni-col :span="3" class="footer-col">
				{{ this.$store.getters.getUsername }}
			</uni-col>
		</uni-row>
	</view>
</template>

<script>
</script>

<style>
	.footer {
		margin-top: auto;
		width: 100%;
		position: fixed;
		bottom: 0;
		left: 0;
		right: 0;
		background-color: aliceblue;
	}

	.footer-col {
		font-size: x-small;
		height: 20px;
		line-height: 20px;
	}
</style>