// backend/src/routes/bills.js
const router = require('express').Router();
const { Bill, Customer } = require('../models');
const { generatePDF } = require('../utils/pdfGenerator');
const QRCode = require('qrcode');
const auth = require('../middleware/auth');

// Generate Bill
router.post('/generate', auth, async (req, res) => {
  try {
    const {
      date,
      time,
      vehicleNumber,
      packageCategory,
      numberOfPackages,
      ratePerPackage,
      gstNumber,
      customerName,
      fromLocation,
      toLocation,
      customerId
    } = req.body;
    
    // Calculate amounts
    const subtotal = numberOfPackages * ratePerPackage;
    const gstAmount = subtotal * 0.18; // 18% GST
    const totalAmount = subtotal + gstAmount;
    
    // Generate bill number
    const billNumber = `BILL-${Date.now()}-${Math.floor(Math.random() * 1000)}`;
    
    // Generate payment QR
    const paymentLink = `https://yourpaymentlink.com/pay/${billNumber}`;
    const paymentQR = await QRCode.toDataURL(paymentLink);
    
    const bill = await Bill.create({
      billNumber,
      date,
      time,
      vehicleNumber,
      packageCategory,
      numberOfPackages,
      ratePerPackage,
      gstNumber,
      customerName,
      fromLocation,
      toLocation,
      totalAmount: subtotal,
      gstAmount,
      finalAmount: totalAmount,
      paymentQR,
      createdBy: req.user.id,
      customerId
    });
    
    res.status(201).json(bill);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Get all bills (admin only)
router.get('/', auth, async (req, res) => {
  try {
    if (req.user.role !== 'admin') {
      return res.status(403).json({ error: 'Access denied' });
    }
    
    const bills = await Bill.findAll({
      include: [{ model: Customer }],
      order: [['createdAt', 'DESC']]
    });
    
    res.json(bills);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Filter bills
router.get('/filter', auth, async (req, res) => {
  try {
    const { startDate, endDate, customerName, status } = req.query;
    let where = {};
    
    if (startDate && endDate) {
      where.date = {
        [Op.between]: [startDate, endDate]
      };
    }
    
    if (customerName) {
      where.customerName = {
        [Op.iLike]: `%${customerName}%`
      };
    }
    
    if (status) {
      where.status = status;
    }
    
    const bills = await Bill.findAll({ where });
    res.json(bills);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// Generate PDF
router.get('/:id/pdf', auth, async (req, res) => {
  try {
    const bill = await Bill.findByPk(req.params.id, {
      include: [{ model: Customer }]
    });
    
    if (!bill) return res.status(404).json({ error: 'Bill not found' });
    
    const pdfBuffer = await generatePDF(bill);
    
    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=bill-${bill.billNumber}.pdf`);
    res.send(pdfBuffer);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
