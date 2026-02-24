const express = require('express');
const router = express.Router();
const saleController = require('../controllers/saleController');
const authMiddleware = require('../middleware/authMiddleware');

/**
 * @swagger
 * /api/sales:
 *   post:
 *     summary: Create a new sale
 *     tags: [Sales]
 *     requestBody:
 *       required: true
 *       content:
 *         application/json:
 *           schema:
 *             type: object
 *             required:
 *               - items
 *             properties:
 *               items:
 *                 type: array
 *                 items:
 *                   type: object
 *                   properties:
 *                     productId:
 *                       type: integer
 *                     quantity:
 *                       type: integer
 *     responses:
 *       201:
 *         description: Sale completed successfully
 *       400:
 *         description: Validation error or Insufficient stock
 *       404:
 *         description: Product not found
 *       500:
 *         description: Transaction failed
 */
router.post('/', authMiddleware, saleController.createSale);

/**
 * @swagger
 * /api/sales/{id}/bill:
 *   get:
 *     summary: Generate E-Bill PDF for order
 *     tags: [Sales]
 *     parameters:
 *       - in: path
 *         name: id
 *         required: true
 *         schema:
 *           type: integer
 *         description: Sale ID
 *     responses:
 *       200:
 *         description: E-Bill generated
 *         content:
 *           application/pdf:
 *             schema:
 *               type: string
 *               format: binary
 */
router.get('/:id/bill', authMiddleware, saleController.generateBillPdf);

module.exports = router;
