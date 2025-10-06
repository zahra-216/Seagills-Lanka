import { useState, useEffect } from "react";
import axios from "axios";
import "./Preorder.css";

const API_URL = "http://localhost:5000/api/preorders"; // Adjust to your backend

const Preorder = () => {
  const [preorders, setPreorders] = useState([]);
  const [selectedPreorder, setSelectedPreorder] = useState(null);
  const [loading, setLoading] = useState(false);
  const [newPreorder, setNewPreorder] = useState({
    registeredCustomerID: "",
    address: "",
    products: [],
    orderDate: "",
  });

  // Fetch all preorders
  const fetchPreorders = async () => {
    try {
      setLoading(true);
      const { data } = await axios.get(API_URL);
      setPreorders(data.preorders);
    } catch (error) {
      console.error("Error fetching preorders:", error);
      alert("Error fetching preorders");
    } finally {
      setLoading(false);
    }
  };

  // Fetch single preorder by ID
  const fetchPreorderById = async (id) => {
    try {
      const { data } = await axios.get(`${API_URL}/${id}`);
      setSelectedPreorder(data.preorder);
    } catch (error) {
      console.error("Error fetching preorder:", error);
      alert("Error fetching preorder details");
    }
  };

  // Create new preorder
  const handleCreatePreorder = async () => {
    try {
      const { data } = await axios.post(API_URL, newPreorder);
      alert(data.message); // Use backend response
      setNewPreorder({
        registeredCustomerID: "",
        address: "",
        products: [],
        orderDate: "",
      });
      fetchPreorders();
    } catch (error) {
      console.error("Error creating preorder:", error);
      alert(error.response?.data?.message || "Error creating preorder");
    }
  };

  // Verify preorder
  const handleVerifyPreorder = async (id, status) => {
    try {
      const { data } = await axios.put(`${API_URL}/verify/${id}`, {
        verificationStatus: status,
        verifiedBy: "Coordinator123",
        coordinatorNotes: "Verified",
      });
      alert(data.message); // Use backend response
      fetchPreorders();
    } catch (error) {
      console.error("Error verifying preorder:", error);
      alert(error.response?.data?.message || "Error verifying preorder");
    }
  };

  // Update delivery status
  const handleUpdateDelivery = async (id, status) => {
    try {
      const { data } = await axios.put(`${API_URL}/delivery/${id}`, {
        deliveryStatus: status,
        coordinatorID: "Coordinator123",
        deliveryNotes: "Delivered successfully",
        deliveredAt: new Date(),
      });
      alert(data.message); // Use backend response
      fetchPreorders();
    } catch (error) {
      console.error("Error updating delivery:", error);
      alert(error.response?.data?.message || "Error updating delivery status");
    }
  };

  useEffect(() => {
    fetchPreorders();
  }, []);

  return (
    <div className="preorder-container">
      <h1>Preorders</h1>
      {loading && <p>Loading...</p>}

      <h2>Create Preorder</h2>
      <div>
        <input
          type="text"
          placeholder="Customer ID"
          value={newPreorder.registeredCustomerID}
          onChange={(e) =>
            setNewPreorder({ ...newPreorder, registeredCustomerID: e.target.value })
          }
        />
        <input
          type="text"
          placeholder="Delivery Address"
          value={newPreorder.address}
          onChange={(e) =>
            setNewPreorder({ ...newPreorder, address: e.target.value })
          }
        />
        <button onClick={handleCreatePreorder}>Create Preorder</button>
      </div>

      <h2>All Preorders</h2>
      <ul>
        {preorders.map((p) => (
          <li key={p._id}>
            <p>
              <strong>Customer:</strong> {p.registeredCustomerID.firstName}{" "}
              {p.registeredCustomerID.lastName} | <strong>Status:</strong> {p.orderStatus}
            </p>
            <button onClick={() => fetchPreorderById(p._id)}>View Details</button>
            <button onClick={() => handleVerifyPreorder(p._id, "verified")}>
              Verify
            </button>
            <button onClick={() => handleUpdateDelivery(p._id, "delivered")}>
              Mark as Delivered
            </button>
          </li>
        ))}
      </ul>

      {selectedPreorder && (
        <div>
          <h2>Preorder Details</h2>
          <p>
            <strong>Customer:</strong> {selectedPreorder.registeredCustomerID.firstName}{" "}
            {selectedPreorder.registeredCustomerID.lastName}
          </p>
          <p>
            <strong>Address:</strong> {selectedPreorder.address}
          </p>
          <p>
            <strong>Products:</strong>
          </p>
          <ul>
            {selectedPreorder.products.map((prod) => (
              <li key={prod._id}>
                {prod.productID.productName} - Quantity: {prod.quantity}
              </li>
            ))}
          </ul>
        </div>
      )}
    </div>
  );
};

export default Preorder;
