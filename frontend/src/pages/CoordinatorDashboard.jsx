// src/pages/CoordinatorDashboard.jsx
import React, { useState, useEffect } from "react";
import styled from "styled-components";
import theme from "../styles/theme";
import { useNavigate } from "react-router-dom";
import {
  FaTruck,
  FaMapMarkerAlt,
  FaUser,
  FaClock,
  FaTruckLoading,
  FaDollarSign,
  FaClipboardCheck,
} from "react-icons/fa";
import { assignedTruckAPI, dailyLoadingAPI, authAPI } from "../services/api";

const CoordinatorDashboard = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentTime, setCurrentTime] = useState(new Date());

  const [dashboardData, setDashboardData] = useState({
    user: {
      name: "",
      role: "Delivery Coordinator",
    },
    assignment: {
      truck: "Not Assigned",
      route: "Not Assigned",
      driver: "Not Assigned",
    },
    summary: {
      completed: 0,
      total: 0,
      revenue: 0,
    },
  });

  // Remove body padding from NavBar
  useEffect(() => {
    document.body.style.paddingTop = "0";
    return () => {
      document.body.style.paddingTop = "80px"; // Restore when leaving
    };
  }, []);

  // Update time every second
  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  useEffect(() => {
    fetchDashboardData();
  }, []);

  const fetchDashboardData = async () => {
    try {
      setLoading(true);
      setError(null);

      // Get user info from localStorage
      const userStr = localStorage.getItem("user");
      if (!userStr) {
        navigate("/login");
        return;
      }

      const user = JSON.parse(userStr);
      const coordinatorId = user.id;

      // Update user info
      setDashboardData((prev) => ({
        ...prev,
        user: {
          name:
            `${user.firstName || ""} ${user.lastName || ""}`.trim() ||
            user.username,
          role: "Delivery Coordinator",
        },
      }));

      // Get today's date in YYYY-MM-DD format
      const today = new Date().toISOString().split("T")[0];

      // Fetch today's assignment
      const assignmentResponse = await assignedTruckAPI.getAssignmentsByDate(
        today
      );

      if (
        assignmentResponse.data.success &&
        assignmentResponse.data.assignments.length > 0
      ) {
        // Find assignment for this coordinator
        const myAssignment = assignmentResponse.data.assignments.find(
          (a) => a.deliveryCoordinatorID._id === coordinatorId
        );

        if (myAssignment) {
          setDashboardData((prev) => ({
            ...prev,
            assignment: {
              truck: myAssignment.truckID?.plateNo || "Not Assigned",
              route: "Colombo Central", // You might want to add route to your backend
              driver: myAssignment.driverID?.driverName || "Not Assigned",
            },
          }));

          // Fetch loading data for summary
          try {
            const loadingResponse = await dailyLoadingAPI.getTodayLoadings();
            if (
              loadingResponse.data.success &&
              loadingResponse.data.loadings.length > 0
            ) {
              const myLoading = loadingResponse.data.loadings.find(
                (l) => l.coordinatorID._id === coordinatorId
              );

              if (myLoading) {
                // Calculate completed orders (this is an example, adjust based on your data structure)
                const totalPreorders =
                  myLoading.loadedPreorderProducts?.length || 0;
                const completedOrders =
                  myLoading.status === "completed" ? totalPreorders : 0;

                setDashboardData((prev) => ({
                  ...prev,
                  summary: {
                    completed: completedOrders,
                    total: totalPreorders,
                    revenue: 125000.0, // You'll need to calculate this from your orders
                  },
                }));
              }
            }
          } catch (loadingError) {
            console.log("No loading data yet:", loadingError.message);
          }
        }
      }
    } catch (err) {
      console.error("Error fetching dashboard data:", err);
      setError(err.response?.data?.message || "Failed to load dashboard data");
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = () => {
    authAPI.logout();
    navigate("/login");
  };

  const actionCards = [
    {
      icon: <FaTruckLoading />,
      title: "Daily Loading",
      description: "Record products loaded for delivery",
      path: "/daily-loading",
    },
    {
      icon: <FaClipboardCheck />,
      title: "Verify Orders",
      description: "Verify and confirm orders",
      path: "/verify-orders",
    },
    {
      icon: <FaTruck />,
      title: "En Route Orders",
      description: "Track orders in transit",
      path: "/en-route-orders",
    },
    {
      icon: <FaDollarSign />,
      title: "Update Payments",
      description: "Record payment information",
      path: "/update-payments",
    },
  ];

  const formattedTime = currentTime.toLocaleString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });

  if (loading) {
    return (
      <DashboardContainer>
        <LoadingContainer>
          <LoadingSpinner />
          <LoadingText>Loading dashboard...</LoadingText>
        </LoadingContainer>
      </DashboardContainer>
    );
  }

  return (
    <DashboardContainer>
      <Header>
        <LogoSection>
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
            <UserName>{dashboardData.user.name}</UserName>
            <UserRole>{dashboardData.user.role}</UserRole>
          </UserInfo>
          <SignOutButton onClick={handleSignOut}>Sign Out</SignOutButton>
        </UserSection>
      </Header>

      <MainContent>
        {error && (
          <ErrorBanner>
            <ErrorText>{error}</ErrorText>
            <RetryButton onClick={fetchDashboardData}>Retry</RetryButton>
          </ErrorBanner>
        )}

        <WelcomeSection>
          <WelcomeText>
            <WelcomeTitle>Welcome, {dashboardData.user.name}</WelcomeTitle>
            <WelcomeSubtitle>{dashboardData.user.role}</WelcomeSubtitle>
          </WelcomeText>
          <TimeDisplay>
            <FaClock />
            <TimeText>{formattedTime}</TimeText>
          </TimeDisplay>
        </WelcomeSection>

        <AssignmentCard>
          <CardTitle>
            <FaTruck /> Today's Assignment
          </CardTitle>
          <AssignmentDetails>
            <AssignmentItem>
              <ItemIcon $primary>
                <FaTruck />
              </ItemIcon>
              <ItemInfo>
                <ItemLabel>Truck</ItemLabel>
                <ItemValue>{dashboardData.assignment.truck}</ItemValue>
              </ItemInfo>
            </AssignmentItem>
            <AssignmentItem>
              <ItemIcon>
                <FaMapMarkerAlt />
              </ItemIcon>
              <ItemInfo>
                <ItemLabel>Route</ItemLabel>
                <ItemValue>{dashboardData.assignment.route}</ItemValue>
              </ItemInfo>
            </AssignmentItem>
            <AssignmentItem>
              <ItemIcon $secondary>
                <FaUser />
              </ItemIcon>
              <ItemInfo>
                <ItemLabel>Driver</ItemLabel>
                <ItemValue>{dashboardData.assignment.driver}</ItemValue>
              </ItemInfo>
            </AssignmentItem>
          </AssignmentDetails>
        </AssignmentCard>

        <ActionsSection>
          <SectionTitle>Actions</SectionTitle>
          <ActionsGrid>
            {actionCards.map((action, index) => (
              <ActionCard key={index} onClick={() => navigate(action.path)}>
                <ActionIcon>{action.icon}</ActionIcon>
                <ActionTitle>{action.title}</ActionTitle>
              </ActionCard>
            ))}
          </ActionsGrid>
        </ActionsSection>

        <SummaryCard>
          <SectionTitle>Today's Summary</SectionTitle>
          <SummaryGrid>
            <SummaryItem>
              <SummaryValue>
                {dashboardData.summary.completed}/{dashboardData.summary.total}
              </SummaryValue>
              <SummaryLabel>Orders Completed</SummaryLabel>
            </SummaryItem>
            <SummaryDivider />
            <SummaryItem>
              <SummaryValue>
                LKR{" "}
                {dashboardData.summary.revenue.toLocaleString("en-US", {
                  minimumFractionDigits: 2,
                })}
              </SummaryValue>
              <SummaryLabel>Total Revenue</SummaryLabel>
            </SummaryItem>
          </SummaryGrid>
        </SummaryCard>
      </MainContent>
    </DashboardContainer>
  );
};

