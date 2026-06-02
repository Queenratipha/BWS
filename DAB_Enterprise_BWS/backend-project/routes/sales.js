const express = require('express');
const router = express.Router();
const db = require('../db');

const auth = (req, res, next) => {
  if (!req.session.user) return res.status(401).json({ error: 'Unauthorized' });
  next();
};

// Create sale
router.post('/', auth, async (req, res) => {
  const { ProductID, SoldQuantity, SoldUnitPrice, SalesDate } = req.body;
  try {
    // Check stock
    const [stock] = await db.query('SELECT RemainingQuantity FROM stockstatus WHERE ProductID=?', [ProductID]);
    if (!stock.length || stock[0].RemainingQuantity < SoldQuantity) {
      return res.status(400).json({ error: 'Insufficient stock' });
    }
    await db.query(
      'INSERT INTO sales (ProductID, SoldQuantity, SoldUnitPrice, SalesDate) VALUES (?, ?, ?, ?)',
      [ProductID, SoldQuantity, SoldUnitPrice, SalesDate]
    );
    // Update stock
    await db.query(
      'UPDATE stockstatus SET SoldQuantity = SoldQuantity + ? WHERE ProductID=?',
      [SoldQuantity, ProductID]
    );
    res.json({ message: 'Sale recorded' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Get all sales
router.get('/', auth, async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT s.SaleID, p.ProductName, s.SoldQuantity, s.SoldUnitPrice, s.SoldTotalPrice, s.SalesDate
       FROM sales s JOIN product p ON s.ProductID = p.ProductID ORDER BY s.SalesDate DESC`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update sale
router.put('/:id', auth, async (req, res) => {
  const { SoldQuantity, SoldUnitPrice, SalesDate } = req.body;
  try {
    const [old] = await db.query('SELECT * FROM sales WHERE SaleID=?', [req.params.id]);
    if (!old.length) return res.status(404).json({ error: 'Sale not found' });
    const diff = SoldQuantity - old[0].SoldQuantity;
    const [stock] = await db.query('SELECT RemainingQuantity FROM stockstatus WHERE ProductID=?', [old[0].ProductID]);
    if (diff > 0 && stock[0].RemainingQuantity < diff) {
      return res.status(400).json({ error: 'Insufficient stock' });
    }
    await db.query(
      'UPDATE sales SET SoldQuantity=?, SoldUnitPrice=?, SalesDate=? WHERE SaleID=?',
      [SoldQuantity, SoldUnitPrice, SalesDate, req.params.id]
    );
    await db.query(
      'UPDATE stockstatus SET SoldQuantity = SoldQuantity + ? WHERE ProductID=?',
      [diff, old[0].ProductID]
    );
    res.json({ message: 'Sale updated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete sale
router.delete('/:id', auth, async (req, res) => {
  try {
    const [old] = await db.query('SELECT * FROM sales WHERE SaleID=?', [req.params.id]);
    if (!old.length) return res.status(404).json({ error: 'Sale not found' });
    await db.query('DELETE FROM sales WHERE SaleID=?', [req.params.id]);
    await db.query(
      'UPDATE stockstatus SET SoldQuantity = SoldQuantity - ? WHERE ProductID=?',
      [old[0].SoldQuantity, old[0].ProductID]
    );
    res.json({ message: 'Sale deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Daily sales report
router.get('/report/daily', auth, async (req, res) => {
  const { date } = req.query;
  try {
    const [rows] = await db.query(
      `SELECT p.ProductName, s.SoldQuantity, s.SoldUnitPrice, s.SoldTotalPrice, s.SalesDate
       FROM sales s JOIN product p ON s.ProductID = p.ProductID
       WHERE s.SalesDate = ? ORDER BY s.SaleID`,
      [date]
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
