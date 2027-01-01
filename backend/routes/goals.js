
const express = require('express');
const router = express.Router();
const db = require('../db');
const protect = require('../middleware/auth');

// Protect every route
router.use(protect);

// Validate positive IDs
const isValidId = (value) => {
  const id = Number(value);
  return Number.isSafeInteger(id) && id > 0;
};

// Convert decimal amounts into integer paise/cents
// This avoids floating-point calculation errors.
const toCents = (value) => {
  const str = String(value);

  if (!/^\d+(\.\d{1,2})?$/.test(str)) {
    return null;
  }

  const [whole, decimal = ''] = str.split('.');
  const cents = Number(whole) * 100 + Number(decimal.padEnd(2, '0'));

  return Number.isSafeInteger(cents) ? cents : null;
};

const fromCents = (cents) => (cents / 100).toFixed(2);

// GET all goals
router.get('/', async (req, res) => {
  try {
    const [goals] = await db.query(
      'SELECT * FROM goals WHERE user_id = ? ORDER BY created_at DESC',
      [req.user.id]
    );

    res.json(goals);
  } catch (error) {
    console.error('Get goals error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
});

// POST - Create a new goal
router.post('/', async (req, res) => {
  try {
    const { name, target_amount, deadline, icon } = req.body;

    const targetCents = toCents(target_amount);

    if (
      typeof name !== 'string' ||
      name.trim().length < 1 ||
      name.trim().length > 100 ||
      targetCents === null ||
      targetCents <= 0
    ) {
      return res.status(400).json({
        message: 'Enter a valid goal name and positive target amount.'
      });
    }

    const [result] = await db.query(
      `INSERT INTO goals
       (user_id, name, target_amount, deadline, icon)
       VALUES (?, ?, ?, ?, ?)`,
      [
        req.user.id,
        name.trim(),
        fromCents(targetCents),
        deadline || null,
        icon || '🎯'
      ]
    );

    res.status(201).json({
      message: 'Goal created!',
      id: result.insertId
    });
  } catch (error) {
    console.error('Create goal error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
});

// PUT - Edit a goal
router.put('/:id', async (req, res) => {
  try {
    const { name, target_amount, deadline, icon } = req.body;
    const userId = req.user.id;
    const goalId = req.params.id;

    if (!isValidId(goalId)) {
      return res.status(400).json({ message: 'Invalid goal ID.' });
    }

    const targetCents = toCents(target_amount);

    if (
      typeof name !== 'string' ||
      name.trim().length < 1 ||
      name.trim().length > 100 ||
      targetCents === null ||
      targetCents <= 0
    ) {
      return res.status(400).json({
        message: 'Enter a valid goal name and target amount.'
      });
    }

    const [rows] = await db.query(
      'SELECT saved_amount FROM goals WHERE id = ? AND user_id = ?',
      [goalId, userId]
    );

    if (rows.length === 0) {
      return res.status(404).json({ message: 'Goal not found.' });
    }

    const savedCents = toCents(rows[0].saved_amount);

    if (savedCents === null || targetCents < savedCents) {
      return res.status(400).json({
        message: 'Target amount cannot be less than the amount already saved.'
      });
    }

    const status = targetCents === savedCents ? 'completed' : 'active';

    await db.query(
      `UPDATE goals
       SET name = ?, target_amount = ?, deadline = ?, icon = ?, status = ?
       WHERE id = ? AND user_id = ?`,
      [
        name.trim(),
        fromCents(targetCents),
        deadline || null,
        icon || '🎯',
        status,
        goalId,
        userId
      ]
    );

    res.json({ message: 'Goal updated!' });
  } catch (error) {
    console.error('Update goal error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
});

// PATCH - Contribute money to a goal
// Deducts from account, increases goal savings,
// and creates an expense transaction.
router.patch('/:id/contribute', async (req, res) => {
  const userId = req.user.id;
  const goalId = req.params.id;
  const { amount, account_id } = req.body;

  if (!isValidId(goalId) || !isValidId(account_id)) {
    return res.status(400).json({
      message: 'Invalid goal or account ID.'
    });
  }

  const amountCents = toCents(amount);

  if (amountCents === null || amountCents <= 0) {
    return res.status(400).json({
      message: 'Enter a valid contribution amount greater than zero.'
    });
  }

  let conn;
  let transactionStarted = false;

  try {
    conn = await db.getConnection();
    await conn.beginTransaction();
    transactionStarted = true;

    // 1. Lock the goal to prevent simultaneous updates
    const [goalRows] = await conn.query(
      `SELECT * FROM goals
       WHERE id = ? AND user_id = ?
       FOR UPDATE`,
      [goalId, userId]
    );

    if (goalRows.length === 0) {
      await conn.rollback();
      transactionStarted = false;

      return res.status(404).json({
        message: 'Goal not found.'
      });
    }

    const goal = goalRows[0];

    const savedCents = toCents(goal.saved_amount);
    const targetCents = toCents(goal.target_amount);

    if (savedCents === null || targetCents === null) {
      throw new Error('Invalid goal amounts in database.');
    }

    // 2. Prevent contribution above target
    if (amountCents > targetCents - savedCents) {
      await conn.rollback();
      transactionStarted = false;

      return res.status(400).json({
        message: `Contribution exceeds the remaining goal amount of ₹${fromCents(targetCents - savedCents)}.`
      });
    }

    // 3. Lock and verify the account belongs to this user
    const [accountRows] = await conn.query(
      `SELECT id, balance FROM accounts
       WHERE id = ? AND user_id = ?
       FOR UPDATE`,
      [account_id, userId]
    );

    if (accountRows.length === 0) {
      await conn.rollback();
      transactionStarted = false;

      return res.status(404).json({
        message: 'Account not found.'
      });
    }

    const balanceCents = toCents(accountRows[0].balance);

    if (balanceCents === null) {
      throw new Error('Invalid account balance in database.');
    }

    // 4. Prevent account from going negative
    if (amountCents > balanceCents) {
      await conn.rollback();
      transactionStarted = false;

      return res.status(400).json({
        message: `Insufficient account balance. Available balance: ₹${fromCents(balanceCents)}.`
      });
    }

    const newSaved = savedCents + amountCents;
    const newStatus = newSaved >= targetCents
      ? 'completed'
      : 'active';

    const newBalance = balanceCents - amountCents;

    // 5. Update goal savings
    await conn.query(
      `UPDATE goals
       SET saved_amount = ?, status = ?
       WHERE id = ? AND user_id = ?`,
      [
        fromCents(newSaved),
        newStatus,
        goalId,
        userId
      ]
    );

    // 6. Create expense transaction
    await conn.query(
      `INSERT INTO transactions
       (user_id, account_id, type, amount, description, date)
       VALUES (?, ?, 'expense', ?, ?, CURDATE())`,
      [
        userId,
        account_id,
        fromCents(amountCents),
        `🎯 Goal: ${goal.name}`
      ]
    );

    // 7. Deduct from account balance
    await conn.query(
      `UPDATE accounts
       SET balance = ?
       WHERE id = ? AND user_id = ?`,
      [
        fromCents(newBalance),
        account_id,
        userId
      ]
    );

    // 8. Save all changes together
    await conn.commit();
    transactionStarted = false;

    res.json({
      message: 'Contribution added!',
      completed: newStatus === 'completed',
      saved_amount: fromCents(newSaved),
      account_balance: fromCents(newBalance)
    });

  } catch (error) {
    if (conn && transactionStarted) {
      try {
        await conn.rollback();
      } catch (rollbackError) {
        console.error('Contribution rollback error:', rollbackError);
      }
    }

    console.error('Contribute error:', error);

    res.status(500).json({
      message: 'Unable to process contribution. Please try again.'
    });
  } finally {
    if (conn) conn.release();
  }
});

// PATCH - Withdraw money from a goal
// Decreases goal savings, credits account,
// and creates an income transaction.
router.patch('/:id/withdraw', async (req, res) => {
  const userId = req.user.id;
  const goalId = req.params.id;
  const { amount, account_id } = req.body;

  if (!isValidId(goalId) || !isValidId(account_id)) {
    return res.status(400).json({
      message: 'Invalid goal or account ID.'
    });
  }

  const amountCents = toCents(amount);

  if (amountCents === null || amountCents <= 0) {
    return res.status(400).json({
      message: 'Enter a valid withdrawal amount greater than zero.'
    });
  }

  let conn;
  let transactionStarted = false;

  try {
    conn = await db.getConnection();
    await conn.beginTransaction();
    transactionStarted = true;

    // 1. Lock the goal
    const [goalRows] = await conn.query(
      `SELECT * FROM goals
       WHERE id = ? AND user_id = ?
       FOR UPDATE`,
      [goalId, userId]
    );

    if (goalRows.length === 0) {
      await conn.rollback();
      transactionStarted = false;

      return res.status(404).json({
        message: 'Goal not found.'
      });
    }

    const goal = goalRows[0];
    const savedCents = toCents(goal.saved_amount);
    const targetCents = toCents(goal.target_amount);

    if (savedCents === null || targetCents === null) {
      throw new Error('Invalid goal amounts in database.');
    }

    // 2. Prevent withdrawal above saved amount
    if (amountCents > savedCents) {
      await conn.rollback();
      transactionStarted = false;

      return res.status(400).json({
        message: `Cannot withdraw more than saved amount (₹${fromCents(savedCents)}).`
      });
    }

    // 3. Lock and verify the destination account
    const [accountRows] = await conn.query(
      `SELECT id, balance FROM accounts
       WHERE id = ? AND user_id = ?
       FOR UPDATE`,
      [account_id, userId]
    );

    if (accountRows.length === 0) {
      await conn.rollback();
      transactionStarted = false;

      return res.status(404).json({
        message: 'Account not found.'
      });
    }

    const balanceCents = toCents(accountRows[0].balance);

    if (balanceCents === null) {
      throw new Error('Invalid account balance in database.');
    }

    const newSaved = savedCents - amountCents;
    const newBalance = balanceCents + amountCents;

    const newStatus = newSaved < targetCents
      ? 'active'
      : 'completed';

    // 4. Update goal savings
    await conn.query(
      `UPDATE goals
       SET saved_amount = ?, status = ?
       WHERE id = ? AND user_id = ?`,
      [
        fromCents(newSaved),
        newStatus,
        goalId,
        userId
      ]
    );

    // 5. Create income transaction
    await conn.query(
      `INSERT INTO transactions
       (user_id, account_id, type, amount, description, date)
       VALUES (?, ?, 'income', ?, ?, CURDATE())`,
      [
        userId,
        account_id,
        fromCents(amountCents),
        `↩️ Goal Withdrawal: ${goal.name}`
      ]
    );

    // 6. Add money back to account
    await conn.query(
      `UPDATE accounts
       SET balance = ?
       WHERE id = ? AND user_id = ?`,
      [
        fromCents(newBalance),
        account_id,
        userId
      ]
    );

    // 7. Commit all changes together
    await conn.commit();
    transactionStarted = false;

    res.json({
      message: 'Withdrawal successful!',
      saved_amount: fromCents(newSaved),
      account_balance: fromCents(newBalance)
    });

  } catch (error) {
    if (conn && transactionStarted) {
      try {
        await conn.rollback();
      } catch (rollbackError) {
        console.error('Withdrawal rollback error:', rollbackError);
      }
    }

    console.error('Withdraw error:', error);

    res.status(500).json({
      message: 'Unable to process withdrawal. Please try again.'
    });
  } finally {
    if (conn) conn.release();
  }
});

// DELETE - Delete a goal
router.delete('/:id', async (req, res) => {
  try {
    const userId = req.user.id;
    const goalId = req.params.id;

    if (!isValidId(goalId)) {
      return res.status(400).json({
        message: 'Invalid goal ID.'
      });
    }

    const [result] = await db.query(
      'DELETE FROM goals WHERE id = ? AND user_id = ?',
      [goalId, userId]
    );

    if (result.affectedRows === 0) {
      return res.status(404).json({
        message: 'Goal not found.'
      });
    }

    res.json({ message: 'Goal deleted.' });

  } catch (error) {
    console.error('Delete goal error:', error);
    res.status(500).json({ message: 'Server error.' });
  }
});

module.exports = router;
