const express = require('express');
const router = express.Router();
const db = require('../db');

const auth = (req, res, next) => {
  if (!req.session.user) return res.status(401).json({ error: 'Unauthorized' });
  next();
};

// Create product
router.post('/', auth, async (req, res) => {
  const { ProductName, Category, Quantity, UnitPrice } = req.body;
  try {
    const [result] = await db.query(
      'INSERT INTO product (ProductName, Category, Quantity, UnitPrice) VALUES (?, ?, ?, ?)',
      [ProductName, Category, Quantity, UnitPrice]
    );
    // Auto-create stock status entry
    await db.query(
      'INSERT INTO stockstatus (ProductID, AvailableQuantity, SoldQuantity) VALUES (?, ?, 0) ON DUPLICATE KEY UPDATE AvailableQuantity = ?',
      [result.insertId, Quantity, Quantity]
    );
    res.json({ message: 'Product added', id: result.insertId });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get all products
router.get('/', auth, async (req, res) => {
  try {
    const [rows] = await db.query('SELECT * FROM product');
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update product
router.put('/:id', auth, async (req, res) => {
  const { ProductName, Category, Quantity, UnitPrice } = req.body;
  try {
    await db.query(
      'UPDATE product SET ProductName=?, Category=?, Quantity=?, UnitPrice=? WHERE ProductID=?',
      [ProductName, Category, Quantity, UnitPrice, req.params.id]
    );
    await db.query(
      'UPDATE stockstatus SET AvailableQuantity=? WHERE ProductID=?',
      [Quantity, req.params.id]
    );
    res.json({ message: 'Product updated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete product
router.delete('/:id', auth, async (req, res) => {
  try {
    await db.query('DELETE FROM product WHERE ProductID=?', [req.params.id]);
    res.json({ message: 'Product deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
