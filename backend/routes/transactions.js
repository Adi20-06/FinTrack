
const express = require('express');
const router = express.Router();
const db = require('../db');
const protect = require('../middleware/auth');

// All routes require authentication
router.use(protect);

// ─────────────────────────────────────────────
// Helper: Validate YYYY-MM-DD dates
// ─────────────────────────────────────────────
const isValidDate = (date) => {
  if (typeof date !== 'string' || !/^\d{4}-\d{2}-\d{2}$/.test(date)) {
    return false;
  }

  const parsed = new Date(`${date}T00:00:00Z`);

  return (
    !Number.isNaN(parsed.getTime()) &&
    parsed.toISOString().slice(0, 10) === date
  );
};

// ─────────────────────────────────────────────
// ROUTE 1: GET /api/transactions
// Get logged-in user's transactions
// ─────────────────────────────────────────────
router.get('/', async (req, res) => {
  try {
    const userId = req.user.id;
    const { month, year, type, category_id, limit = '50' } = req.query;

    const parsedLimit = Number(limit);

    if (!Number.isInteger(parsedLimit) || parsedLimit < 1 || parsedLimit > 100) {
      return res.status(400).json({
        message: 'Limit must be between 1 and 100.'
      });
    }

    let query = `
      SELECT
        t.id, t.type, t.amount, t.description, t.date, t.notes,
        c.name AS category_name,
        c.icon AS category_icon,
        c.color AS category_color,
        a.name AS account_name
      FROM transactions t
      LEFT JOIN categories c ON t.category_id = c.id
      LEFT JOIN accounts a ON t.account_id = a.id
      WHERE t.user_id = ?
    `;

    const params = [userId];

    if (month !== undefined) {
      const m = Number(month);
      if (!Number.isInteger(m) || m < 1 || m > 12) {
        return res.status(400).json({ message: 'Invalid month.' });
      }
      query += ' AND MONTH(t.date) = ?';
      params.push(m);
    }

    if (year !== undefined) {
      const y = Number(year);
      if (!Number.isInteger(y) || y < 2000 || y > 2100) {
        return res.status(400).json({ message: 'Invalid year.' });
      }
      query += ' AND YEAR(t.date) = ?';
      params.push(y);
    }

    if (type !== undefined) {
      if (!['income', 'expense'].includes(type)) {
        return res.status(400).json({ message: 'Invalid transaction type.' });
      }
      query += ' AND t.type = ?';
      params.push(type);
    }

    if (category_id !== undefined) {
      const categoryId = Number(category_id);

      if (!Number.isSafeInteger(categoryId) || categoryId <= 0) {
        return res.status(400).json({ message: 'Invalid category ID.' });
      }

      query += ' AND t.category_id = ?';
      params.push(categoryId);
    }

    query += ' ORDER BY t.date DESC, t.id DESC LIMIT ?';
    params.push(parsedLimit);

    const [transactions] = await db.query(query, params);

    res.json(transactions);

  } catch (error) {
    console.error('Get transactions error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
});

// ─────────────────────────────────────────────
// ROUTE 2: POST /api/transactions
// Create transaction and update account balance
// ─────────────────────────────────────────────
router.post('/', async (req, res) => {
  let connection;

  try {
    const userId = req.user.id;

    const {
      account_id,
      category_id,
      type,
      amount,
      description,
      date,
      notes
    } = req.body;

    // Required fields
    if (
      account_id === undefined ||
      account_id === null ||
      type === undefined ||
      amount === undefined ||
      amount === null ||
      !date
    ) {
      return res.status(400).json({
        message: 'account_id, type, amount, and date are required.'
      });
    }

    // Account ID validation
    const accountId = Number(account_id);

    if (!Number.isSafeInteger(accountId) || accountId <= 0) {
      return res.status(400).json({ message: 'Invalid account ID.' });
    }

    // Transaction type validation
    if (!['income', 'expense'].includes(type)) {
      return res.status(400).json({
        message: 'Transaction type must be income or expense.'
      });
    }

    // Amount validation
    const transactionAmount = Number(amount);

    if (
      !Number.isFinite(transactionAmount) ||
      transactionAmount <= 0 ||
      !/^\d+(\.\d{1,2})?$/.test(String(amount))
    ) {
      return res.status(400).json({
        message: 'Amount must be positive and have at most 2 decimal places.'
      });
    }

    // Date validation
    if (!isValidDate(date)) {
      return res.status(400).json({
        message: 'Please provide a valid date in YYYY-MM-DD format.'
      });
    }

    // Description and notes validation
    if (
      description !== undefined &&
      (typeof description !== 'string' || description.length > 255)
    ) {
      return res.status(400).json({ message: 'Invalid description.' });
    }

    if (
      notes !== undefined &&
      typeof notes !== 'string'
    ) {
      return res.status(400).json({ message: 'Invalid notes.' });
    }

    if (notes && notes.length > 5000) {
      return res.status(400).json({ message: 'Notes are too long.' });
    }

    // Category validation
    let categoryId = null;

    if (category_id !== undefined && category_id !== null && category_id !== '') {
      categoryId = Number(category_id);

      if (!Number.isSafeInteger(categoryId) || categoryId <= 0) {
        return res.status(400).json({ message: 'Invalid category ID.' });
      }

      const [categories] = await db.query(
  'SELECT id FROM categories WHERE id = ? AND type = ?',
  [categoryId, type]
);

      if (categories.length === 0) {
        return res.status(400).json({ message: 'Category not found.' });
      }
    }

    // Get database connection
    connection = await db.getConnection();

    await connection.beginTransaction();

    // Verify account ownership and lock account row
    const [accounts] = await connection.query(
      'SELECT id FROM accounts WHERE id = ? AND user_id = ? FOR UPDATE',
      [accountId, userId]
    );

    if (accounts.length === 0) {
      await connection.rollback();

      return res.status(403).json({
        message: 'You are not authorized to use this account.'
      });
    }

    // Insert transaction
    const [result] = await connection.query(
      `INSERT INTO transactions
       (user_id, account_id, category_id, type, amount, description, date, notes)
       VALUES (?, ?, ?, ?, ?, ?, ?, ?)`,
      [
        userId,
        accountId,
        categoryId,
        type,
        transactionAmount,
        description || '',
        date,
        notes || ''
      ]
    );

    // Update account balance
    const balanceChange =
      type === 'income' ? transactionAmount : -transactionAmount;

    const [updateResult] = await connection.query(
      'UPDATE accounts SET balance = balance + ? WHERE id = ? AND user_id = ?',
      [balanceChange, accountId, userId]
    );

    if (updateResult.affectedRows !== 1) {
      throw new Error('Account balance update failed.');
    }

    await connection.commit();

    res.status(201).json({
      message: 'Transaction added!',
      id: result.insertId
    });

  } catch (error) {
    if (connection) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error('Transaction rollback error:', rollbackError.message);
      }
    }

    console.error('Add transaction error:', error);
    res.status(500).json({ message: 'Server error.' });

  } finally {
    if (connection) {
      connection.release();
    }
  }
});

