const express = require('express');
const router = express.Router();
const incomeTable = require('../models/income');
const authMiddleware = require('../middleware/auth');

const { fetchAIIncomeSuggestions } = require('../service/aiIncomeSuggestions');

// Tax slab logic for FY 2025-26 New Regime
const taxBrackets = [
  { min: 0, max: 400000, rate: 0 },
  { min: 400001, max: 800000, rate: 0.05 },
  { min: 800001, max: 1200000, rate: 0.10 },
  { min: 1200001, max: 1600000, rate: 0.15 },
  { min: 1600001, max: 2000000, rate: 0.20 },
  { min: 2000001, max: 2400000, rate: 0.25 },
  { min: 2400001, max: Infinity, rate: 0.30 }
];

function calculateTax(income) {
  let tax = 0;
  for (const bracket of taxBrackets) {
    if (income > bracket.min) {
      const taxableInThisBracket = Math.min(income, bracket.max) - bracket.min;
      if (taxableInThisBracket > 0) {
        tax += taxableInThisBracket * bracket.rate;
      }
    }
  }
  return tax;
}

//Routes 
router.get('/',authMiddleware, async (req,res) => {
    try {
        const incomes = await incomeTable.find({userId: req.userId}).sort({createdAt: -1});
        res.json(incomes);
    } catch (error) {
        res.status(500).json({msg: 'Server error'});    
    }
});

router.post('/', authMiddleware, async(req,res) => {
    try{
        const {source, amount, frequency, deductions = 0} = req.body;
        // Calculate tax using slabs
        const taxable = Math.max(amount - deductions, 0);
        let tax = calculateTax(taxable);
        let slabRate = 0;
        for (const bracket of taxBrackets) {
          if (taxable > bracket.min && taxable <= bracket.max) {
            slabRate = bracket.rate * 100;
            break;
          }
        }
        // Apply rebate for new regime: income up to ₹12 lakh is tax-free
        let rebate = 0;
        if (taxable <= 1200000) {
          rebate = Math.min(tax, 60000);
          tax -= rebate;
        }
        // Add 4% health & education cess
        let cess = tax * 0.04;
        let totalTax = tax + cess;
        // Surcharge (for high income)
        let surcharge = 0;
        if (taxable > 5000000 && taxable <= 10000000) surcharge = totalTax * 0.10;
        else if (taxable > 10000000 && taxable <= 20000000) surcharge = totalTax * 0.15;
        else if (taxable > 20000000 && taxable <= 50000000) surcharge = totalTax * 0.25;
        else if (taxable > 50000000) surcharge = totalTax * 0.25;
        totalTax += surcharge;
        const netAmount = amount - totalTax - deductions;
        const userHistory = await incomeTable.find({ userId: req.userId });
        const aiSuggestions = await fetchAIIncomeSuggestions({
          amount,
          source,
          taxRate: slabRate,
          deductions,
          frequency,
          userHistory
        });
        const income = new incomeTable({
            userId: req.userId,
            source,
            amount,
            frequency,
            taxRate: slabRate,
            deductions,
            netAmount,
            aiSuggestions,
            calculatedTax: totalTax
        });
        await income.save();
        res.json(income);
    }
    catch(error){
  console.error('Route error:', error?.response?.data || error.message || error);
  res.status(500).json({ msg: 'Server error', error: error.message });

    }
});

router.put('/:id', authMiddleware, async (req,res) => {
 try {
  const { source, amount, frequency, deductions } = req.body;

    const income = await incomeTable.findOne({ _id: req.params.id, userId: req.userId });
    if (!income) {
      return res.status(404).json({ msg: 'Income not found' });
    }

    if (source !== undefined) income.source = source;
    if (amount !== undefined) income.amount = amount;
    if (frequency !== undefined) income.frequency = frequency;
    if (deductions !== undefined) income.deductions = deductions;
    // Recalculate tax and netAmount
    const finalAmount = amount !== undefined ? amount : income.amount;
    const finalDeductions = deductions !== undefined ? deductions : income.deductions;
    const taxable = Math.max(finalAmount - finalDeductions, 0);
    let tax = calculateTax(taxable);
    let slabRate = 0;
    for (const bracket of taxBrackets) {
      if (taxable > bracket.min && taxable <= bracket.max) {
        slabRate = bracket.rate * 100;
        break;
      }
    }
    let rebate = 0;
    if (taxable <= 1200000) {
      rebate = Math.min(tax, 60000);
      tax -= rebate;
    }
    let cess = tax * 0.04;
    let totalTax = tax + cess;
    let surcharge = 0;
    if (taxable > 5000000 && taxable <= 10000000) surcharge = totalTax * 0.10;
    else if (taxable > 10000000 && taxable <= 20000000) surcharge = totalTax * 0.15;
    else if (taxable > 20000000 && taxable <= 50000000) surcharge = totalTax * 0.25;
    else if (taxable > 50000000) surcharge = totalTax * 0.25;
    totalTax += surcharge;
    income.taxRate = slabRate;
    income.netAmount = finalAmount - totalTax - finalDeductions;
    income.calculatedTax = totalTax;
    const userHistory = await incomeTable.find({ userId: req.userId });
    income.aiSuggestions = await fetchAIIncomeSuggestions({
      amount: finalAmount,
      source: income.source,
      taxRate: slabRate,
      deductions: finalDeductions,
      frequency: income.frequency,
      userHistory
    });
    income.updatedAt = Date.now();
    await income.save();
    res.json(income);
  } catch (error) {
    res.status(500).json({ msg: 'Server error' });
  }
});

router.delete('/:id', authMiddleware, async (req,res) => {
  try{
    const income = await incomeTable.findOneAndDelete({ _id: req.params.id, userId: req.userId });
    
    if (!income) {
      return res.status(404).json({ msg: 'Income not found' });
    }
    
    res.json({ msg: 'Income deleted' });

  }catch(err){
    res.status(500).json({msg: 'Server error'});
  }
});

router.get('/summary', authMiddleware, async (req,res) => {
  try{
  const incomes = await incomeTable.find({userId: req.userId});

  if(incomes.length === 0){
    return res.status(404).json({msg: 'Incomes not found'});
  }
  let totalGross = 0;
  let totalTax = 0;
  let totalDeductions = 0;
  let totalNet = 0;

  incomes.forEach(income => {
    totalGross += income.amount;
    totalTax += income.calculatedTax || 0;
    totalDeductions += income.deductions;
    totalNet += income.netAmount;
  });
  const summary = {totalGross, totalTax, totalDeductions, totalNet};
  res.json(summary);
  } catch(err){
    res.status(500).json({msg: 'Server error'});
  }
});

module.exports = router;