// src/pages/UpdatePayments.jsx
import React, { useState, useEffect } from "react";
import styled from "styled-components";
import theme from "../styles/theme";
import { useNavigate } from "react-router-dom";
import { FaTruck, FaArrowLeft, FaCheck, FaDollarSign } from "react-icons/fa";
import { preorderAPI, enrouteOrderAPI, paymentAPI } from "../services/api";
import Modal from "../Component/Modal";

const UpdatePayments = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [orders, setOrders] = useState([]);
  const [modal, setModal] = useState({
    isOpen: false,
    type: "success",
    title: "",
    message: "",
  });

  useEffect(() => {
    document.body.style.paddingTop = "0";
    return () => {
      document.body.style.paddingTop = "80px";
    };
  }, []);

  useEffect(() => {
    fetchOrders();
  }, []);

  const fetchOrders = async () => {
    try {
      setLoading(true);
      const userStr = localStorage.getItem("user");
      const user = JSON.parse(userStr);
      const today = new Date().toISOString().split("T")[0];

      // Fetch both preorders and enroute orders
      const [preordersRes, enrouteRes] = await Promise.all([
        preorderAPI
          .getAllPreorders({ date: today, status: "pending" })
          .catch(() => ({ data: { preorders: [] } })),
        enrouteOrderAPI
          .getOrdersByCoordinator(user.id, { date: today })
          .catch(() => ({ data: { orders: [] } })),
      ]);

      const allOrders = [
        ...(preordersRes.data.preorders || []).map((o) => ({
          ...o,
          type: "preorder",
        })),
        ...(enrouteRes.data.orders || []).map((o) => ({
          ...o,
          type: "enroute",
        })),
      ];

      setOrders(allOrders);
    } catch (err) {
      console.error("Error fetching orders:", err);
    } finally {
      setLoading(false);
    }
  };

  const handleUpdatePayment = async (orderId, status) => {
    try {
      const userStr = localStorage.getItem("user");
      const user = JSON.parse(userStr);

      await paymentAPI.updatePayment(orderId, {
        paymentStatus: status,
        coordinatorID: user.id,
      });

      setModal({
        isOpen: true,
        type: "success",
        title: "Payment Updated",
        message: `Payment status updated to ${status}`,
      });

      fetchOrders();
    } catch (err) {
      setModal({
        isOpen: true,
        type: "error",
        title: "Error",
        message: err.response?.data?.message || "Failed to update payment",
      });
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
          <BackButton onClick={() => navigate("/coordinator-dashboard")}>
            <FaArrowLeft /> Back
          </BackButton>
        </UserSection>
      </Header>

      <MainContent>
        <PageTitle>Update Payments</PageTitle>
        <PageSubtitle>Update payment status for orders</PageSubtitle>

        {loading ? (
          <LoadingText>Loading orders...</LoadingText>
        ) : orders.length === 0 ? (
          <EmptyState>
            <EmptyText>No pending orders found</EmptyText>
          </EmptyState>
        ) : (
          <OrdersGrid>
            {orders.map((order) => (
              <OrderCard key={order._id}>
                <OrderHeader>
                  <OrderId>#{order._id.slice(-6).toUpperCase()}</OrderId>
                  <TypeBadge type={order.type}>{order.type}</TypeBadge>
                </OrderHeader>
                <OrderAmount>
                  <FaDollarSign /> LKR {order.totalAmount?.toFixed(2)}
                </OrderAmount>
                <PaymentMethod>Payment: {order.paymentMethod}</PaymentMethod>
                <ButtonGroup>
                  <DeliveredButton
                    disabled={order.paymentStatus === "delivered"}
                    $delivered={order.paymentStatus === "delivered"}
                    onClick={() =>
                      order.paymentStatus !== "delivered" &&
                      handleUpdatePayment(order._id, "delivered")
                    }
                  >
                    <FaCheck />
                    {order.paymentStatus === "delivered"
                      ? "Delivered"
                      : "Mark Delivered"}
                  </DeliveredButton>
                </ButtonGroup>
              </OrderCard>
            ))}
          </OrdersGrid>
        )}
      </MainContent>
    </PageContainer>
  );
};

