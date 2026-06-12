const router = require('express').Router();
const { body, validationResult } = require('express-validator');
const pool = require('../db/pool');
const { calculateEMI } = require('../utils/emiCalculator');
const { authGuard } = require('../middleware/auth');

const validateLoanInput = [
  body('principal').isFloat({ min: 1000, max: 1e9 }),
  body('annualRate').isFloat({ min: 0, max: 50 }),
  body('tenureMonths').isInt({ min: 1, max: 480 })
];

router.post('/calculate', validateLoanInput, (req, res) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  const { principal, annualRate, tenureMonths } = req.body;
  res.json(calculateEMI(+principal, +annualRate, +tenureMonths));
});

router.get('/plans', async (_req, res, next) => {
  try {
    const { rows } = await pool.query('SELECT * FROM loan_plans ORDER BY type');
    res.json(rows);
  } catch (e) {
    next(e);
  }
});

router.post('/save', authGuard, validateLoanInput, async (req, res, next) => {
  const errors = validationResult(req);
  if (!errors.isEmpty()) return res.status(400).json({ errors: errors.array() });
  try {
    const { principal, annualRate, tenureMonths, loanType } = req.body;
    const result = calculateEMI(+principal, +annualRate, +tenureMonths);
    const { rows } = await pool.query(
      `INSERT INTO calculations
         (user_id, loan_type, principal, annual_rate, tenure_months, emi, total_interest, total_payment, schedule)
       VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9)
       RETURNING id, created_at`,
      [
        req.user.id, loanType || null, principal, annualRate, tenureMonths,
        result.emi, result.totalInterest, result.totalPayment,
        JSON.stringify(result.schedule)
      ]
    );
    res.status(201).json({ ...rows[0], ...result });
  } catch (e) {
    next(e);
  }
});

router.get('/history', authGuard, async (req, res, next) => {
  try {
    const { rows } = await pool.query(
      `SELECT id, loan_type, principal, annual_rate, tenure_months, emi,
              total_interest, total_payment, created_at
       FROM calculations WHERE user_id = $1
       ORDER BY created_at DESC LIMIT 50`,
      [req.user.id]
    );
    res.json(rows);
  } catch (e) {
    next(e);
  }
});

module.exports = router;
