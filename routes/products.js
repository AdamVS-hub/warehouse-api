const express = require('express');
const router = express.Router();
const crypto = require("crypto");
const { readData, writeData} = require('../storage');

router.get('/', async (req, res) => {
    const data = await readData('products');
    if (!req.query.category){
        return res.status(200).json(data);
    }
    const {category} = req.query
    const wanted = category.toLowerCase()
    const categoryData = data.filter((p) => p.category.toLowerCase() === wanted)
    return res.status(200).json(categoryData);

});
router.post('/', async (req, res) => {
    if (req.body === undefined || req.body === null){
        return res.status(400).json({error: "Missing request body"});
    }
    const {name, sku, category, unitPrice, reorderLevel} = req.body;
    if (!name || !sku || !category || unitPrice === undefined || reorderLevel === undefined) {
        return res.status(400).json({error: "Missing required fields"});
    }
    if (typeof unitPrice !== "number" || typeof reorderLevel !== "number" || typeof name !== "string" || typeof sku !== "string" || typeof category !== "string"){
        return res.status(400).json({error: "type error"})
    }
    if (unitPrice < 0 || reorderLevel< 0){
        return res.status(400).json({error: "price or reorderLevel can't be negative"});
    }
    const data = await readData('products');
    for (const product of data) {
        if (product.sku === sku) {
            return res.status(409).json({error: "Product with this SKU already exists"});
        }
    }

    const newProduct = {productId: crypto.randomUUID(),
        name: name,
        sku: sku,
        category: category,
        unitPrice: unitPrice,
        reorderLevel: reorderLevel
    };
    data.push(newProduct);
    await writeData('products', data);
    return res.status(201).json(newProduct);
});
router.get("/:id", async (req, res) => {
    const { id } = req.params;
    const data = await readData("products");
    const product = data.find((p) => p.productId === id );

    if (!product) return res.status(404).json({error: "product not found"});

    return res.status(200).json(product)


});
module.exports = router;