// ─────────────────────────────────────────────
// ROUTE 3: DELETE /api/transactions/:id
// Delete transaction and reverse balance
// ─────────────────────────────────────────────
router.delete('/:id', async (req, res) => {
  let connection;

  try {
    const userId = req.user.id;
    const txId = Number(req.params.id);

    if (!Number.isSafeInteger(txId) || txId <= 0) {
      return res.status(400).json({ message: 'Invalid transaction ID.' });
    }

    connection = await db.getConnection();

    await connection.beginTransaction();

    // Lock and fetch user's transaction
    const [rows] = await connection.query(
      'SELECT * FROM transactions WHERE id = ? AND user_id = ? FOR UPDATE',
      [txId, userId]
    );

    if (rows.length === 0) {
      await connection.rollback();

      return res.status(404).json({
        message: 'Transaction not found.'
      });
    }

    const tx = rows[0];

    // Lock account and verify ownership
    const [accounts] = await connection.query(
      'SELECT id FROM accounts WHERE id = ? AND user_id = ? FOR UPDATE',
      [tx.account_id, userId]
    );

    if (accounts.length === 0) {
      throw new Error('Transaction account ownership mismatch.');
    }

    // Reverse original balance change
    const balanceChange =
      tx.type === 'income' ? -Number(tx.amount) : Number(tx.amount);

    const [updateResult] = await connection.query(
      'UPDATE accounts SET balance = balance + ? WHERE id = ? AND user_id = ?',
      [balanceChange, tx.account_id, userId]
    );

    if (updateResult.affectedRows !== 1) {
      throw new Error('Account balance reversal failed.');
    }

    // Delete transaction
    const [deleteResult] = await connection.query(
      'DELETE FROM transactions WHERE id = ? AND user_id = ?',
      [txId, userId]
    );

    if (deleteResult.affectedRows !== 1) {
      throw new Error('Transaction deletion failed.');
    }

    await connection.commit();

    res.json({ message: 'Transaction deleted.' });

  } catch (error) {
    if (connection) {
      try {
        await connection.rollback();
      } catch (rollbackError) {
        console.error('Delete rollback error:', rollbackError.message);
      }
    }

    console.error('Delete transaction error:', error);
    res.status(500).json({ message: 'Server error.' });

  } finally {
    if (connection) {
      connection.release();
    }
  }
});

