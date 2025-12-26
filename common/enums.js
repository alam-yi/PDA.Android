export const Enums = {
	// ItemStatus
	ItemStatus_NoInvalid: 0, // 未生效
	ItemStatus_TobeStocking: 1, // 待入库
	ItemStatus_InStock: 2, // 在库
	ItemStatus_OutStock: 3, // 已出库
	ItemStatus_TobeCheck: 4, //待检验
	ItemStatus_DistributedTransferInComplete: 5, // 分布式调入完成

	// ItemStatus 中文值
	ItemStatus_Val_NoInvalid: '未生效',
	ItemStatus_Val_TobeStocking: '待入库',
	ItemStatus_Val_InStock: '在库',
	ItemStatus_Val_OutStock: '已出库',
	ItemStatus_Val_TobeCheck: '待检验',
	ItemStatus_Val_DistributedTransferInComplete: '分布式调入完成',

	// IqcStatus
	IqcStatus_NoCheck: 0, // 未检验
	IqcStatus_Pass: 1, // 检验通过
	IqcStatus_NotPass: 2, // 检验未通过
	IqcStatus_SpecialPurchase: 3, // 特殊采购
	IqcStatus_SelectUse: 4, // 挑选使用
	IqcStatus_Processing: 5, // 加工处理

	// IqcStatus 中文值
	IqcStatus_Val_NoCheck: '未检验',
	IqcStatus_Val_Pass: '检验通过',
	IqcStatus_Val_NotPass: '检验未通过',
	IqcStatus_Val_SpecialPurchase: '特殊采购',
	IqcStatus_Val_SelectUse: '挑选使用',
	IqcStatus_Val_Processing: '加工处理',

	// ItemStockInType
	ItemStockInType_Restock: 0,
	ItemStockInType_ReturnMaterials: 1,
	ItemStockInType_OutsourceReturnMaterials: 3,
	ItemStockInType_Other: 2,

	// ItemStockInType 中文值
	ItemStockInType_Val_Restock: '进货',
	ItemStockInType_Val_ReturnMaterials: '退料',
	ItemStockInType_Val_OutsourceReturnMaterials: '委外退料',
	ItemStockInType_Val_Other: '其他',

	// ScanType
	ScanType_StockIn: 1,
	ScanType_StockOut: 2,
	ScanType_TakeStock: 3,
	ScanType_Check: 4,
	ScanType_Tranasfer: 5,
	ScanType_Receive: 6,
	ScanType_IqcInspect: 7,

	// ScanType 中文值
	ScanType_Val_StockIn: '入库单',
	ScanType_Val_StockOut: '出库单',
	ScanType_Val_TakeStock: '盘点单',
	ScanType_Val_Check: '检验单',
	ScanType_Val_Tranasfer: '调拨单',
	ScanType_Val_Receive: '收料单',
	ScanType_Val_IqcInspect: 'IQC检验单',

	// LockTicketType
	LockTicketType_Transfer: 4,
	LockTicketType_StockIn: 5,
	LockTicketType_StockOut: 6,

	// LockTicketType 中文值
	LockTicketType_Val_Transfer: '调拨单',
	LockTicketType_Val_StockIn: '入库单',
	LockTicketType_Val_StockOut: '出库单',

	// LogisticStatus
	LogisticStatus_Add: 0,
	LogisticStatus_Printed: 1,
	LogisticStatus_Shipped: 2,
	LogisticStatus_Received: 3,
	LogisticStatus_Acceptance: 4,
	LogisticStatus_Delivered: 6,

	// LogisticStatus 中文值
	LogisticStatus_Val_Add: '新增',
	LogisticStatus_Val_Printed: '已打印',
	LogisticStatus_Val_Shipped: '已发货',
	LogisticStatus_Val_Received: '已收货',
	LogisticStatus_Val_Acceptance: '验收',
	LogisticStatus_Val_Delivered: '已交货',

	// StockOutType
	StockOutType_ItemMaterialsOut: 1,
	StockOutType_ItemOther: 2,
	StockOutType_ItemReturnOut: 3,
	StockOutType_ItemSalesOut: 4,

	// StockOutType 中文值
	StockOutType_Val_ItemMaterialsOut: '领料出库',
	StockOutType_Val_ItemOther: '其他',
	StockOutType_Val_ItemReturnOut : '退货出库',
	StockOutType_Val_ItemSalesOut : '销售出库',

	// InventoryLocationStatus
	InventoryLocationStatus_Uncounted: 0,
	InventoryLocationStatus_Counting: 1,
	InventoryLocationStatus_EndCounted: 2,

	// InventoryLocationStatus 中文值
	InventoryLocationStatus_Val_Uncounted: '未盘点',
	InventoryLocationStatus_Val_Counting: '盘点中',
	InventoryLocationStatus_Val_EndCounted: '盘点结束',

	// InventoryStatus
	InventoryStatus_NoDisk: 0,
	InventoryStatus_DiskTo: 1,
	InventoryStatus_Surplus: 2,

	// InventoryStatus 中文值
	InventoryStatus_Val_NoDisk: '未盘',
	InventoryStatus_Val_DiskTo: '盘到',
	InventoryStatus_Val_Surplus: '盘盈',

	// TransferStatus
	TransferStatus_Out: 1,
	TransferStatus_In: 2,
	TransferStatus_Reviewed: 3,
	TransferStatus_DistributedOut: 4,
	TransferStatus_DistributedIn: 5,
	TransferStatus_DistributedReviewed: 6,

	// TransferStatus 中文值
	TransferStatus_Val_Out: '调出中',
	TransferStatus_Val_In: '调入中',
	TransferStatus_Val_Reviewed: '已审核',
	TransferStatus_Val_DistributedOut: '分布式调出中',
	TransferStatus_Val_DistributedIn: '分布式调入中',
	TransferStatus_Val_DistributedReviewed: '分布式已审核',

	// TransferType
	TransferType_InternalTransfer: 0,
	TransferType_Out: 1,
	TransferType_In: 2,
	TransferType_CrossTransfer: 3,

	// TransferType 中文值
	TransferType_Val_InternalTransfer: '内部调拨',
	TransferType_Val_Out: '调出',
	TransferType_Val_In: '调入',
	TransferType_Val_CrossTransfer: '跨组织调拨',

	// ItemTransferScanStatus
	ItemTransferScanStatus_OutScaned: 0,
	ItemTransferScanStatus_InScaned: 1,

	// ItemTransferScanStatus 中文值
	ItemTransferScanStatus_Val_OutScaned: '调出已扫描',
	ItemTransferScanStatus_Val_InScaned: '调入已扫描',

	// ProductStatus
	ProductStatus_TobeStocking: 0, // 待入库
	ProductStatus_InStock: 1, // 在库
	ProductStatus_OutStock: 2, // 已出库
	ProductStatus_DistributedTransferInComplete: 4, // 分布式调入完成

	// ProductStatus 中文值
	ProductStatus_Val_TobeStocking: '待入库',
	ProductStatus_Val_InStock: '在库',
	ProductStatus_Val_OutStock: '已出库',
	ProductStatus_Val_DistributedTransferInComplete: '分布式调入完成',

	// ProductStockInType
	ProductStockInType_Production: 0, // 生产
	ProductStockInType_Cancellation: 1, // 销退
	ProductStockInType_Other: 2, // 其他

	// ProductStockInType 中文值
	ProductStockInType_Val_Production: '生产',
	ProductStockInType_Val_Cancellation: '销退',
	ProductStockInType_Val_Other: '其他',

	// ProductStockOutType
	ProductStockOutType_Sales: 0, // 销货
	ProductStockOutType_ProductionReturn: 1, // 生产退回
	ProductStockOutType_OtherFinishedStockOut: 2, // 成品其他出库	

	// ProductStockOutType 中文值
	ProductStockOutType_Val_Sales: '销货',
	ProductStockOutType_Val_ProductionReturn: '生产退回',
	ProductStockOutType_Val_OtherFinishedStockOut: '成品其他出库',
};