// src/pages/CoordinatorDashboard.jsx
import React, { useState, useEffect } from "react";
import styled from "styled-components";
import { useNavigate } from "react-router-dom";
import theme from "../styles/theme";
import { FaClock } from "react-icons/fa";
import { assignedTruckAPI, dailyLoadingAPI, authAPI } from "../services/api";

// Import Reusable Components
import Header from "../Component/Layout/Header";
import LoadingState from "../Component/common/LoadingState";
import ErrorBanner from "../Component/common/ErrorBanner";
import AssignmentCard from "../Component/dashboard/AssignmentCard";
import SummaryCard from "../Component/dashboard/SummaryCard";

// Import components that use the new gradient prop (ActionCard is imported by ActionsSection)
import ActionsSection from "../Component/dashboard/ActionsSection";
import ActionCard from "../Component/dashboard/ActionCard"; // Explicitly imported to use in mapping

// Import Feature Data (now includes gradient)
import { actionCards } from "../features/coordinator/CoordinatorQuickActionsData";

const CoordinatorDashboard = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentTime, setCurrentTime] = useState(new Date());

  const [dashboardData, setDashboardData] = useState({
    user: {
      name: "Loading...",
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

  // --- Side Effects and Lifecycle ---
  useEffect(() => {
    document.body.style.paddingTop = "0";
    fetchDashboardData();
    return () => {
      document.body.style.paddingTop = "80px";
    };
  }, []);

  useEffect(() => {
    const timer = setInterval(() => {
      setCurrentTime(new Date());
    }, 1000);
    return () => clearInterval(timer);
  }, []);

  // --- Handlers and Data Fetching ---
  const fetchDashboardData = async () => {
    // ... (Data fetching logic remains the same)
    try {
      setLoading(true);
      setError(null);

      const userStr = localStorage.getItem("user");
      if (!userStr) {
        navigate("/login");
        return;
      }

      const user = JSON.parse(userStr);
      const coordinatorId = user.id;

      setDashboardData((prev) => ({
        ...prev,
        user: {
          name:
            `${user.firstName || ""} ${user.lastName || ""}`.trim() ||
            user.username,
          role: "Delivery Coordinator",
        },
      }));

      const today = new Date().toISOString().split("T")[0];
      let myAssignment = null;

      const [assignmentResponse, loadingResponse] = await Promise.all([
        assignedTruckAPI
          .getAssignmentsByDate(today)
          .catch(() => ({ data: { success: false, assignments: [] } })),
        dailyLoadingAPI
          .getTodayLoadings()
          .catch(() => ({ data: { success: false, loadings: [] } })),
      ]);

      if (
        assignmentResponse.data.success &&
        assignmentResponse.data.assignments.length > 0
      ) {
        myAssignment = assignmentResponse.data.assignments.find(
          (a) => a.deliveryCoordinatorID._id === coordinatorId
        );
      }

      if (myAssignment) {
        setDashboardData((prev) => ({
          ...prev,
          assignment: {
            truck: myAssignment.truckID?.plateNo || "Not Assigned",
            route: "Colombo Central",
            driver: myAssignment.driverID?.driverName || "Not Assigned",
          },
        }));

        if (
          loadingResponse.data.success &&
          loadingResponse.data.loadings.length > 0
        ) {
          const myLoading = loadingResponse.data.loadings.find(
            (l) => l.coordinatorID._id === coordinatorId
          );

          if (myLoading) {
            const totalPreorders =
              myLoading.loadedPreorderProducts?.length || 0;
            const completedOrders =
              myLoading.status === "completed" ? totalPreorders : 0;

            setDashboardData((prev) => ({
              ...prev,
              summary: {
                completed: completedOrders,
                total: totalPreorders,
                revenue: 125000.0,
              },
            }));
          }
        }
      } else {
        setDashboardData((prev) => ({
          ...prev,
          assignment: {
            truck: "None Today",
            route: "None Today",
            driver: "None Today",
          },
        }));
      }
    } catch (err) {
      console.error("Error fetching dashboard data:", err);
      setError(
        err.response?.data?.message ||
          "Failed to load dashboard data. Please retry."
      );
    } finally {
      setLoading(false);
    }
  };

  const handleSignOut = () => {
    authAPI.logout();
    navigate("/login");
  };

  const handleActionClick = (path) => navigate(path);

  // Utility for time formatting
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

  // --- Render Functions ---
  if (loading) {
    return <LoadingState text="Loading coordinator dashboard..." />;
  }

  return (
    <DashboardContainer>
      <Header onSignOut={handleSignOut} />

      <MainContent>
        {error && <ErrorBanner message={error} onRetry={fetchDashboardData} />}

        {/* Welcome and Time Section */}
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

        <AssignmentCard assignment={dashboardData.assignment} />

        {/* Actions Section - Now correctly passes the gradient */}
        <ActionsContainer>
          <SectionTitle>Actions</SectionTitle>
          <ActionsGrid>
            {actionCards.map((action, index) => (
              <ActionCard
                key={index}
                icon={action.icon}
                title={action.title}
                onClick={() => handleActionClick(action.path)}
                gradient={action.gradient} // Pass the custom gradient prop
              />
            ))}
          </ActionsGrid>
        </ActionsContainer>

        <SummaryCard summary={dashboardData.summary} />
      </MainContent>
    </DashboardContainer>
  );
};

// Styled Components for the Main Layout
const DashboardContainer = styled.div`
  min-height: 100vh;
  background: ${theme.colors.background};
  font-family: ${theme.typography.fontFamily};
  padding-top: 0 !important;
  margin-top: 0 !important;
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

const ActionsContainer = styled.div`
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

export default CoordinatorDashboard;