// ─────────────────────────────────────────────
// ROUTE 4: GET /api/transactions/summary
// Get monthly income and expense totals
// ─────────────────────────────────────────────
router.get('/summary', async (req, res) => {
  try {
    const userId = req.user.id;
    const { month, year } = req.query;

    const selectedMonth = month === undefined
      ? new Date().getMonth() + 1
      : Number(month);

    const selectedYear = year === undefined
      ? new Date().getFullYear()
      : Number(year);

    if (
      !Number.isInteger(selectedMonth) ||
      selectedMonth < 1 ||
      selectedMonth > 12 ||
      !Number.isInteger(selectedYear) ||
      selectedYear < 2000 ||
      selectedYear > 2100
    ) {
      return res.status(400).json({ message: 'Invalid month or year.' });
    }

    const [rows] = await db.query(
      `SELECT type, SUM(amount) AS total
       FROM transactions
       WHERE user_id = ?
         AND MONTH(date) = ?
         AND YEAR(date) = ?
       GROUP BY type`,
      [userId, selectedMonth, selectedYear]
    );

    const summary = { income: 0, expense: 0 };

    rows.forEach(row => {
      summary[row.type] = Number(row.total);
    });

    summary.savings = summary.income - summary.expense;

    const [[goalRow]] = await db.query(
      `SELECT COALESCE(SUM(amount), 0) AS goal_contributions
       FROM transactions
       WHERE user_id = ?
         AND type = 'expense'
         AND description LIKE 'Goal:%'
         AND MONTH(date) = ?
         AND YEAR(date) = ?`,
      [userId, selectedMonth, selectedYear]
    );

    res.json({
      income: summary.income,
      expense: summary.expense,
      savings: summary.savings,
      goal_contributions: Number(goalRow.goal_contributions)
    });

  } catch (error) {
    console.error('Summary error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
});

// ─────────────────────────────────────────────
// ROUTE 5: GET /api/transactions/report
// Generate date-range report
// ─────────────────────────────────────────────
router.get('/report', async (req, res) => {
  try {
    const userId = req.user.id;
    const { from_date, to_date, category_ids } = req.query;

    if (!isValidDate(from_date) || !isValidDate(to_date)) {
      return res.status(400).json({
        message: 'Valid from_date and to_date are required.'
      });
    }

    if (from_date > to_date) {
      return res.status(400).json({
        message: 'from_date cannot be after to_date.'
      });
    }

    let query = `
      SELECT
        t.id, t.type, t.amount, t.description, t.date,
        c.name AS category_name,
        c.icon AS category_icon,
        a.name AS account_name
      FROM transactions t
      LEFT JOIN categories c ON t.category_id = c.id
      LEFT JOIN accounts a ON t.account_id = a.id
      WHERE t.user_id = ?
        AND t.date >= ?
        AND t.date <= ?
    `;

    const params = [userId, from_date, to_date];

    if (category_ids !== undefined) {
      const idArray = category_ids.split(',').map(id => Number(id.trim()));

      if (
        idArray.length === 0 ||
        idArray.length > 50 ||
        idArray.some(id => !Number.isSafeInteger(id) || id <= 0)
      ) {
        return res.status(400).json({
          message: 'Invalid category IDs.'
        });
      }

      query += ` AND t.category_id IN (${idArray.map(() => '?').join(',')})`;
      params.push(...idArray);
    }

    query += ' ORDER BY t.date DESC, t.id DESC LIMIT 1000';

    const [transactions] = await db.query(query, params);

    const summary = { income: 0, expense: 0, savings: 0 };
    const categoryMap = {};

    transactions.forEach(t => {
      const amount = Number(t.amount);

      if (t.type === 'income') {
        summary.income += amount;
      } else {
        summary.expense += amount;
      }

      const name = t.category_name || 'Uncategorized';

      if (!categoryMap[name]) {
        categoryMap[name] = 0;
      }

      categoryMap[name] += amount;
    });

    summary.savings = summary.income - summary.expense;

    const categoryData = Object.entries(categoryMap).map(
      ([name, total]) => ({ name, total })
    );

    res.json({ transactions, summary, categoryData });

  } catch (error) {
    console.error('Report error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
});

module.exports = router;
