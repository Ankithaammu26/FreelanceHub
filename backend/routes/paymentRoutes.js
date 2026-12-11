
const express = require("express");
const router = express.Router();

const Payment = require("../models/Payment");
const Invoice = require("../models/Invoice");

// Update invoice status based on received payments
const updateInvoiceStatus = async (invoiceId) => {
  const invoice = await Invoice.findById(invoiceId);

  if (!invoice) return;

  const payments = await Payment.find({
    invoice: invoiceId,
    status: "Received",
  });

  const totalReceived = payments.reduce(
    (total, payment) => total + payment.amount,
    0
  );

  if (totalReceived >= invoice.amount) {
    invoice.status = "Paid";
  } else if (invoice.status !== "Draft") {
    invoice.status = "Pending";
  }

  await invoice.save();
};

// GET all payments
router.get("/", async (req, res) => {
  try {
    const payments = await Payment.find()
      .populate("invoice", "invoiceNumber amount")
      .populate("client", "name email company")
      .sort({ createdAt: -1 });

    res.json(payments);
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

// CREATE payment
router.post("/", async (req, res) => {
  try {
    const { invoice, amount, paymentDate, paymentMethod, status, notes } =
      req.body;

    const invoiceData = await Invoice.findById(invoice);

    if (!invoiceData) {
      return res.status(404).json({ error: "Invoice not found" });
    }

    if (!amount || Number(amount) <= 0) {
      return res.status(400).json({ error: "Enter a valid payment amount" });
    }

    const payment = await Payment.create({
      invoice,
      client: invoiceData.client,
      amount,
      paymentDate,
      paymentMethod,
      status,
      notes,
    });

    await updateInvoiceStatus(invoice);

    res.status(201).json(payment);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// UPDATE payment
router.put("/:id", async (req, res) => {
  try {
    const oldPayment = await Payment.findById(req.params.id);

    if (!oldPayment) {
      return res.status(404).json({ error: "Payment not found" });
    }

    const oldInvoiceId = oldPayment.invoice.toString();

    const invoiceId = req.body.invoice || oldInvoiceId;
    const invoiceData = await Invoice.findById(invoiceId);

    if (!invoiceData) {
      return res.status(404).json({ error: "Invoice not found" });
    }

    const updatedPayment = await Payment.findByIdAndUpdate(
      req.params.id,
      {
        ...req.body,
        invoice: invoiceId,
        client: invoiceData.client,
      },
      { new: true, runValidators: true }
    );

    await updateInvoiceStatus(oldInvoiceId);

    if (invoiceId !== oldInvoiceId) {
      await updateInvoiceStatus(invoiceId);
    }

    res.json(updatedPayment);
  } catch (error) {
    res.status(400).json({ error: error.message });
  }
});

// DELETE payment
router.delete("/:id", async (req, res) => {
  try {
    const payment = await Payment.findById(req.params.id);

    if (!payment) {
      return res.status(404).json({ error: "Payment not found" });
    }

    const invoiceId = payment.invoice.toString();

    await Payment.findByIdAndDelete(req.params.id);
    await updateInvoiceStatus(invoiceId);

    res.json({ message: "Payment deleted successfully" });
  } catch (error) {
    res.status(500).json({ error: error.message });
  }
});

module.exports = router;