// Styled Components
const DashboardContainer = styled.div`
  min-height: 100vh;
  background: ${theme.colors.background};
  font-family: ${theme.typography.fontFamily};
  padding-top: 0 !important;
  margin-top: 0 !important;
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

const RetryButton = styled.button`
  background: ${theme.colors.primary};
  color: white;
  border: none;
  padding: ${theme.spacing.sm} ${theme.spacing.md};
  border-radius: ${theme.borderRadius.md};
  cursor: pointer;
  font-weight: ${theme.typography.fontWeight.semibold};
  transition: all ${theme.transitions.normal};

  &:hover {
    background: ${theme.colors.primaryDark};
  }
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

const WelcomeSection = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: ${theme.spacing.xl};

  @media (max-width: 768px) {
    flex-direction: column;
    align-items: flex-start;
    gap: ${theme.spacing.md};
  }
`;

const WelcomeText = styled.div``;

const WelcomeTitle = styled.h2`
  color: ${theme.colors.textPrimary};
  font-size: ${theme.typography.fontSize["3xl"]};
  font-weight: ${theme.typography.fontWeight.bold};
  margin: 0 0 ${theme.spacing.xs};
`;

const WelcomeSubtitle = styled.p`
  color: ${theme.colors.textSecondary};
  font-size: ${theme.typography.fontSize.lg};
  margin: 0;
`;

const TimeDisplay = styled.div`
  display: flex;
  align-items: center;
  gap: ${theme.spacing.sm};
  color: ${theme.colors.textSecondary};
  font-size: ${theme.typography.fontSize.base};

  svg {
    color: ${theme.colors.primary};
  }