// Styled Components (simplified)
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
  display: flex;
  align-items: center;
  gap: ${theme.spacing.sm};
  transition: all ${theme.transitions.normal};
  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px ${theme.colors.shadowMedium};
  }
`;
const MainContent = styled.main`
  max-width: 1400px;
  margin: 0 auto;
  padding: ${theme.spacing.xl};
`;
const PageTitle = styled.h2`
  color: ${theme.colors.textPrimary};
  font-size: ${theme.typography.fontSize["3xl"]};
  font-weight: ${theme.typography.fontWeight.bold};
  margin: 0 0 ${theme.spacing.xs};
`;
const PageSubtitle = styled.p`
  color: ${theme.colors.textSecondary};
  margin: 0 0 ${theme.spacing.xl};
`;
const LoadingText = styled.p`
  color: ${theme.colors.textSecondary};
  text-align: center;
  padding: ${theme.spacing.xl};
`;
const EmptyState = styled.div`
  text-align: center;
  padding: ${theme.spacing.xxl};
  background: ${theme.colors.white};
  border-radius: ${theme.borderRadius.xl};
`;
const EmptyText = styled.p`
  color: ${theme.colors.textSecondary};
`;
const OrdersGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(300px, 1fr));
  gap: ${theme.spacing.lg};
`;
const OrderCard = styled.div`
  background: ${theme.colors.white};
  border-radius: ${theme.borderRadius.xl};
  padding: ${theme.spacing.lg};
  box-shadow: 0 2px 8px ${theme.colors.shadow};
`;
const OrderHeader = styled.div`
  display: flex;
  justify-content: space-between;
  margin-bottom: ${theme.spacing.md};
  padding-bottom: ${theme.spacing.md};
  border-bottom: 1px solid ${theme.colors.border};
`;
const OrderId = styled.h4`
  color: ${theme.colors.textPrimary};
  margin: 0;
`;
const TypeBadge = styled.span`
  padding: ${theme.spacing.xs} ${theme.spacing.sm};
  background: ${(props) => (props.type === "preorder" ? "#E3F2FD" : "#FFF3E0")};
  color: ${(props) => (props.type === "preorder" ? "#1976D2" : "#F57C00")};
  border-radius: ${theme.borderRadius.md};
  font-size: ${theme.typography.fontSize.xs};
  font-weight: ${theme.typography.fontWeight.semibold};
`;
const OrderAmount = styled.div`
  color: ${theme.colors.primary};
  font-size: ${theme.typography.fontSize.xl};
  font-weight: ${theme.typography.fontWeight.bold};
  margin-bottom: ${theme.spacing.sm};
  display: flex;
  align-items: center;
  gap: ${theme.spacing.xs};
`;
const PaymentMethod = styled.div`
  color: ${theme.colors.textSecondary};
  font-size: ${theme.typography.fontSize.sm};
  margin-bottom: ${theme.spacing.md};
`;
const ButtonGroup = styled.div`
  display: flex;
  gap: ${theme.spacing.sm};
`;
const DeliveredButton = styled.button`
  flex: 1;
  background: ${(props) => (props.$delivered ? "#ccc" : theme.colors.success)};
  color: ${(props) => (props.$delivered ? "#555" : "white")};
  border: none;
  padding: ${theme.spacing.sm};
  border-radius: ${theme.borderRadius.md};
  font-weight: ${theme.typography.fontWeight.semibold};
  cursor: ${(props) => (props.$delivered ? "not-allowed" : "pointer")};
  display: flex;
  align-items: center;
  justify-content: center;
  gap: ${theme.spacing.sm};
  transition: all ${theme.transitions.normal};

  &:hover {
    background: ${(props) => (props.$delivered ? "#ccc" : "#45a049")};
    transform: ${(props) => (props.$delivered ? "none" : "translateY(-2px)")};
  }
`;

export default UpdatePayments;
