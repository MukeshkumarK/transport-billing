// backend/src/utils/pdfGenerator.js
const PDFDocument = require('pdfkit');
const QRCode = require('qrcode');

async function generatePDF(billData) {
  return new Promise((resolve, reject) => {
    try {
      const doc = new PDFDocument({ margin: 50 });
      const chunks = [];
      
      doc.on('data', chunk => chunks.push(chunk));
      doc.on('end', () => resolve(Buffer.concat(chunks)));
      
      // Company Header
      doc.fontSize(20).text('TRANSPORT BILLING SYSTEM', { align: 'center' });
      doc.moveDown();
      doc.fontSize(12).text('GST: 27ABCDE1234F1Z5', { align: 'center' });
      doc.moveDown(2);
      
      // Bill Details
      doc.fontSize(14).text(`BILL NO: ${billData.billNumber}`);
      doc.text(`Date: ${billData.date} | Time: ${billData.time}`);
      doc.moveDown();
      
      // Customer Details
      doc.fontSize(12).text('CUSTOMER DETAILS:', { underline: true });
      doc.text(`Name: ${billData.customerName}`);
      doc.text(`GST: ${billData.gstNumber || 'N/A'}`);
      doc.text(`From: ${billData.fromLocation} → To: ${billData.toLocation}`);
      doc.moveDown();
      
      // Bill Items Table
      const tableTop = doc.y + 20;
      
      // Table Headers
      doc.fontSize(10);
      doc.text('Description', 50, tableTop);
      doc.text('Qty', 250, tableTop);
      doc.text('Rate', 300, tableTop);
      doc.text('Amount', 350, tableTop);
      
      // Table Row
      const rowTop = tableTop + 20;
      doc.text(billData.packageCategory, 50, rowTop);
      doc.text(billData.numberOfPackages.toString(), 250, rowTop);
      doc.text(`₹${billData.ratePerPackage}`, 300, rowTop);
      doc.text(`₹${billData.totalAmount}`, 350, rowTop);
      
      // Calculations
      const calcTop = rowTop + 50;
      doc.text(`Subtotal: ₹${billData.totalAmount}`, 300, calcTop);
      doc.text(`GST (18%): ₹${billData.gstAmount}`, 300, calcTop + 20);
      doc.text(`Total: ₹${billData.finalAmount}`, 300, calcTop + 40, { bold: true });
      
      // Payment QR Code
      if (billData.paymentQR) {
        doc.image(billData.paymentQR, 400, 100, { width: 100 });
        doc.text('Scan to Pay', 415, 210, { width: 70, align: 'center' });
      }
      
      // Footer
      doc.moveDown(10);
      doc.fontSize(10).text('Thank you for your business!', { align: 'center' });
      doc.text('Terms: Payment due within 15 days', { align: 'center' });
      
      doc.end();
    } catch (error) {
      reject(error);
    }
  });
}

module.exports = { generatePDF };
