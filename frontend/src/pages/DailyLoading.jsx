// src/pages/DailyLoading.jsx
import React, { useState, useEffect, useCallback, useMemo } from "react";
import styled from "styled-components";
import theme from "../styles/theme";
import { useNavigate } from "react-router-dom";
import { FaTruck, FaSave } from "react-icons/fa";
import { dailyLoadingAPI, assignedTruckAPI, productAPI } from "../services/api";
import Modal from "../Component/Modal";

// Import Reusable Components
import PageLayout from "../Component/Layout/PageLayout";
import FormGroup from "../Component/form/FormGroup";
import ProductInputSection from "../Component/form/ProductInputSection";
import ProductsList from "../Component/form/ProductsList";

const categories = ["fish", "meat", "veg & spices", "fruits"];
const units = ["kg", "g", "nos", "pcs", "bunch"];

const DailyLoading = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [products, setProducts] = useState([]);
  const [todayAssignment, setTodayAssignment] = useState(null);

  const [modal, setModal] = useState({
    isOpen: false,
    type: "success",
    title: "",
    message: "",
  });

  const [formData, setFormData] = useState({
    truckID: "",
    coordinatorID: "",
    // Ensures date is today and read-only
    date: new Date().toISOString().split("T")[0],
    truckCategory: "",
    defaultStockItems: [],
  });

  const [currentProduct, setCurrentProduct] = useState({
    productID: "",
    productName: "",
    quantity: "",
    unit: "pcs",
  });

  // --- Core Functionality (Logic & State) ---

  // Filter products based on selected category (Memoized)
  const filteredProducts = useMemo(() => {
    if (!formData.truckCategory || products.length === 0) {
      return [];
    }

    return products.filter((product) => {
      const productCategory = product.category
        ? product.category.toLowerCase().trim()
        : "";
      const selectedCategory = formData.truckCategory.toLowerCase().trim();
      return productCategory === selectedCategory;
    });
  }, [formData.truckCategory, products]);

  // Reset product selection when category changes
  useEffect(() => {
    setCurrentProduct((prev) => ({
      ...prev,
      productID: "",
      productName: "",
      quantity: "", // Also reset quantity to ensure user enters a new one
    }));
  }, [formData.truckCategory]);

  const fetchAllProducts = useCallback(async () => {
    try {
      const response = await productAPI.getAllProducts();
      let productData = response.data;

      if (productData && !Array.isArray(productData) && productData.products) {
        productData = productData.products;
      }

      if (Array.isArray(productData)) {
        setProducts(productData);
      } else {
        setProducts([]);
        setModal({
          isOpen: true,
          type: "error",
          title: "Error Loading Products",
          message: "Invalid product data format received",
        });
      }
    } catch (err) {
      setProducts([]);
      setModal({
        isOpen: true,
        type: "error",
        title: "Failed to Load Products",
        message: err.response?.data?.message || err.message,
      });
    }
  }, []);

  const fetchTodayAssignment = useCallback(async () => {
    // ... (fetchTodayAssignment logic from previous step, ensuring setFormData)
    try {
      const userStr = localStorage.getItem("user");
      if (!userStr) {
        navigate("/login");
        return;
      }

      const user = JSON.parse(userStr);
      const today = new Date().toISOString().split("T")[0];

      const response = await assignedTruckAPI.getAssignmentsByDate(today);

      if (response.data.success && response.data.assignments.length > 0) {
        const myAssignment = response.data.assignments.find(
          (a) => a.deliveryCoordinatorID._id === user.id
        );

        if (myAssignment) {
          setTodayAssignment(myAssignment);
          setFormData((prev) => ({
            ...prev,
            truckID: myAssignment.truckID._id,
            coordinatorID: user.id,
          }));
        } else {
          setModal({
            isOpen: true,
            type: "error",
            title: "No Assignment Found",
            message: "No truck has been assigned to you for today",
          });
        }
      } else {
        setModal({
          isOpen: true,
          type: "error",
          title: "No Assignments",
          message: "No truck assignments found for today",
        });
      }
    } catch (err) {
      setModal({
        isOpen: true,
        type: "error",
        title: "Failed to Load Assignment",
        message: err.response?.data?.message || err.message,
      });
    }
  }, [navigate]);

  useEffect(() => {
    // Remove body padding
    document.body.style.paddingTop = "0";
    return () => {
      document.body.style.paddingTop = "80px";
    };
  }, []);

  useEffect(() => {
    fetchTodayAssignment();
    fetchAllProducts();
  }, [fetchTodayAssignment, fetchAllProducts]);

  // --- Handlers ---

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleProductChange = (e) => {
    const { name, value } = e.target;

    if (name === "productID") {
      const selectedProduct = filteredProducts.find((p) => p._id === value);
      setCurrentProduct((prev) => ({
        ...prev,
        productID: value,
        productName: selectedProduct ? selectedProduct.productName : "",
      }));
    } else {
      setCurrentProduct((prev) => ({ ...prev, [name]: value }));
    }
  };

  const addProduct = () => {
    if (!currentProduct.productID || !currentProduct.quantity) {
      setModal({
        isOpen: true,
        type: "error",
        title: "Missing Information",
        message: "Please select a product and enter quantity",
      });
      return;
    }

    setFormData((prev) => ({
      ...prev,
      defaultStockItems: [
        ...prev.defaultStockItems,
        {
          productID: currentProduct.productID,
          productName: currentProduct.productName,
          quantity: parseFloat(currentProduct.quantity),
          unit: currentProduct.unit,
        },
      ],
    }));

    setCurrentProduct({
      productID: "",
      productName: "",
      quantity: "",
      unit: "pcs",
    });
  };

  const removeProduct = (index) => {
    setFormData((prev) => ({
      ...prev,
      defaultStockItems: prev.defaultStockItems.filter((_, i) => i !== index),
    }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (
      !formData.truckCategory ||
      !formData.truckID ||
      !formData.coordinatorID
    ) {
      setModal({
        isOpen: true,
        type: "error",
        title: "Missing Information",
        message: "Truck, Coordinator, and Category information is required.",
      });
      return;
    }

    try {
      setLoading(true);
      const dataToSend = {
        ...formData,
        defaultStockItems: formData.defaultStockItems.map((item) => ({
          productID: item.productID,
          quantity: item.quantity,
          unit: item.unit,
        })),
      };

      const response = await dailyLoadingAPI.createLoading(dataToSend);

      if (response.data.success) {
        setModal({
          isOpen: true,
          type: "success",
          title: "Success!",
          message:
            "Daily loading manifest created successfully! Redirecting...",
        });
        setTimeout(() => navigate("/coordinator-dashboard"), 2000);
      }
    } catch (err) {
      setModal({
        isOpen: true,
        type: "error",
        title: "Failed to Create Loading",
        message:
          err.response?.data?.message ||
          "An error occurred while creating the loading manifest",
      });
    } finally {
      setLoading(false);
    }
  };

  // --- Render (Assembling Components) ---
  return (
    <PageLayout
      pageTitle="Daily Loading"
      pageSubtitle="Record products loaded for today's delivery"
    >
      <Modal
        isOpen={modal.isOpen}
        onClose={() => setModal({ ...modal, isOpen: false })}
        type={modal.type}
        title={modal.title}
        message={modal.message}
      />

      <FormCard>
        <form onSubmit={handleSubmit}>
          {/* Loading Information Section */}
          <SectionHeader>
            <FaTruck /> Loading Information
          </SectionHeader>

          <FormGrid>
            {/* 1. Truck (Display Field) */}
            <FormGroup label="Truck" type="display" note="Plate Number">
              {todayAssignment?.truckID?.plateNo || "Loading..."}
            </FormGroup>

            {/* 2. Coordinator (Display Field) */}
            <FormGroup label="Coordinator" type="display" note="Your Username">
              {JSON.parse(localStorage.getItem("user") || "{}").username}
            </FormGroup>

            {/* 3. Date (Read-Only Input Field) */}
            <FormGroup
              label="Date"
              type="input"
              inputType="date"
              name="date"
              value={formData.date}
              onChange={handleInputChange}
              readOnly
              min={new Date().toISOString().split("T")[0]}
              max={new Date().toISOString().split("T")[0]}
            />

            {/* 4. Category (Select Field) - MOVED HERE */}
            <FormGroup
              label="Category *"
              type="select"
              name="truckCategory"
              value={formData.truckCategory}
              onChange={handleInputChange}
              required
            >
              <option value="">Select category...</option>
              {categories.map((cat) => (
                <option key={cat} value={cat}>
                  {cat.charAt(0).toUpperCase() + cat.slice(1)}
                </option>
              ))}
            </FormGroup>
          </FormGrid>

          {/* Divider and Product Input */}
          <SectionDivider />

          {/* Reusable Product Input Section (Handles Add Products) */}
          <ProductInputSection
            category={formData.truckCategory}
            currentProduct={currentProduct}
            filteredProducts={filteredProducts}
            units={units}
            handleProductChange={handleProductChange}
            addProduct={addProduct}
          />

          {/* Reusable Products List */}
          {formData.defaultStockItems.length > 0 && (
            <>
              <SectionDivider />
              <ProductsList
                items={formData.defaultStockItems}
                removeProduct={removeProduct}
              />
            </>
          )}

          <ButtonGroup>
            <SubmitButton type="submit" disabled={loading}>
              <FaSave /> {loading ? "Creating..." : "Complete Loading"}
            </SubmitButton>
          </ButtonGroup>
        </form>
      </FormCard>
    </PageLayout>
  );
};

// Styled Components for the Main Container (remaining local styles)
const FormCard = styled.div`
  background: ${theme.colors.white};
  border-radius: ${theme.borderRadius.xl};
  padding: ${theme.spacing.xl};
  box-shadow: 0 2px 8px ${theme.colors.shadow};
`;

const SectionHeader = styled.h3`
  color: ${theme.colors.textPrimary};
  font-size: ${theme.typography.fontSize.xl};
  font-weight: ${theme.typography.fontWeight.semibold};
  margin: 0 0 ${theme.spacing.lg};
  display: flex;
  align-items: center;
  gap: ${theme.spacing.sm};
`;

const FormGrid = styled.div`
  /* Updated grid to accommodate 4 items in the top section */
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: ${theme.spacing.lg};
  margin-bottom: ${theme.spacing.lg};
`;

const SectionDivider = styled.div`
  height: 1px;
  background: ${theme.colors.border};
  margin: ${theme.spacing.xl} 0;
`;

const ButtonGroup = styled.div`
  display: flex;
  justify-content: flex-end;
  gap: ${theme.spacing.md};
  margin-top: ${theme.spacing.xl};
`;

const SubmitButton = styled.button`
  background: linear-gradient(
    135deg,
    ${theme.colors.primary} 0%,
    ${theme.colors.secondary} 100%
  );
  color: ${theme.colors.white};
  border: none;
  padding: ${theme.spacing.md} ${theme.spacing.xl};
  border-radius: ${theme.borderRadius.md};
  font-weight: ${theme.typography.fontWeight.semibold};
  font-size: ${theme.typography.fontSize.base};
  cursor: pointer;
  transition: all ${theme.transitions.normal};
  display: flex;
  align-items: center;
  gap: ${theme.spacing.sm};

  &:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 8px 16px ${theme.colors.shadowMedium};
  }

  &:disabled {
    opacity: 0.6;
    cursor: not-allowed;
  }
`;

export default DailyLoading;