`;

const TimeText = styled.span`
  font-weight: ${theme.typography.fontWeight.medium};
`;

const AssignmentCard = styled.div`
  background: linear-gradient(
    135deg,
    ${theme.colors.primary} 0%,
    ${theme.colors.primaryDark} 100%
  );
  border-radius: ${theme.borderRadius.xl};
  padding: ${theme.spacing.xl};
  margin-bottom: ${theme.spacing.xl};
  box-shadow: 0 4px 16px ${theme.colors.shadow};
`;

const CardTitle = styled.h3`
  color: ${theme.colors.white};
  font-size: ${theme.typography.fontSize.xl};
  font-weight: ${theme.typography.fontWeight.semibold};
  margin: 0 0 ${theme.spacing.lg};
  display: flex;
  align-items: center;
  gap: ${theme.spacing.sm};
`;

const AssignmentDetails = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: ${theme.spacing.lg};
`;

const AssignmentItem = styled.div`
  display: flex;
  align-items: center;
  gap: ${theme.spacing.md};
`;

const ItemIcon = styled.div`
  width: 48px;
  height: 48px;
  background: ${(props) =>
    props.$primary
      ? theme.colors.white
      : props.$secondary
      ? theme.colors.secondary
      : "rgba(255, 255, 255, 0.2)"};
  color: ${(props) =>
    props.$primary
      ? theme.colors.primary
      : props.$secondary
      ? theme.colors.primary
      : theme.colors.white};
  border-radius: ${theme.borderRadius.lg};
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 20px;
  flex-shrink: 0;
`;

const ItemInfo = styled.div``;

const ItemLabel = styled.div`
  color: rgba(255, 255, 255, 0.85);
  font-size: ${theme.typography.fontSize.sm};
  margin-bottom: ${theme.spacing.xs};
`;

const ItemValue = styled.div`
  color: ${theme.colors.white};
  font-size: ${theme.typography.fontSize.lg};
  font-weight: ${theme.typography.fontWeight.semibold};
`;

const ActionsSection = styled.div`
  margin-bottom: ${theme.spacing.xl};
`;

const SectionTitle = styled.h3`
  color: ${theme.colors.textPrimary};
  font-size: ${theme.typography.fontSize["2xl"]};
  font-weight: ${theme.typography.fontWeight.semibold};
  margin: 0 0 ${theme.spacing.lg};
`;

const ActionsGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(220px, 1fr));
  gap: ${theme.spacing.lg};
`;

const ActionCard = styled.div`
  background: ${theme.colors.white};
  border-radius: ${theme.borderRadius.xl};
  padding: ${theme.spacing.xl};
  text-align: center;
  cursor: pointer;
  transition: all ${theme.transitions.normal};
  box-shadow: 0 2px 8px ${theme.colors.shadow};

  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 8px 24px ${theme.colors.shadowMedium};
  }
`;

const ActionIcon = styled.div`
  width: 64px;
  height: 64px;
  background: linear-gradient(
    135deg,
    ${theme.colors.primary} 0%,
    ${theme.colors.secondary} 100%
  );
  color: ${theme.colors.white};
  border-radius: ${theme.borderRadius.lg};
  display: flex;
  align-items: center;
  justify-content: center;
  font-size: 28px;
  margin: 0 auto ${theme.spacing.md};
`;

const ActionTitle = styled.h4`
  color: ${theme.colors.textPrimary};
  font-size: ${theme.typography.fontSize.lg};
  font-weight: ${theme.typography.fontWeight.semibold};
  margin: 0;
`;

const SummaryCard = styled.div`
  background: ${theme.colors.white};
  border-radius: ${theme.borderRadius.xl};
  padding: ${theme.spacing.xl};
  box-shadow: 0 2px 8px ${theme.colors.shadow};
`;

const SummaryGrid = styled.div`
  display: flex;
  align-items: center;
  justify-content: space-around;
  gap: ${theme.spacing.xl};

  @media (max-width: 768px) {
    flex-direction: column;
  }
`;

const SummaryItem = styled.div`
  text-align: center;
  flex: 1;
`;

const SummaryValue = styled.div`
  color: ${theme.colors.primary};
  font-size: ${theme.typography.fontSize["4xl"]};
  font-weight: ${theme.typography.fontWeight.bold};
  margin-bottom: ${theme.spacing.sm};
`;

const SummaryLabel = styled.div`
  color: ${theme.colors.textSecondary};
  font-size: ${theme.typography.fontSize.base};
`;

const SummaryDivider = styled.div`
  width: 2px;
  height: 60px;
  background: ${theme.colors.border};

  @media (max-width: 768px) {
    width: 100%;
    height: 2px;
  }
`;

export default CoordinatorDashboard;
