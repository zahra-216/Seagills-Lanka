import React, { useEffect, useState } from "react";
import "./Profile.css";

function Profile({ userId, token }) {
  const [preorders, setPreorders] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  // Edit Modal State
  const [showEditModal, setShowEditModal] = useState(false);
  const [editOrder, setEditOrder] = useState(null);
  const [editDate, setEditDate] = useState("");
  const [editProducts, setEditProducts] = useState([]);

  // Delete Confirmation State
  const [showDeleteConfirm, setShowDeleteConfirm] = useState(false);
  const [deleteId, setDeleteId] = useState(null);

  // Use props if given, else fallback to localStorage
  const actualUserId = userId || JSON.parse(localStorage.getItem("user"))?.id;
  const actualToken = token || localStorage.getItem("token");

  const user = JSON.parse(localStorage.getItem("user"));

  useEffect(() => {
    async function fetchPreorders() {
      setLoading(true);
      setError("");
      if (!actualUserId || !actualToken) {
        setError("User ID or token is missing. Please log in again.");
        setLoading(false);
        return;
      }
      try {
        const res = await fetch(
          `http://localhost:5000/api/preorders/customer/${actualUserId}`,
          { headers: { Authorization: `Bearer ${actualToken}` } }
        );
        if (!res.ok) throw new Error("Could not fetch preorders.");
        const data = await res.json();
        setPreorders(data.preorders || []);
      } catch (err) {
        setError("Failed to load preorders.");
      }
      setLoading(false);
    }
    fetchPreorders();
  }, [actualUserId, actualToken]);

  // ----- DELETE HANDLERS -----
  function handleDeleteClick(orderId) {
    setDeleteId(orderId);
    setShowDeleteConfirm(true);
  }
  async function confirmDelete() {
    try {
      await fetch(`http://localhost:5000/api/preorders/${deleteId}`, {
        method: "DELETE",
        headers: { Authorization: `Bearer ${actualToken}` },
      });
      setPreorders(prev => prev.filter(o => o._id !== deleteId));
    } catch (err) {
      alert("Delete failed. Try again!");
    }
    setShowDeleteConfirm(false);
    setDeleteId(null);
  }

  // ----- EDIT HANDLERS -----
  function handleEditClick(order) {
    setEditOrder(order);
    setEditDate(order.orderDate ? order.orderDate.slice(0,10) : "");
    setEditProducts(order.products.map(prod => ({
      ...prod,
      newQuantity: prod.quantity
    })));
    setShowEditModal(true);
  }
  function handleProductQuantityChange(idx, value) {
    setEditProducts(prev =>
      prev.map((p, i) => (i === idx ? { ...p, newQuantity: value } : p))
    );
  }
  async function handleEditSave() {
    try {
      const productsBody = editProducts.map(prod => ({
        productID: prod.productID._id,
        quantity: Number(prod.newQuantity)
      }));
      const res = await fetch(`http://localhost:5000/api/preorders/${editOrder._id}`, {
        method: "PUT",
        headers: {
          Authorization: `Bearer ${actualToken}`,
          "Content-Type": "application/json"
        },
        body: JSON.stringify({
          orderDate: editDate,
          products: productsBody
        })
      });
      if (!res.ok) throw new Error("Could not update preorder.");
      setPreorders(prev =>
        prev.map(order =>
          order._id === editOrder._id
            ? {
                ...order,
                orderDate: editDate,
                products: editProducts.map(prod => ({
                  ...prod,
                  quantity: Number(prod.newQuantity)
                }))
              }
            : order
        )
      );
      setShowEditModal(false);
      setEditOrder(null);
    } catch (err) {
      alert("Failed to update the preorder.");
    }
  }

  // ----- Helper: Calculate updated total price in modal -----
  function getEditTotalAmount() {
    return editProducts.reduce(
      (sum, prod) =>
        sum +
        (prod.productID.price ? Number(prod.productID.price) : 0) *
          (prod.newQuantity ? Number(prod.newQuantity) : 0),
      0
    );
  }

  // ----- RENDER -----
  return (
    <div className="profile-container">
      {/* Greeting */}
      <div className="profile-greeting">
        {user ? `Hello, ${user.username}!` : "Hello!"}
      </div>
      <h2 className="profile-title">Your Preorders</h2>
      {loading && <p className="profile-loading">Loading...</p>}
      {error && <p className="profile-error">{error}</p>}
      {!loading && !error && (
        <>
          {preorders.length === 0 ? (
            <p className="profile-empty">You have no preorders yet.</p>
          ) : (
            <ul className="profile-preorders-list">
              {preorders.map(order => (
                <li key={order._id} className="profile-preorder-card">
                  <div className="profile-card-header">
                    <span className="profile-preorder-date">
                      {order.orderDate
                        ? new Date(order.orderDate).toLocaleDateString()
                        : "No Date"}
                    </span>
                    <span className={`profile-status status-${order.orderStatus}`}>
                      {order.orderStatus}
                    </span>
                  </div>
                  <div className="profile-card-body">
                    <div><b>Branch:</b> {order.branchID?.branchName || "N/A"}</div>
                    <div>
                      <b>Products:</b>
                      <ul className="profile-product-list">
                        {order.products.map(prod => (
                          <li key={prod._id}>
                            {prod.productID.productName} ({prod.quantity} units)
                          </li>
                        ))}
                      </ul>
                    </div>
                    <div><b>Total items:</b> {order.totalItems}</div>
                    <div><b>Total price:</b> Rs. {order.totalAmount}</div>
                    {order.payment && (
                      <div>
                        <b>Payment:</b> {order.payment.status || "Unknown"}
                      </div>
                    )}
                  </div>
                  <div className="profile-card-actions">
                    <button
                      onClick={() => handleEditClick(order)}
                      className="profile-edit-btn"
                    >
                      Edit
                    </button>
                    <button
                      onClick={() => handleDeleteClick(order._id)}
                      className="profile-delete-btn"
                    >
                      Delete
                    </button>
                  </div>
                </li>
              ))}
            </ul>
          )}
        </>
      )}

      {/* DELETE CONFIRMATION MODAL */}
      {showDeleteConfirm && (
        <div className="modal-overlay">
          <div className="modal">
            <p>Are you sure you want to delete this preorder?</p>
            <button onClick={confirmDelete}>Yes</button>
            <button onClick={() => setShowDeleteConfirm(false)}>No</button>
          </div>
        </div>
      )}

      {/* EDIT MODAL */}
      {showEditModal && editOrder && (
        <div className="modal-overlay">
          <div className="modal">
            <h3>Edit Preorder</h3>
            <label>
              Preorder Date:{" "}
              <input
                type="date"
                value={editDate}
                onChange={e => setEditDate(e.target.value)}
              />
            </label>
            <div>
              <h4>Products & Quantity:</h4>
              <ul>
                {editProducts.map((prod, idx) => (
                  <li key={prod._id}>
                    {/* Show line total as price * quantity */}
                    {prod.productID.productName} (Rs. {(Number(prod.productID.price) * Number(prod.newQuantity)).toFixed(2)})
                    <input
                      type="number"
                      min="1"
                      value={prod.newQuantity}
                      onChange={e => handleProductQuantityChange(idx, e.target.value)}
                    />
                  </li>
                ))}
              </ul>
              <div style={{ marginTop: "12px", fontWeight: 600 }}>
                Total Price: Rs. {getEditTotalAmount().toFixed(2)}
              </div>
            </div>
            <button onClick={handleEditSave}>Save Changes</button>
            <button onClick={() => setShowEditModal(false)}>Cancel</button>
          </div>
        </div>
      )}
    </div>
  );
}

export default Profile;
