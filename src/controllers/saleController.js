const pool = require('../../db');
const PDFDocument = require('pdfkit');

const createSale = async (req, res, next) => {
  const client = await pool.connect();

  try {
    const { items } = req.body;

    if (!items || !Array.isArray(items) || items.length === 0) {
      return res.status(400).json({ message: 'Invalid items array' });
    }

    await client.query('BEGIN');

    // Create the sale
    const saleResult = await client.query('INSERT INTO sales DEFAULT VALUES RETURNING id, created_at');
    const saleId = saleResult.rows[0].id;

    for (const item of items) {
      const { productId, quantity } = item;

      // Lock the row for update to prevent concurrent modification
      const productResult = await client.query(
        'SELECT * FROM products WHERE id = $1 FOR UPDATE',
        [productId]
      );

      if (productResult.rows.length === 0) {
        await client.query('ROLLBACK');
        return res.status(404).json({ message: `Product with ID ${productId} not found` });
      }

      const product = productResult.rows[0];

      if (product.stock < quantity) {
        await client.query('ROLLBACK');
        return res.status(400).json({ message: 'Insufficient stock', product: product.name });
      }

      // Deduct stock
      await client.query(
        'UPDATE products SET stock = stock - $1 WHERE id = $2',
        [quantity, productId]
      );

      // Insert sale item
      await client.query(
        'INSERT INTO sale_items (sale_id, product_id, quantity, price) VALUES ($1, $2, $3, $4)',
        [saleId, productId, quantity, product.price]
      );
    }

    await client.query('COMMIT');
    res.status(201).json({ message: 'Sale completed successfully', saleId });
  } catch (error) {
    await client.query('ROLLBACK');
    next(error);
  } finally {
    client.release();
  }
};

const generateBillPdf = async (req, res, next) => {
  try {
    const { id } = req.params;

    // Fetch the sale metadata
    const saleQuery = await pool.query('SELECT created_at FROM sales WHERE id = $1', [id]);
    if (saleQuery.rows.length === 0) {
      return res.status(404).json({ message: 'Sale not found' });
    }
    const saleTime = saleQuery.rows[0].created_at;

    // Fetch the detailed items
    const itemsQuery = await pool.query(`
      SELECT p.name, si.quantity, si.price 
      FROM sale_items si 
      JOIN products p ON si.product_id = p.id 
      WHERE si.sale_id = $1
    `, [id]);

    const items = itemsQuery.rows;

    const doc = new PDFDocument({ margin: 50, size: 'A5' });

    res.setHeader('Content-Type', 'application/pdf');
    res.setHeader('Content-Disposition', `attachment; filename=Bill_Order_${id}.pdf`);

    doc.pipe(res);

    // Header
    doc.fontSize(20).font('Helvetica-Bold').text('Bistro Restaurant', { align: 'center' });
    doc.fontSize(10).font('Helvetica').text('123 Delicious Avenue, Food City', { align: 'center' });
    doc.moveDown();
    
    // Order Info
    doc.fontSize(10).text(`Order ID: #${id}`);
    doc.text(`Date: ${new Date(saleTime).toLocaleString()}`);
    doc.moveDown();

    // Table Header
    doc.font('Helvetica-Bold');
    doc.text('Item', 50, doc.y, { continued: true, width: 120 });
    doc.text('Qty', 170, doc.y, { continued: true, width: 40, align: 'center' });
    doc.text('Price', 210, doc.y, { align: 'right' });
    
    doc.moveDown(0.5);
    doc.moveTo(50, doc.y).lineTo(350, doc.y).strokeColor('#ccc').stroke();
    doc.moveDown(0.5);

    // Items
    doc.font('Helvetica');
    let total = 0;
    
    items.forEach(item => {
      const p = parseFloat(item.price);
      const q = parseInt(item.quantity);
      const subtotal = p * q;
      total += subtotal;

      const y = doc.y;
      doc.text(item.name, 50, y, { continued: true, width: 120 });
      doc.text(q.toString(), 170, y, { continued: true, width: 40, align: 'center' });
      doc.text(`$${subtotal.toFixed(2)}`, 210, y, { align: 'right' });
    });

    doc.moveDown(0.5);
    doc.moveTo(50, doc.y).lineTo(350, doc.y).strokeColor('#ccc').stroke();
    doc.moveDown(0.5);

    // Total
    doc.font('Helvetica-Bold').fontSize(12);
    doc.text('Total:', 50, doc.y, { continued: true, width: 160, align: 'right' });
    doc.text(`$${total.toFixed(2)}`, 210, doc.y, { align: 'right' });

    doc.moveDown(2);
    doc.fontSize(10).font('Helvetica-Oblique').text('Thank You for Dining with Us!', { align: 'center' });

    doc.end();

  } catch (error) {
    console.error("PDF Generate error:", error);
    next(error);
  }
};

module.exports = {
  createSale,
  generateBillPdf
};
