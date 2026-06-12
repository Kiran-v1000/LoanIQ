const router = require('express').Router();
const Anthropic = require('@anthropic-ai/sdk');
const { authGuard } = require('../middleware/auth');

const anthropic = new Anthropic(); // reads ANTHROPIC_API_KEY from env

router.post('/advice', authGuard, async (req, res, next) => {
  try {
    const { principal, rate, tenure, emi, totalInterest, question } = req.body;
    if (!question) return res.status(400).json({ error: 'question is required' });

    const response = await anthropic.messages.create({
      model: 'claude-fable-5',
      max_tokens: 1024,
      system:
        `You are LoanIQ's financial advisor. You help users understand their loan ` +
        `EMI calculations and make smart borrowing decisions. Be concise and specific. ` +
        `Always mention amounts in INR. Never give regulated financial advice.`,
      messages: [
        {
          role: 'user',
          content:
            `Loan context: Principal ₹${principal}, Rate ${rate}% p.a., ` +
            `Tenure ${tenure} months, EMI ₹${emi}, Total interest ₹${totalInterest}.\n` +
            `User question: ${question}`
        }
      ]
    });

    res.json({ advice: response.content[0].text });
  } catch (e) {
    next(e);
  }
});

module.exports = router;
