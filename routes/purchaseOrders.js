const express = require('express');
const crypto = require('crypto');
const router = express.Router();

const {readData, writeData} = require('../storage');
const purchaseOrderCalculate = require('../purchaseOrderCalculator');

router.get('/', async (req, res) => {
    const data = await readData('purchaseOrders');
    return res.status(200).json(data);
});
router.post('/', async (req, res) => {
    if (!req.body){
        return res.status(400).json({error: "missing request body"});
    }
    const {supplierId, items} = req.body;
    if (!supplierId || !items || !Array.isArray(items) || items.length === 0){
        return res.status(400).json({error: "missing required fields"});
    }

    for (let item of items){
        if (!item || !item.productId || !Number.isInteger(item.quantity) || item.quantity <= 0) return res.status(400).json({error: "each item needs a productId and a positive whole-number quantity"});
    }

    const supplierRecord = await readData('suppliers');
    const productRecord = await readData('products');
    const purchaseOrderRecord = await readData('purchaseOrders');

    const supplier = supplierRecord.some((s) => s.supplierId === supplierId);
    if (!supplier) return res.status(400).json({error: "supplier doesn't exist"});

    const orderItems = [];
    for (let item of items) {
        const product = productRecord.find((p) => p.productId === item.productId);
        if (!product) return res.status(400).json({error: "invalid product ordered"});
        orderItems.push({
            productId: item.productId,
            quantity: item.quantity,
            unitPrice: product.unitPrice,
            receivedQuantity: 0
        });
    }
    const total = purchaseOrderCalculate(orderItems);

    const newPurchaseOrder = {
        purchaseOrderId: crypto.randomUUID(),
        supplierId: supplierId,
        items: orderItems,
        status: "pending",
        totalAmount: total,
        orderDate: new Date().toISOString()
    };
    purchaseOrderRecord.push(newPurchaseOrder);
    await writeData('purchaseOrders', purchaseOrderRecord);
    return res.status(201).json(newPurchaseOrder);
});
router.get('/:id', async (req, res) => {
    const {id} = req.params;

    const purchaseOrderRecord = await readData('purchaseOrders');
    const purchaseOrder = purchaseOrderRecord.find(p => p.purchaseOrderId === id);

    if (!purchaseOrder) return res.status(404).json({error: "purchase order not found"});

    return res.status(200).json(purchaseOrder);
});

module.exports = router;