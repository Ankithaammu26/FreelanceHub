
import { useEffect, useState } from "react";
import axios from "axios";
import "./Payments.css";

const API_URL = "http://localhost:5000/api";

const initialForm = {
  invoice: "",
  amount: "",
  paymentDate: new Date().toISOString().slice(0, 10),
  paymentMethod: "UPI",
  status: "Pending",
  notes: "",
};

function Payments() {
  const [payments, setPayments] = useState([]);
  const [invoices, setInvoices] = useState([]);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState("");
  const [error, setError] = useState("");
  const [showModal, setShowModal] = useState(false);
  const [editingId, setEditingId] = useState(null);
  const [search, setSearch] = useState("");
  const [filterStatus, setFilterStatus] = useState("All");
  const [formData, setFormData] = useState(initialForm);

  const fetchData = async () => {
    try {
      setLoading(true);

      const [paymentResponse, invoiceResponse] = await Promise.all([
        axios.get(`${API_URL}/payments`),
        axios.get(`${API_URL}/invoices`),
      ]);

      setPayments(paymentResponse.data);
      setInvoices(invoiceResponse.data);
      setError("");
    } catch (err) {
      setError(
        err.response?.data?.error || "Unable to load payment records."
      );
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    fetchData();
  }, []);

  const formatCurrency = (amount) =>
    `₹${Number(amount || 0).toLocaleString("en-IN")}`;

  const formatDate = (date) => {
    if (!date) return "-";
    return new Date(date).toLocaleDateString("en-IN");
  };

  const dateForInput = (date) => {
    if (!date) return "";
    const value = new Date(date);
    return `${value.getFullYear()}-${String(
      value.getMonth() + 1
    ).padStart(2, "0")}-${String(value.getDate()).padStart(2, "0")}`;
  };

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData((previous) => ({
      ...previous,
      [name]: value,
    }));
  };

  const openCreateModal = () => {
    setEditingId(null);
    setFormData(initialForm);
    setMessage("");
    setError("");
    setShowModal(true);
  };

  const openEditModal = (payment) => {
    setEditingId(payment._id);
    setFormData({
      invoice: payment.invoice?._id || payment.invoice || "",
      amount: payment.amount || "",
      paymentDate: dateForInput(payment.paymentDate),
      paymentMethod: payment.paymentMethod || "UPI",
      status: payment.status || "Pending",
      notes: payment.notes || "",
    });
    setMessage("");
    setError("");
    setShowModal(true);
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setMessage("");

    if (!formData.invoice) {
      setError("Please select an invoice.");
      return;
    }

    if (Number(formData.amount) <= 0) {
      setError("Please enter a valid payment amount.");
      return;
    }

    try {
      if (editingId) {
        await axios.put(`${API_URL}/payments/${editingId}`, formData);
        setMessage("Payment updated successfully!");
      } else {
        await axios.post(`${API_URL}/payments`, formData);
        setMessage("Payment added successfully!");
      }

      setShowModal(false);
      setEditingId(null);
      setFormData(initialForm);
      await fetchData();
    } catch (err) {
      setError(
        err.response?.data?.error || "Unable to save payment."
      );
    }
  };

  const deletePayment = async (id) => {
    if (!window.confirm("Are you sure you want to delete this payment?")) {
      return;
    }

    try {
      await axios.delete(`${API_URL}/payments/${id}`);
      setMessage("Payment deleted successfully!");
      setError("");
      await fetchData();
    } catch (err) {
      setError(
        err.response?.data?.error || "Unable to delete payment."
      );
    }
  };

  const filteredPayments = payments.filter((payment) => {
    const invoiceNumber =
      payment.invoice?.invoiceNumber || "";
    const clientName = payment.client?.name || "";
    const method = payment.paymentMethod || "";

    const matchesSearch = `${invoiceNumber} ${clientName} ${method}`
      .toLowerCase()
      .includes(search.toLowerCase());

    const matchesStatus =
      filterStatus === "All" || payment.status === filterStatus;

    return matchesSearch && matchesStatus;
  });

  const totalPayments = payments.reduce(
    (total, payment) => total + Number(payment.amount || 0),
    0
  );

  const receivedAmount = payments
    .filter((payment) => payment.status === "Received")
    .reduce((total, payment) => total + Number(payment.amount || 0), 0);

  const pendingAmount = payments
    .filter((payment) => payment.status === "Pending")
    .reduce((total, payment) => total + Number(payment.amount || 0), 0);

  return (
    <div className="payments-page">
      <div className="payments-header">
        <div>
          <div className="payments-eyebrow">
            WORKSPACE / PAYMENTS
          </div>
          <h1>Payment Management</h1>
          <p className="payments-subtitle">
            Track payments, monitor transactions and manage your earnings.
          </p>
        </div>

        <button className="payment-add-btn" onClick={openCreateModal}>
          + Add Payment
        </button>
      </div>

      {message && <div className="payment-message">{message}</div>}
      {error && <div className="payment-message">{error}</div>}

      <div className="payment-stats">
        <div className="payment-stat">
          <p>Total Payments</p>
          <h2>{formatCurrency(totalPayments)}</h2>
        </div>

        <div className="payment-stat">
          <p>Amount Received</p>
          <h2>{formatCurrency(receivedAmount)}</h2>
        </div>

        <div className="payment-stat">
          <p>Pending Amount</p>
          <h2>{formatCurrency(pendingAmount)}</h2>
        </div>
      </div>

      <div className="payment-toolbar">
        <input
          type="text"
          placeholder="Search invoice, client or payment method..."
          value={search}
          onChange={(e) => setSearch(e.target.value)}
        />

        <select
          value={filterStatus}
          onChange={(e) => setFilterStatus(e.target.value)}
        >
          <option value="All">All Payments</option>
          <option value="Received">Received</option>
          <option value="Pending">Pending</option>
        </select>
      </div>

      <div className="payment-table-wrapper">
        {loading ? (
          <div className="payment-empty">Loading payments...</div>
        ) : filteredPayments.length === 0 ? (
          <div className="payment-empty">
            <h3>No payment records found</h3>
            <p>Add your first payment to get started.</p>
          </div>
        ) : (
          <table className="payment-table">
            <thead>
              <tr>
                <th>INVOICE</th>
                <th>CLIENT</th>
                <th>AMOUNT</th>
                <th>PAYMENT DATE</th>
                <th>METHOD</th>
                <th>STATUS</th>
                <th>ACTIONS</th>
              </tr>
            </thead>

            <tbody>
              {filteredPayments.map((payment) => (
                <tr key={payment._id}>
                  <td>
                    <strong>
                      {payment.invoice?.invoiceNumber || "-"}
                    </strong>
                  </td>

                  <td>{payment.client?.name || "-"}</td>

                  <td>
                    <strong>{formatCurrency(payment.amount)}</strong>
                  </td>

                  <td>{formatDate(payment.paymentDate)}</td>

                  <td>{payment.paymentMethod}</td>

                  <td>
                    <span
                      className={`payment-status ${payment.status.toLowerCase()}`}
                    >
                      {payment.status}
                    </span>
                  </td>

                  <td>
                    <div className="payment-actions">
                      <button onClick={() => openEditModal(payment)}>
                        Edit
                      </button>
                      <button onClick={() => deletePayment(payment._id)}>
                        Delete
                      </button>
                    </div>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        )}
      </div>

      {showModal && (
        <div
          className="payment-modal-backdrop"
          onClick={() => setShowModal(false)}
        >
          <div
            className="payment-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <h2 className="payment-modal-heading">
              {editingId ? "Edit Payment" : "Add New Payment"}
            </h2>

            <form onSubmit={handleSubmit}>
              <div className="payment-form">
                <label className="full-width">
                  Select Invoice
                  <select
                    name="invoice"
                    value={formData.invoice}
                    onChange={handleChange}
                    required
                  >
                    <option value="">Choose an invoice</option>
                    {invoices.map((invoice) => (
                      <option key={invoice._id} value={invoice._id}>
                        {invoice.invoiceNumber} —{" "}
                        {invoice.client?.name || "Client"} —{" "}
                        {formatCurrency(invoice.amount)}
                      </option>
                    ))}
                  </select>
                </label>

                <label>
                  Payment Amount (₹)
                  <input
                    type="number"
                    name="amount"
                    min="0.01"
                    step="0.01"
                    value={formData.amount}
                    onChange={handleChange}
                    placeholder="Enter amount"
                    required
                  />
                </label>

                <label>
                  Payment Date
                  <input
                    type="date"
                    name="paymentDate"
                    value={formData.paymentDate}
                    onChange={handleChange}
                    required
                  />
                </label>

                <label>
                  Payment Method
                  <select
                    name="paymentMethod"
                    value={formData.paymentMethod}
                    onChange={handleChange}
                    required
                  >
                    <option value="UPI">UPI</option>
                    <option value="Cash">Cash</option>
                    <option value="Bank Transfer">Bank Transfer</option>
                    <option value="Card">Card</option>
                  </select>
                </label>

                <label>
                  Payment Status
                  <select
                    name="status"
                    value={formData.status}
                    onChange={handleChange}
                    required
                  >
                    <option value="Pending">Pending</option>
                    <option value="Received">Received</option>
                  </select>
                </label>

                <label className="full-width">
                  Notes
                  <textarea
                    name="notes"
                    value={formData.notes}
                    onChange={handleChange}
                    placeholder="Optional payment notes..."
                  />
                </label>
              </div>

              {error && <div className="payment-message">{error}</div>}

              <div className="payment-form-actions">
                <button
                  type="button"
                  className="payment-cancel-btn"
                  onClick={() => setShowModal(false)}
                >
                  Cancel
                </button>

                <button type="submit" className="payment-add-btn">
                  {editingId ? "Update Payment" : "Save Payment"}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

export default Payments;
