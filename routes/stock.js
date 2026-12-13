const express = require('express');
const crypto = require('crypto');
const router = express.Router();

const {readData, writeData} = require('../storage');

router.get('/', async (req, res) => {
    let data = await readData('stock');

    const {productId, warehouseId} = req.query;

    if (productId){
        data = data.filter((s) => s.productId === productId);
    }
    if (warehouseId){
        data = data.filter((s) => s.warehouseId === warehouseId);
    }
    return res.status(200).json(data);
});
router.post('/', async (req, res) => {
    if (req.body === undefined || req.body === null){
        return res.status(400).json({error: "Missing request body"});
    }
    const {productId, warehouseId, quantity} = req.body;

    if ( !productId || !warehouseId || quantity === undefined){
        return res.status(400).json({error: "Missing required fields"});
    }
    if (typeof quantity !== "number" || quantity < 0) return res.status(400).json({error: "quantity should be number and can't be negative"});

    const productRecords = await readData('products');
    const warehouseRecords = await readData('warehouses');
    
    const product = productRecords.some((p) => p.productId === productId);
    const warehouse = warehouseRecords.some((w) => w.warehouseId === warehouseId);

    if (!product || !warehouse){
        return res.status(400).json({error: "Invalid/unknown stock info"});
    }
    const newStock = {
        stockRecordId: crypto.randomUUID(),
        productId: productId,
        warehouseId: warehouseId,
        quantity: quantity,
        lastUpdated: new Date().toISOString()
    };
    const stockRecords = await readData('stock');
    stockRecords.push(newStock);
    await writeData('stock', stockRecords);
    return res.status(201).json(newStock);
});

module.exports = router;