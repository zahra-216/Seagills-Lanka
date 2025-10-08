// src/pages/DailyLoading.jsx
import React, { useState, useEffect } from "react";
import styled from "styled-components";
import theme from "../styles/theme";
import { useNavigate } from "react-router-dom";
import { FaTruck, FaPlus, FaTimes, FaSave, FaArrowLeft } from "react-icons/fa";
import { dailyLoadingAPI, assignedTruckAPI, productAPI } from "../services/api";
import Modal from "../components/Modal";

const DailyLoading = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [products, setProducts] = useState([]);
  const [filteredProducts, setFilteredProducts] = useState([]);
  const [todayAssignment, setTodayAssignment] = useState(null);

  // Modal states
  const [modal, setModal] = useState({
    isOpen: false,
    type: "success",
    title: "",
    message: "",
  });

  const [formData, setFormData] = useState({
    truckID: "",
    coordinatorID: "",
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

  const categories = ["fish", "meat", "veg & spices", "fruits"];
  const units = ["kg", "g", "nos", "pcs", "bunch"];

  // Remove body padding from NavBar
  useEffect(() => {
    document.body.style.paddingTop = "0";
    return () => {
      document.body.style.paddingTop = "80px";
    };
  }, []);

  useEffect(() => {
    fetchTodayAssignment();
    fetchAllProducts();
  }, []);

  // Filter products when category changes
  useEffect(() => {
    console.log("Category changed to:", formData.truckCategory);
    console.log("All products:", products);

    if (formData.truckCategory && products.length > 0) {
      const filtered = products.filter((product) => {
        console.log(
          `Comparing: product.category="${product.category}" with selected="${formData.truckCategory}"`
        );
        // Case-insensitive comparison and trim whitespace
        return (
          product.category &&
          product.category.toLowerCase().trim() ===
            formData.truckCategory.toLowerCase().trim()
        );
      });
      console.log("Filtered products:", filtered);
      setFilteredProducts(filtered);
    } else {
      setFilteredProducts([]);
    }
    // Reset product selection when category changes
    setCurrentProduct((prev) => ({
      ...prev,
      productID: "",
      productName: "",
    }));
  }, [formData.truckCategory, products]);

  const fetchAllProducts = async () => {
    try {
      console.log("Fetching products from API...");
      const response = await productAPI.getAllProducts();
      console.log("Raw API response:", response);
      console.log("Response data:", response.data);

      let productData = response.data;

      if (productData && !Array.isArray(productData) && productData.products) {
        productData = productData.products;
      }

      console.log("Processed product data:", productData);

      if (Array.isArray(productData)) {
        setProducts(productData);
        console.log(`Loaded ${productData.length} products`);
      } else {
        console.error("Product data is not an array:", productData);
        setProducts([]);
        setModal({
          isOpen: true,
          type: "error",
          title: "Error Loading Products",
          message: "Invalid product data format received from server",
        });
      }
    } catch (err) {
      console.error("Error fetching products:", err);
      console.error("Error response:", err.response);
      const errorMsg =
        err.response?.data?.message || err.message || "Unknown error";
      setProducts([]);
      setModal({
        isOpen: true,
        type: "error",
        title: "Failed to Load Products",
        message: errorMsg,
      });
    }
  };

  const fetchTodayAssignment = async () => {
    try {
      const userStr = localStorage.getItem("user");
      if (!userStr) {
        navigate("/login");
        return;
      }

      const user = JSON.parse(userStr);
      console.log("Current user:", user);

      const today = new Date().toISOString().split("T")[0];
      console.log("Fetching assignments for date:", today);

      const response = await assignedTruckAPI.getAssignmentsByDate(today);
      console.log("Assignments response:", response.data);

      if (response.data.success && response.data.assignments.length > 0) {
        console.log("All assignments:", response.data.assignments);

        const myAssignment = response.data.assignments.find(
          (a) => a.deliveryCoordinatorID._id === user.id
        );

        console.log("My assignment:", myAssignment);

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
          console.warn("No assignment found for coordinator:", user.id);
        }
      } else {
        setModal({
          isOpen: true,
          type: "error",
          title: "No Assignments",
          message: "No truck assignments found for today",
        });
        console.warn("No assignments for date:", today);
      }
    } catch (err) {
      console.error("Error fetching assignment:", err);
      console.error("Error details:", err.response);
      setModal({
        isOpen: true,
        type: "error",
        title: "Failed to Load Assignment",
        message: err.response?.data?.message || err.message,
      });
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({
      ...prev,
      [name]: value,
    }));
  };

  const handleProductChange = (e) => {
    const { name, value } = e.target;

    if (name === "productID") {
      // Find the selected product to get its name
      const selectedProduct = filteredProducts.find((p) => p._id === value);
      setCurrentProduct((prev) => ({
        ...prev,
        productID: value,
        productName: selectedProduct ? selectedProduct.productName : "",
      }));
    } else {
      setCurrentProduct((prev) => ({
        ...prev,
        [name]: value,
      }));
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

    if (!formData.truckCategory) {
      setModal({
        isOpen: true,
        type: "error",
        title: "Missing Category",
        message: "Please select a category before proceeding",
      });
      return;
    }

    if (!formData.truckID || !formData.coordinatorID) {
      setModal({
        isOpen: true,
        type: "error",
        title: "Missing Information",
        message: "Truck and Coordinator information is required",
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
          message: "Daily loading manifest created successfully!",
        });

        setTimeout(() => {
          navigate("/coordinator-dashboard");
        }, 2000);
      }
    } catch (err) {
      console.error("Error creating loading:", err);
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

  return (
    <PageContainer>
      <Modal
        isOpen={modal.isOpen}
        onClose={() => setModal({ ...modal, isOpen: false })}
        type={modal.type}
        title={modal.title}
        message={modal.message}
      />

      <Header>
        <LogoSection onClick={() => navigate("/coordinator-dashboard")}>
          <Logo>
            <FaTruck />
          </Logo>
          <BrandInfo>
            <BrandName>Seagills Lanka</BrandName>
            <BrandTagline>Delivery Management</BrandTagline>
          </BrandInfo>
        </LogoSection>

        <UserSection>
          <UserInfo>
            <UserName>
              {JSON.parse(localStorage.getItem("user") || "{}").username}
            </UserName>
            <UserRole>Coordinator</UserRole>
          </UserInfo>
          <SignOutButton onClick={() => navigate("/coordinator-dashboard")}>
            <FaArrowLeft /> Back
          </SignOutButton>
        </UserSection>
      </Header>

      <MainContent>
        <PageHeader>
          <PageTitle>Daily Loading</PageTitle>
          <PageSubtitle>
            Record products loaded for today's delivery
          </PageSubtitle>
        </PageHeader>

        <FormCard>
          <form onSubmit={handleSubmit}>
            <SectionHeader>
              <FaTruck /> Loading Information
            </SectionHeader>

            <FormGrid>
              <FormGroup>
                <Label>Truck</Label>
                <DisplayField>
                  {todayAssignment?.truckID?.plateNo || "Loading..."}
                  <FieldNote>Plate Number</FieldNote>
                </DisplayField>
              </FormGroup>

              <FormGroup>
                <Label>Coordinator</Label>
                <DisplayField>
                  {JSON.parse(localStorage.getItem("user") || "{}").username}
                  <FieldNote>Your Username</FieldNote>
                </DisplayField>
              </FormGroup>

              <FormGroup>
                <Label>Date</Label>
                <Input
                  type="date"
                  name="date"
                  value={formData.date}
                  onChange={handleInputChange}
                  min={new Date().toISOString().split("T")[0]}
                  max={new Date().toISOString().split("T")[0]}
                  readOnly
                />
              </FormGroup>

              <FormGroup>
                <Label>Category *</Label>
                <Select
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
                </Select>
              </FormGroup>
            </FormGrid>

            <SectionDivider />

            <SectionHeader>Add Products</SectionHeader>

            {!formData.truckCategory && (
              <InfoMessage>
                Please select a category first to see available products
              </InfoMessage>
            )}

            {formData.truckCategory && (
              <>
                <ProductInputGrid>
                  <FormGroup>
                    <Label>Product *</Label>
                    <Select
                      name="productID"
                      value={currentProduct.productID}
                      onChange={handleProductChange}
                      disabled={!formData.truckCategory}
                    >
                      <option value="">Select product...</option>
                      {filteredProducts.map((product) => (
                        <option key={product._id} value={product._id}>
                          {product.productName} - LKR {product.price}
                        </option>
                      ))}
                    </Select>
                    {filteredProducts.length === 0 &&
                      formData.truckCategory && (
                        <FieldNote>
                          No products found for this category
                        </FieldNote>
                      )}
                  </FormGroup>

                  <FormGroup>
                    <Label>Quantity *</Label>
                    <Input
                      type="number"
                      name="quantity"
                      value={currentProduct.quantity}
                      onChange={handleProductChange}
                      placeholder="Enter quantity..."
                      min="0"
                      step="0.01"
                    />
                  </FormGroup>

                  <FormGroup>
                    <Label>Unit *</Label>
                    <Select
                      name="unit"
                      value={currentProduct.unit}
                      onChange={handleProductChange}
                    >
                      {units.map((unit) => (
                        <option key={unit} value={unit}>
                          {unit}
                        </option>
                      ))}
                    </Select>
                  </FormGroup>
                </ProductInputGrid>

                <AddProductButton type="button" onClick={addProduct}>
                  <FaPlus /> Add Product
                </AddProductButton>
              </>
            )}

            {formData.defaultStockItems.length > 0 && (
              <>
                <SectionDivider />
                <ProductsList>
                  <ProductsHeader>
                    Added Products ({formData.defaultStockItems.length})
                  </ProductsHeader>
                  {formData.defaultStockItems.map((item, index) => (
                    <ProductItem key={index}>
                      <ProductInfo>
                        <ProductName>{item.productName}</ProductName>
                        <ProductDetails>
                          Quantity: {item.quantity} {item.unit}
                        </ProductDetails>
                      </ProductInfo>
                      <RemoveButton
                        type="button"
                        onClick={() => removeProduct(index)}
                      >
                        <FaTimes />
                      </RemoveButton>
                    </ProductItem>
                  ))}
                </ProductsList>
              </>
            )}

            <ButtonGroup>
              <SubmitButton type="submit" disabled={loading}>
                <FaSave /> {loading ? "Creating..." : "Complete Loading"}
              </SubmitButton>
            </ButtonGroup>
          </form>
        </FormCard>
      </MainContent>
    </PageContainer>
  );
};

// Styled Components
const PageContainer = styled.div`
  min-height: 100vh;
  background: ${theme.colors.background};
  font-family: ${theme.typography.fontFamily};
`;

const Header = styled.header`
  background: linear-gradient(
    135deg,
    ${theme.colors.primary} 0%,
    ${theme.colors.primaryDark} 100%
  );
  padding: ${theme.spacing.lg} ${theme.spacing.xl};
  display: flex;
  justify-content: space-between;
  align-items: center;
  box-shadow: 0 2px 8px ${theme.colors.shadow};
`;

const LogoSection = styled.div`
  display: flex;
  align-items: center;
  gap: ${theme.spacing.md};
  cursor: pointer;
`;

const Logo = styled.div`
  width: 50px;
  height: 50px;
  background: ${theme.colors.white};
  border-radius: ${theme.borderRadius.lg};
  display: flex;
  align-items: center;
  justify-content: center;
  color: ${theme.colors.primary};
  font-size: 24px;
`;

const BrandInfo = styled.div`
  display: flex;
  flex-direction: column;
`;

const BrandName = styled.h1`
  color: ${theme.colors.white};
  font-size: ${theme.typography.fontSize["2xl"]};
  font-weight: ${theme.typography.fontWeight.bold};
  margin: 0;
`;

const BrandTagline = styled.p`
  color: rgba(255, 255, 255, 0.9);
  font-size: ${theme.typography.fontSize.sm};
  margin: 0;
`;

const UserSection = styled.div`
  display: flex;
  align-items: center;
  gap: ${theme.spacing.lg};
`;

const UserInfo = styled.div`
  text-align: right;
`;

const UserName = styled.div`
  color: ${theme.colors.white};
  font-weight: ${theme.typography.fontWeight.semibold};
  font-size: ${theme.typography.fontSize.base};
`;

const UserRole = styled.div`
  color: rgba(255, 255, 255, 0.85);
  font-size: ${theme.typography.fontSize.sm};
`;

const SignOutButton = styled.button`
  background: ${theme.colors.white};
  color: ${theme.colors.primary};
  border: none;
  padding: ${theme.spacing.sm} ${theme.spacing.lg};
  border-radius: ${theme.borderRadius.md};
  font-weight: ${theme.typography.fontWeight.semibold};
  cursor: pointer;
  transition: all ${theme.transitions.normal};
  display: flex;
  align-items: center;
  gap: ${theme.spacing.sm};

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px ${theme.colors.shadowMedium};
  }
`;

const MainContent = styled.main`
  max-width: 1200px;
  margin: 0 auto;
  padding: ${theme.spacing.xl};
`;

const PageHeader = styled.div`
  margin-bottom: ${theme.spacing.xl};
`;

const PageTitle = styled.h2`
  color: ${theme.colors.textPrimary};
  font-size: ${theme.typography.fontSize["3xl"]};
  font-weight: ${theme.typography.fontWeight.bold};
  margin: 0 0 ${theme.spacing.xs};
`;

const PageSubtitle = styled.p`
  color: ${theme.colors.textSecondary};
  font-size: ${theme.typography.fontSize.base};
  margin: 0;
`;

const ErrorBanner = styled.div`
  background: #fee;
  border: 1px solid #fcc;
  border-radius: ${theme.borderRadius.md};
  padding: ${theme.spacing.md} ${theme.spacing.lg};
  margin-bottom: ${theme.spacing.lg};
  display: flex;
  justify-content: space-between;
  align-items: center;
`;

const ErrorText = styled.span`
  color: #c33;
  font-weight: ${theme.typography.fontWeight.medium};
`;

const SuccessBanner = styled.div`
  background: #efe;
  border: 1px solid #cfc;
  border-radius: ${theme.borderRadius.md};
  padding: ${theme.spacing.md} ${theme.spacing.lg};
  margin-bottom: ${theme.spacing.lg};
`;

const SuccessText = styled.span`
  color: #3c3;
  font-weight: ${theme.typography.fontWeight.medium};
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  color: #c33;
  cursor: pointer;
  font-size: 18px;
  padding: ${theme.spacing.xs};
`;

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
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: ${theme.spacing.lg};
  margin-bottom: ${theme.spacing.lg};
`;

const ProductInputGrid = styled.div`
  display: grid;
  grid-template-columns: 2fr 1fr 1fr;
  gap: ${theme.spacing.lg};
  margin-bottom: ${theme.spacing.md};

  @media (max-width: 768px) {
    grid-template-columns: 1fr;
  }
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
`;

const Label = styled.label`
  color: ${theme.colors.textPrimary};
  font-size: ${theme.typography.fontSize.sm};
  font-weight: ${theme.typography.fontWeight.medium};
  margin-bottom: ${theme.spacing.sm};
`;

const Input = styled.input`
  padding: ${theme.spacing.md};
  border: 1px solid ${theme.colors.border};
  border-radius: ${theme.borderRadius.md};
  font-size: ${theme.typography.fontSize.base};
  transition: all ${theme.transitions.fast};

  &:focus {
    outline: none;
    border-color: ${theme.colors.primary};
    box-shadow: 0 0 0 3px rgba(55, 186, 190, 0.1);
  }

  &:disabled {
    background: ${theme.colors.backgroundDark};
    cursor: not-allowed;
  }
`;

const DisplayField = styled.div`
  padding: ${theme.spacing.md};
  background: ${theme.colors.backgroundDark};
  border: 1px solid ${theme.colors.border};
  border-radius: ${theme.borderRadius.md};
  font-size: ${theme.typography.fontSize.base};
  color: ${theme.colors.textPrimary};
  font-weight: ${theme.typography.fontWeight.medium};
`;

const FieldNote = styled.div`
  font-size: ${theme.typography.fontSize.xs};
  color: ${theme.colors.textSecondary};
  margin-top: ${theme.spacing.xs};
`;

const Select = styled.select`
  padding: ${theme.spacing.md};
  border: 1px solid ${theme.colors.border};
  border-radius: ${theme.borderRadius.md};
  font-size: ${theme.typography.fontSize.base};
  transition: all ${theme.transitions.fast};
  background: ${theme.colors.white};
  cursor: pointer;

  &:focus {
    outline: none;
    border-color: ${theme.colors.primary};
    box-shadow: 0 0 0 3px rgba(55, 186, 190, 0.1);
  }

  &:disabled {
    background: ${theme.colors.backgroundDark};
    cursor: not-allowed;
  }
`;

const InfoMessage = styled.div`
  background: #e3f2fd;
  border: 1px solid #90caf9;
  border-radius: ${theme.borderRadius.md};
  padding: ${theme.spacing.md};
  color: #1976d2;
  margin-bottom: ${theme.spacing.lg};
  text-align: center;
`;

const SectionDivider = styled.div`
  height: 1px;
  background: ${theme.colors.border};
  margin: ${theme.spacing.xl} 0;
`;

const AddProductButton = styled.button`
  background: ${theme.colors.secondary};
  color: ${theme.colors.textPrimary};
  border: none;
  padding: ${theme.spacing.sm} ${theme.spacing.lg};
  border-radius: ${theme.borderRadius.md};
  font-weight: ${theme.typography.fontWeight.semibold};
  cursor: pointer;
  transition: all ${theme.transitions.normal};
  display: inline-flex;
  align-items: center;
  gap: ${theme.spacing.sm};

  &:hover {
    background: ${theme.colors.secondaryDark};
    transform: translateY(-2px);
  }
`;

const ProductsList = styled.div`
  margin-top: ${theme.spacing.lg};
`;

const ProductsHeader = styled.h4`
  color: ${theme.colors.textSecondary};
  font-size: ${theme.typography.fontSize.base};
  font-weight: ${theme.typography.fontWeight.semibold};
  margin: 0 0 ${theme.spacing.md};
`;

const ProductItem = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: ${theme.spacing.md};
  background: ${theme.colors.background};
  border-radius: ${theme.borderRadius.md};
  margin-bottom: ${theme.spacing.sm};
`;

const ProductInfo = styled.div``;

const ProductName = styled.div`
  color: ${theme.colors.textPrimary};
  font-weight: ${theme.typography.fontWeight.medium};
  margin-bottom: ${theme.spacing.xs};
`;

const ProductDetails = styled.div`
  color: ${theme.colors.textSecondary};
  font-size: ${theme.typography.fontSize.sm};
`;

const RemoveButton = styled.button`
  background: ${theme.colors.error};
  color: white;
  border: none;
  width: 32px;
  height: 32px;
  border-radius: ${theme.borderRadius.md};
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  transition: all ${theme.transitions.fast};

  &:hover {
    background: #d32f2f;
  }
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
