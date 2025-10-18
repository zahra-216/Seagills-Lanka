import React, { useState, useEffect } from "react";
import styled from "styled-components";
import {
  FaChevronDown,
  FaChevronUp,
  FaCalendarAlt,
  FaFilter,
  FaTruck,
} from "react-icons/fa";
import { useNavigate } from "react-router-dom";
import theme from "../styles/theme";
import { preorderAPI } from "../services/api";
import Header from "../Component/Layout/Header";

const AdminPreordersView = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(false);
  const [preorders, setPreorders] = useState([]);
  const [expandedOrderId, setExpandedOrderId] = useState(null);
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [selectedStatus, setSelectedStatus] = useState("all");
  const [error, setError] = useState(null);

  useEffect(() => {
    document.body.style.paddingTop = "0";
    return () => {
      document.body.style.paddingTop = "80px";
    };
  }, []);

  useEffect(() => {
    fetchPreorders();
  }, [selectedDate, selectedStatus]);

  const fetchPreorders = async () => {
    setLoading(true);
    setError(null);
    try {
      const params = { date: selectedDate };
      if (selectedStatus !== "all") {
        params.status = selectedStatus;
      }

      const response = await preorderAPI.getAllPreorders(params);

      // Filter out pending orders
      const filtered = (response.data.preorders || []).filter(
        (order) => order.orderStatus !== "pending"
      );

      setPreorders(filtered);
    } catch (err) {
      console.error("Error fetching preorders:", err);
      setError("Failed to load preorders. Please try again.");
      setPreorders([]);
    } finally {
      setLoading(false);
    }
  };

  const getMaxDate = () => {
    return new Date().toISOString().split("T")[0];
  };

  const getStatusColor = (status) => {
    const statusMap = {
      verified: theme.colors.success,
      assigned: theme.colors.info,
      delivered: theme.colors.primaryLight,
      completed: theme.colors.success,
      out_for_delivery: theme.colors.warning,
    };
    return statusMap[status] || theme.colors.textSecondary;
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const toggleProductsExpand = (orderId) => {
    setExpandedOrderId(expandedOrderId === orderId ? null : orderId);
  };

  const filteredPreorders = preorders.filter((order) => {
    if (selectedStatus === "all") return true;
    return order.orderStatus === selectedStatus;
  });

  return (
    <PageContainer>
      <Header>
        <LogoSection onClick={() => navigate("/admin-dashboard")}>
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
            <UserRole>Admin</UserRole>
          </UserInfo>
          <BackButton onClick={() => navigate("/admin-dashboard")}>
            Back
          </BackButton>
        </UserSection>
      </Header>

      <MainContent>
        <PageHeader>
          <div>
            <PageTitle>Preorder Management</PageTitle>
            <PageSubtitle>View and manage all preorders</PageSubtitle>
          </div>
        </PageHeader>

        <FiltersSection>
          <FilterGroup>
            <FilterLabel>
              <FaCalendarAlt /> Delivery Date
            </FilterLabel>
            <DateInput
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              max={getMaxDate()}
            />
          </FilterGroup>

          <FilterGroup>
            <FilterLabel>
              <FaFilter /> Order Status
            </FilterLabel>
            <StatusSelect
              value={selectedStatus}
              onChange={(e) => setSelectedStatus(e.target.value)}
            >
              <option value="all">All Status (except Pending)</option>
              <option value="verified">Verified</option>
              <option value="assigned">Assigned</option>
              <option value="delivered">Delivered</option>
              <option value="completed">Completed</option>
            </StatusSelect>
          </FilterGroup>

          <ResultsCount>
            {filteredPreorders.length} preorder(s) found
          </ResultsCount>
        </FiltersSection>

        {error && <ErrorMessage>{error}</ErrorMessage>}

        {loading ? (
          <LoadingText>Loading preorders...</LoadingText>
        ) : filteredPreorders.length === 0 ? (
          <EmptyState>
            <EmptyText>No preorders found for the selected filters</EmptyText>
          </EmptyState>
        ) : (
          <PreordersContainer>
            {filteredPreorders.map((order) => (
              <PreorderCard key={order._id}>
                <CardHeader>
                  <OrderInfo>
                    <OrderId>#{order._id.slice(-6).toUpperCase()}</OrderId>
                    <CustomerName>
                      {order.registeredCustomerID?.firstName}{" "}
                      {order.registeredCustomerID?.lastName}
                    </CustomerName>
                  </OrderInfo>
                  <StatusBadge status={order.orderStatus}>
                    {order.orderStatus.replace(/_/g, " ").toUpperCase()}
                  </StatusBadge>
                </CardHeader>

                <CardContent>
                  <InfoRow>
                    <InfoLabel>Location:</InfoLabel>
                    <InfoValue>{order.address}</InfoValue>
                  </InfoRow>

                  <InfoRow>
                    <InfoLabel>Branch:</InfoLabel>
                    <InfoValue>{order.branchID?.branchName}</InfoValue>
                  </InfoRow>

                  <InfoRow>
                    <InfoLabel>Delivery Date:</InfoLabel>
                    <InfoValue>{formatDate(order.deliveryDate)}</InfoValue>
                  </InfoRow>

                  <AmountRow>
                    <InfoLabel>Total Amount:</InfoLabel>
                    <AmountValue>
                      LKR {order.totalAmount?.toFixed(2)}
                    </AmountValue>
                  </AmountRow>
                </CardContent>

                <ProductsToggle onClick={() => toggleProductsExpand(order._id)}>
                  {expandedOrderId === order._id ? (
                    <>
                      <FaChevronUp /> Hide Products (
                      {(order.products || order.preorderProducts || []).length})
                    </>
                  ) : (
                    <>
                      <FaChevronDown /> Show Products (
                      {(order.products || order.preorderProducts || []).length})
                    </>
                  )}
                </ProductsToggle>

                {expandedOrderId === order._id && (
                  <ProductsList>
                    {(order.products || order.preorderProducts || []).map(
                      (product, idx) => (
                        <ProductItem key={idx}>
                          <ProductName>
                            {product.productName ||
                              product.productID?.productName}
                          </ProductName>
                          <ProductQty>
                            {product.quantity} {product.unit}
                          </ProductQty>
                        </ProductItem>
                      )
                    )}
                  </ProductsList>
                )}
              </PreorderCard>
            ))}
          </PreordersContainer>
        )}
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

const MainContent = styled.main`
  max-width: 1400px;
  margin: 0 auto;
  padding: ${theme.spacing.xl};
`;

const PageHeader = styled.div`
  margin-bottom: ${theme.spacing.xl};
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

const BackButton = styled.button`
  background: ${theme.colors.white};
  color: ${theme.colors.primary};
  border: none;
  padding: ${theme.spacing.sm} ${theme.spacing.lg};
  border-radius: ${theme.borderRadius.md};
  font-weight: ${theme.typography.fontWeight.semibold};
  cursor: pointer;
  transition: all ${theme.transitions.normal};

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px ${theme.colors.shadowMedium};
  }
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

const FiltersSection = styled.div`
  background: ${theme.colors.white};
  border-radius: ${theme.borderRadius.xl};
  padding: ${theme.spacing.lg};
  margin-bottom: ${theme.spacing.xl};
  box-shadow: 0 2px 8px ${theme.colors.shadow};
  display: flex;
  gap: ${theme.spacing.lg};
  flex-wrap: wrap;
  align-items: flex-end;

  @media (max-width: 768px) {
    flex-direction: column;
    align-items: stretch;
  }
`;

const FilterGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${theme.spacing.sm};
`;

const FilterLabel = styled.label`
  color: ${theme.colors.textPrimary};
  font-weight: ${theme.typography.fontWeight.semibold};
  font-size: ${theme.typography.fontSize.sm};
  display: flex;
  align-items: center;
  gap: ${theme.spacing.sm};
`;

const DateInput = styled.input`
  padding: ${theme.spacing.sm} ${theme.spacing.md};
  border: 1px solid ${theme.colors.border};
  border-radius: ${theme.borderRadius.md};
  font-size: ${theme.typography.fontSize.base};
  font-family: ${theme.typography.fontFamily};
  cursor: pointer;
  transition: all ${theme.transitions.normal};
  min-width: 180px;
  background: ${theme.colors.white};

  &:hover {
    border-color: ${theme.colors.primary};
  }

  &:focus {
    outline: none;
    border-color: ${theme.colors.primary};
    box-shadow: 0 0 0 3px rgba(55, 186, 190, 0.1);
  }
`;

const StatusSelect = styled.select`
  padding: ${theme.spacing.sm} ${theme.spacing.md};
  border: 1px solid ${theme.colors.border};
  border-radius: ${theme.borderRadius.md};
  font-size: ${theme.typography.fontSize.base};
  font-family: ${theme.typography.fontFamily};
  cursor: pointer;
  background: ${theme.colors.white};
  transition: all ${theme.transitions.normal};
  min-width: 200px;

  &:hover {
    border-color: ${theme.colors.primary};
  }

  &:focus {
    outline: none;
    border-color: ${theme.colors.primary};
    box-shadow: 0 0 0 3px rgba(55, 186, 190, 0.1);
  }
`;

const ResultsCount = styled.div`
  color: ${theme.colors.textSecondary};
  font-size: ${theme.typography.fontSize.sm};
  font-weight: ${theme.typography.fontWeight.medium};
  margin-left: auto;

  @media (max-width: 768px) {
    margin-left: 0;
  }
`;

const ErrorMessage = styled.div`
  background: ${theme.colors.error};
  color: ${theme.colors.white};
  padding: ${theme.spacing.lg};
  border-radius: ${theme.borderRadius.lg};
  margin-bottom: ${theme.spacing.lg};
  font-size: ${theme.typography.fontSize.base};
`;

const PreordersContainer = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: ${theme.spacing.lg};
`;

const PreorderCard = styled.div`
  background: ${theme.colors.white};
  border-radius: ${theme.borderRadius.xl};
  box-shadow: 0 2px 8px ${theme.colors.shadow};
  overflow: hidden;
  transition: all ${theme.transitions.normal};

  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 8px 24px ${theme.colors.shadowMedium};
  }
`;

const CardHeader = styled.div`
  background: linear-gradient(
    135deg,
    ${theme.colors.primary} 0%,
    ${theme.colors.primaryDark} 100%
  );
  padding: ${theme.spacing.lg};
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: ${theme.spacing.md};
`;

const OrderInfo = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${theme.spacing.xs};
`;

const OrderId = styled.div`
  color: rgba(255, 255, 255, 0.85);
  font-size: ${theme.typography.fontSize.sm};
  font-weight: ${theme.typography.fontWeight.medium};
`;

const CustomerName = styled.div`
  color: ${theme.colors.white};
  font-size: ${theme.typography.fontSize.lg};
  font-weight: ${theme.typography.fontWeight.bold};
`;

const StatusBadge = styled.div`
  background: ${theme.colors.white};
  color: ${(props) => getStatusColor(props.status)};
  padding: ${theme.spacing.xs} ${theme.spacing.md};
  border-radius: ${theme.borderRadius.md};
  font-size: ${theme.typography.fontSize.xs};
  font-weight: ${theme.typography.fontWeight.bold};
  white-space: nowrap;
`;

const CardContent = styled.div`
  padding: ${theme.spacing.lg};
  display: flex;
  flex-direction: column;
  gap: ${theme.spacing.md};
  border-bottom: 1px solid ${theme.colors.border};
`;

const InfoRow = styled.div`
  display: flex;
  justify-content: space-between;
  gap: ${theme.spacing.md};
  flex-wrap: wrap;
`;

const InfoLabel = styled.span`
  color: ${theme.colors.textSecondary};
  font-size: ${theme.typography.fontSize.sm};
  font-weight: ${theme.typography.fontWeight.medium};
`;

const InfoValue = styled.span`
  color: ${theme.colors.textPrimary};
  font-size: ${theme.typography.fontSize.sm};
  font-weight: ${theme.typography.fontWeight.semibold};
  text-align: right;
  flex: 1;
`;

const AmountRow = styled(InfoRow)`
  background: ${theme.colors.backgroundDark};
  padding: ${theme.spacing.md};
  border-radius: ${theme.borderRadius.md};
`;

const AmountValue = styled.span`
  color: ${theme.colors.primary};
  font-size: ${theme.typography.fontSize.lg};
  font-weight: ${theme.typography.fontWeight.bold};
  display: flex;
  align-items: center;
  gap: ${theme.spacing.xs};
`;

const ProductsToggle = styled.button`
  width: 100%;
  background: ${theme.colors.backgroundDark};
  color: ${theme.colors.textPrimary};
  border: none;
  padding: ${theme.spacing.md};
  font-size: ${theme.typography.fontSize.sm};
  font-weight: ${theme.typography.fontWeight.semibold};
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: ${theme.spacing.sm};
  transition: all ${theme.transitions.normal};

  &:hover {
    background: ${theme.colors.border};
  }
`;

const ProductsList = styled.div`
  padding: ${theme.spacing.lg};
  background: ${theme.colors.backgroundDark};
  display: flex;
  flex-direction: column;
  gap: ${theme.spacing.sm};
  border-left: 4px solid ${theme.colors.secondary};
`;

const ProductItem = styled.div`
  background: ${theme.colors.white};
  padding: ${theme.spacing.md};
  border-radius: ${theme.borderRadius.md};
  display: flex;
  justify-content: space-between;
  align-items: center;
  font-size: ${theme.typography.fontSize.sm};
`;

const ProductName = styled.span`
  color: ${theme.colors.textPrimary};
  font-weight: ${theme.typography.fontWeight.semibold};
`;

const ProductQty = styled.span`
  color: ${theme.colors.textSecondary};
  background: ${theme.colors.background};
  padding: ${theme.spacing.xs} ${theme.spacing.sm};
  border-radius: ${theme.borderRadius.md};
  font-weight: ${theme.typography.fontWeight.medium};
`;

const LoadingText = styled.p`
  color: ${theme.colors.textSecondary};
  text-align: center;
  padding: ${theme.spacing.xl};
  font-size: ${theme.typography.fontSize.base};
`;

const EmptyState = styled.div`
  background: ${theme.colors.white};
  border-radius: ${theme.borderRadius.xl};
  padding: ${theme.spacing.xxl};
  text-align: center;
  box-shadow: 0 2px 8px ${theme.colors.shadow};
`;

const EmptyText = styled.p`
  color: ${theme.colors.textSecondary};
  font-size: ${theme.typography.fontSize.base};
`;

const getStatusColor = (status) => {
  const statusMap = {
    verified: theme.colors.success,
    assigned: theme.colors.info,
    delivered: theme.colors.primaryLight,
    completed: theme.colors.success,
    out_for_delivery: theme.colors.warning,
  };
  return statusMap[status] || theme.colors.textSecondary;
};

export default AdminPreordersView;
