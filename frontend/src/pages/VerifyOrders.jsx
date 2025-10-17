// frontend/src/pages/VerifyOrders.jsx
import React, { useState, useEffect } from "react";
import styled from "styled-components";
import theme from "../styles/theme";
import { useNavigate } from "react-router-dom";
import { FaTruck, FaBoxOpen, FaCheckCircle } from "react-icons/fa";
import { assignedTruckAPI, preorderAPI } from "../services/api";
import Modal from "../Component/Modal";
import VerifyOrdersHeader from "../Component/orders/VerifyOrdersHeader";
import VerifyOrderCard from "../Component/orders/VerifyOrderCard";

const VerifyOrders = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [preorders, setPreorders] = useState([]);
  const [verifiedOrders, setVerifiedOrders] = useState([]);
  const [todayAssignment, setTodayAssignment] = useState(null);
  const [submitting, setSubmitting] = useState(false);
  const [isVerificationCompleted, setIsVerificationCompleted] = useState(false);

  const [modal, setModal] = useState({
    isOpen: false,
    type: "success",
    title: "",
    message: "",
  });

  // Remove body padding from NavBar
  useEffect(() => {
    document.body.style.paddingTop = "0";
    return () => {
      document.body.style.paddingTop = "80px";
    };
  }, []);

  useEffect(() => {
    fetchTodayAssignment();
  }, []);

  const fetchTodayAssignment = async () => {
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
          await fetchPreorders(myAssignment.truckID._id, today);
        } else {
          setModal({
            isOpen: true,
            type: "error",
            title: "No Assignment",
            message: "No truck has been assigned to you for today",
          });
          setLoading(false);
        }
      } else {
        setModal({
          isOpen: true,
          type: "error",
          title: "No Assignments",
          message: "No truck assignments found for today",
        });
        setLoading(false);
      }
    } catch (err) {
      console.error("Error fetching assignment:", err);
      setModal({
        isOpen: true,
        type: "error",
        title: "Error",
        message: err.response?.data?.message || "Failed to load assignment",
      });
      setLoading(false);
    }
  };

  const fetchPreorders = async (truckId, date) => {
    try {
      setLoading(true);
      const response = await preorderAPI.getPreordersByTruck(truckId, date);

      if (response.data) {
        // Map preorderProducts to products to match component expectations
        const normalizedPreorders = (response.data.preorders || []).map(
          (preorder) => ({
            ...preorder,
            products: (
              preorder.preorderProducts ||
              preorder.products ||
              []
            ).map((product) => ({
              ...product,
              // Ensure productID object structure for compatibility
              productID: {
                _id: product.productID,
                productName: product.productName,
                unit: product.unit,
              },
              quantity: product.quantity,
              unit: product.unit,
            })),
          })
        );
        setPreorders(normalizedPreorders);
      } else {
        setModal({
          isOpen: true,
          type: "error",
          title: "Error Loading Orders",
          message: "Failed to load preorders",
        });
      }
    } catch (err) {
      console.error("Error fetching preorders:", err);
      setModal({
        isOpen: true,
        type: "error",
        title: "Error",
        message:
          err.response?.data?.message ||
          "Failed to load preorders for this truck",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleToggleVerify = (orderId, orderStatus) => {
    // Don't allow toggling if already verified
    if (orderStatus === "verified") {
      return;
    }

    setVerifiedOrders((prev) =>
      prev.includes(orderId)
        ? prev.filter((id) => id !== orderId)
        : [...prev, orderId]
    );
  };

  const handleSelectAll = () => {
    // Only include orders that are not yet verified
    const unverifiedOrderIds = preorders
      .filter((p) => p.orderStatus !== "verified")
      .map((p) => p._id);

    if (verifiedOrders.length === unverifiedOrderIds.length) {
      setVerifiedOrders([]);
    } else {
      setVerifiedOrders(unverifiedOrderIds);
    }
  };

  const handleCompleteVerification = async () => {
    try {
      setSubmitting(true);
      const userStr = localStorage.getItem("user");
      const user = JSON.parse(userStr);

      for (const orderId of verifiedOrders) {
        await preorderAPI.verifyPreorder(orderId, {
          verificationStatus: "verified",
          verifiedBy: user.id,
        });
      }

      setPreorders((prev) =>
        prev.map((p) =>
          verifiedOrders.includes(p._id) ? { ...p, orderStatus: "verified" } : p
        )
      );

      setVerifiedOrders([]);
      setIsVerificationCompleted(true);

      setModal({
        isOpen: true,
        type: "success",
        title: "Success!",
        message: "All pre-orders have been verified successfully!",
      });

      setTimeout(() => {
        navigate("/coordinator-dashboard");
      }, 1500);
    } catch (err) {
      console.error("Error verifying orders:", err);
      setModal({
        isOpen: true,
        type: "error",
        title: "Verification Failed",
        message: err.response?.data?.message || "Failed to verify orders",
      });
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <PageContainer>
        <LoadingContainer>
          <LoadingSpinner />
          <LoadingText>Loading orders...</LoadingText>
        </LoadingContainer>
      </PageContainer>
    );
  }

  const username = JSON.parse(localStorage.getItem("user") || "{}").username;

  // Count unverified orders
  const unverifiedCount = preorders.filter(
    (p) => p.orderStatus !== "verified"
  ).length;

  // Check if all unverified orders are selected
  const allUnverifiedSelected =
    unverifiedCount > 0 && verifiedOrders.length === unverifiedCount;

  return (
    <PageContainer>
      <Modal
        isOpen={modal.isOpen}
        onClose={() => setModal({ ...modal, isOpen: false })}
        type={modal.type}
        title={modal.title}
        message={modal.message}
      />

      <VerifyOrdersHeader username={username} />

      <MainContent>
        <PageHeader>
          <div>
            <PageTitle>Verify Orders</PageTitle>
            <PageSubtitle>
              Verify and confirm pre-orders for loading
            </PageSubtitle>
          </div>
          <HeaderRight>
            {todayAssignment && (
              <TruckInfo>
                <FaTruck />
                <span>Truck: {todayAssignment.truckID.plateNo}</span>
              </TruckInfo>
            )}
          </HeaderRight>
        </PageHeader>

        {preorders.length === 0 ? (
          <EmptyState>
            <EmptyIcon>
              <FaBoxOpen />
            </EmptyIcon>
            <EmptyTitle>No Pre-orders Found</EmptyTitle>
            <EmptyText>
              There are no pre-orders assigned to this truck for today.
            </EmptyText>
          </EmptyState>
        ) : (
          <>
            <SelectAllSection>
              {unverifiedCount > 0 && (
                <SelectAllText onClick={handleSelectAll}>
                  Select All ({verifiedOrders.length}/{unverifiedCount})
                </SelectAllText>
              )}
            </SelectAllSection>

            <OrdersGrid>
              {preorders.map((preorder) => (
                <VerifyOrderCardWrapper key={preorder._id}>
                  <VerifyOrderCard
                    preorder={preorder}
                    isVerified={verifiedOrders.includes(preorder._id)}
                    onToggleVerify={() =>
                      handleToggleVerify(preorder._id, preorder.orderStatus)
                    }
                    isDisabled={preorder.orderStatus === "verified"}
                    hideCheckbox={
                      isVerificationCompleted ||
                      preorder.orderStatus === "verified"
                    }
                  />
                </VerifyOrderCardWrapper>
              ))}
            </OrdersGrid>

            <VerificationFooter>
              <CompleteVerificationButton
                onClick={handleCompleteVerification}
                disabled={!allUnverifiedSelected || submitting}
                $allVerified={allUnverifiedSelected && !submitting}
              >
                {submitting
                  ? "Verifying..."
                  : allUnverifiedSelected
                  ? "Complete Verification"
                  : "All pre-orders verified for today"}
              </CompleteVerificationButton>
            </VerificationFooter>
          </>
        )}
      </MainContent>
    </PageContainer>
  );
};

export default VerifyOrders;

// Styled Components
const PageContainer = styled.div`
  min-height: 100vh;
  background: ${theme.colors.background};
  font-family: ${theme.typography.fontFamily};
`;

const LoadingContainer = styled.div`
  display: flex;
  flex-direction: column;
  align-items: center;
  justify-content: center;
  min-height: 100vh;
  gap: ${theme.spacing.lg};
`;

const LoadingSpinner = styled.div`
  width: 50px;
  height: 50px;
  border: 4px solid ${theme.colors.border};
  border-top: 4px solid ${theme.colors.primary};
  border-radius: 50%;
  animation: spin 1s linear infinite;

  @keyframes spin {
    0% {
      transform: rotate(0deg);
    }
    100% {
      transform: rotate(360deg);
    }
  }
`;

const LoadingText = styled.p`
  color: ${theme.colors.textSecondary};
  font-size: ${theme.typography.fontSize.lg};
`;

const MainContent = styled.main`
  max-width: 1400px;
  margin: 0 auto;
  padding: ${theme.spacing.xl};
`;

const PageHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  margin-bottom: ${theme.spacing.xl};

  @media (max-width: 768px) {
    flex-direction: column;
    gap: ${theme.spacing.md};
  }
`;

const HeaderRight = styled.div`
  display: flex;
  align-items: center;
  gap: ${theme.spacing.md};

  @media (max-width: 768px) {
    flex-direction: column;
    width: 100%;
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

const TruckInfo = styled.div`
  display: flex;
  align-items: center;
  gap: ${theme.spacing.sm};
  padding: ${theme.spacing.md} ${theme.spacing.lg};
  background: ${theme.colors.white};
  border-radius: ${theme.borderRadius.lg};
  color: ${theme.colors.primary};
  font-weight: ${theme.typography.fontWeight.semibold};
  box-shadow: 0 2px 8px ${theme.colors.shadow};
`;

const SelectAllSection = styled.div`
  display: flex;
  justify-content: flex-end;
  margin-bottom: ${theme.spacing.lg};
`;

const SelectAllText = styled.span`
  color: ${theme.colors.primary};
  font-weight: ${theme.typography.fontWeight.semibold};
  cursor: pointer;
  text-decoration: underline;
  font-size: ${theme.typography.fontSize.base};

  &:hover {
    color: ${theme.colors.primaryDark};
  }
`;

const EmptyState = styled.div`
  text-align: center;
  padding: ${theme.spacing.xxl} ${theme.spacing.xl};
  background: ${theme.colors.white};
  border-radius: ${theme.borderRadius.xl};
  box-shadow: 0 2px 8px ${theme.colors.shadow};
`;

const EmptyIcon = styled.div`
  font-size: 64px;
  color: ${theme.colors.textLight};
  margin-bottom: ${theme.spacing.lg};
`;

const EmptyTitle = styled.h3`
  color: ${theme.colors.textPrimary};
  font-size: ${theme.typography.fontSize.xl};
  font-weight: ${theme.typography.fontWeight.semibold};
  margin: 0 0 ${theme.spacing.sm};
`;

const EmptyText = styled.p`
  color: ${theme.colors.textSecondary};
  font-size: ${theme.typography.fontSize.base};
  margin: 0;
`;

const OrdersGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: ${theme.spacing.lg};
`;

const VerifyOrderCardWrapper = styled.div`
  position: relative;
`;

const VerifiedBadge = styled.div`
  position: absolute;
  top: -12px;
  right: -12px;
  background: ${theme.colors.success};
  color: white;
  padding: ${theme.spacing.sm} ${theme.spacing.md};
  border-radius: ${theme.borderRadius.lg};
  font-weight: ${theme.typography.fontWeight.semibold};
  font-size: ${theme.typography.fontSize.sm};
  display: flex;
  align-items: center;
  gap: ${theme.spacing.xs};
  box-shadow: 0 2px 8px ${theme.colors.shadowMedium};
`;

const VerificationFooter = styled.div`
  margin-top: ${theme.spacing.xl};
  padding-top: ${theme.spacing.lg};
  border-top: 1px solid ${theme.colors.border};
  display: flex;
  justify-content: center;
  width: 100%;
`;

const CompleteVerificationButton = styled.button`
  width: 100%;
  max-width: 400px;
  font-size: ${theme.typography.fontSize.lg};
  padding: ${theme.spacing.md} ${theme.spacing.xl};
  background: ${(props) =>
    props.$allVerified
      ? `linear-gradient(135deg, ${theme.colors.success} 0%, #388E3C 100%)`
      : theme.colors.textLight};
  color: white;
  border: none;
  border-radius: ${theme.borderRadius.md};
  font-weight: ${theme.typography.fontWeight.semibold};
  cursor: ${(props) => (props.disabled ? "not-allowed" : "pointer")};
  transition: all ${theme.transitions.normal};
  opacity: ${(props) => (props.disabled ? 0.6 : 1)};

  &:hover {
    transform: ${(props) => (props.disabled ? "none" : "translateY(-2px)")};
    box-shadow: ${(props) =>
      props.disabled ? "none" : `0 4px 12px ${theme.colors.shadowMedium}}`};
  }
`;
