const express = require('express');
const router = express.Router();
const db = require('../db');

const auth = (req, res, next) => {
  if (!req.session.user) return res.status(401).json({ error: 'Unauthorized' });
  next();
};

// Get all stock status
router.get('/', auth, async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT ss.StockID, p.ProductName, ss.AvailableQuantity, ss.SoldQuantity, ss.RemainingQuantity
       FROM stockstatus ss JOIN product p ON ss.ProductID = p.ProductID`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Update stock
router.put('/:id', auth, async (req, res) => {
  const { AvailableQuantity, SoldQuantity } = req.body;
  try {
    await db.query(
      'UPDATE stockstatus SET AvailableQuantity=?, SoldQuantity=? WHERE StockID=?',
      [AvailableQuantity, SoldQuantity, req.params.id]
    );
    res.json({ message: 'Stock updated' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Delete stock entry
router.delete('/:id', auth, async (req, res) => {
  try {
    await db.query('DELETE FROM stockstatus WHERE StockID=?', [req.params.id]);
    res.json({ message: 'Stock entry deleted' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// Daily stock report
router.get('/report/daily', auth, async (req, res) => {
  try {
    const [rows] = await db.query(
      `SELECT p.ProductName, ss.AvailableQuantity AS StoredQuantity, ss.SoldQuantity, ss.RemainingQuantity
       FROM stockstatus ss JOIN product p ON ss.ProductID = p.ProductID`
    );
    res.json(rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

module.exports = router;
