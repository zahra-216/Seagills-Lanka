// src/pages/CoordinatorDashboard.jsx
import React, { useState, useEffect } from "react";
import styled from "styled-components";
import { useNavigate } from "react-router-dom";
import theme from "../styles/theme";
import { FaClock, FaPlay, FaCheckCircle } from "react-icons/fa";
import {
  assignedTruckAPI,
  dailyLoadingAPI,
  authAPI,
  truckRouteAPI,
} from "../services/api";

// Import Reusable Components
import Header from "../Component/Layout/Header";
import LoadingState from "../Component/common/LoadingState";
import ErrorBanner from "../Component/common/ErrorBanner";
import AssignmentCard from "../Component/dashboard/AssignmentCard";
import SummaryCard from "../Component/dashboard/SummaryCard";
import ActionsSection from "../Component/dashboard/ActionsSection";
import ActionCard from "../Component/dashboard/ActionCard";

// Import Feature Data
import { actionCards } from "../features/coordinator/CoordinatorQuickActionsData";

const CoordinatorDashboard = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [currentTime, setCurrentTime] = useState(new Date());
  const [startingRun, setStartingRun] = useState(false);

  const [dashboardData, setDashboardData] = useState({
    user: {
      name: "Loading...",
      role: "Delivery Coordinator",
    },
    assignment: {
      truck: "Not Assigned",
      route: "Not Assigned",
      driver: "Not Assigned",
      time: "Not Scheduled",
      scheduledStartTime: "Not Set", // NEW
      truckId: null,
    },
    summary: {
      completed: 0,
      total: 0,
      revenue: 0,
    },
    tripStatus: "not_assigned",
    runStarted: false, // NEW: Track if "Start Daily Run" was clicked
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

      // 1. Fetch combined schedule/assignment data
      const [scheduleResponse, loadingResponse] = await Promise.all([
        assignedTruckAPI
          .getCoordinatorDailySchedule(coordinatorId, today)
          .catch((err) => {
            console.error("Schedule fetch failed:", err);
            return { data: { success: false, schedule: null } };
          }),
        dailyLoadingAPI
          .getTodayLoadings()
          .catch(() => ({ data: { success: false, loadings: [] } })),
      ]);

      const dailySchedule = scheduleResponse.data.schedule;
      let currentTripStatus = "not_assigned";
      let currentTruckId = null;
      let runStarted = false;

      if (scheduleResponse.data.success && dailySchedule) {
        const rawRoute = dailySchedule.route || "No Route Set";
        const formattedRoute = rawRoute.replace(" to ", " to \n");

        currentTruckId = dailySchedule.truckId;

        // Check trip status from schedule
        if (dailySchedule.tripStatus === "completed") {
          currentTripStatus = "completed";
        } else if (
          dailySchedule.tripStatus === "in_progress" ||
          dailySchedule.tripStartedAt
        ) {
          currentTripStatus = "in_progress";
          runStarted = true;
        } else {
          currentTripStatus = "scheduled";
        }

        // --- SET FINAL DASHBOARD DATA ---
        setDashboardData((prev) => ({
          ...prev,
          assignment: {
            truck: dailySchedule.truck || "Assigned (Schedule Missing)",
            route: formattedRoute,
            driver: dailySchedule.driver || "No Driver Assigned",
            time: dailySchedule.startTime
              ? `${dailySchedule.startTime}${
                  dailySchedule.endTime
                    ? ` - ${dailySchedule.endTime}`
                    : " (Run Pending)"
                }`
              : "No Time Set",
            scheduledStartTime: dailySchedule.startTime || "Not Set", // NEW
            truckId: currentTruckId,
          },
          tripStatus: currentTripStatus,
          runStarted: runStarted,
        }));

        // --- Loading/Summary Data Logic ---
        if (
          loadingResponse.data.success &&
          loadingResponse.data.loadings.length > 0
        ) {
          const myLoading = loadingResponse.data.loadings.find(
            (l) => l.coordinatorID?._id === coordinatorId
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
        // No Assignment or Schedule found
        setDashboardData((prev) => ({
          ...prev,
          assignment: {
            truck: "None Today",
            route: "None Today",
            driver: "None Today",
            time: "Not Scheduled",
            scheduledStartTime: "Not Set",
            truckId: null,
          },
          tripStatus: "not_assigned",
          runStarted: false,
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

  // Handle Start Daily Run
  const handleStartDailyRun = async () => {
    if (!dashboardData.assignment.truckId) {
      alert("No truck assignment found. Please contact administrator.");
      return;
    }

    if (dashboardData.runStarted) {
      alert("Daily run has already been started.");
      return;
    }

    try {
      setStartingRun(true);
      const today = new Date().toISOString().split("T")[0];

      const response = await truckRouteAPI.startDailyRun({
        truckID: dashboardData.assignment.truckId,
        date: today,
      });

      if (response.data.success) {
        alert("Daily run started successfully!");
        // Refresh dashboard to show updated status
        await fetchDashboardData();
      }
    } catch (err) {
      console.error("Error starting daily run:", err);
      alert(
        err.response?.data?.message ||
          "Failed to start daily run. Please try again."
      );
    } finally {
      setStartingRun(false);
    }
  };

  const handleSignOut = () => {
    authAPI.logout();
    navigate("/login");
  };

  const handleActionClick = (path) => {
    // Check for trip assignment
    if (!dashboardData.assignment.truckId) {
      alert(
        "You must be assigned a truck for today's run to perform trip actions. If assigned, please refresh."
      );
      return;
    }

    // Logic for Closing the Trip
    if (path === "/coordinator/close-trip") {
      if (dashboardData.tripStatus === "completed") {
        alert(
          "The trip for today is already closed. Please view the Trip Report."
        );
        return;
      }

      if (!dashboardData.runStarted) {
        alert(
          "Please start the daily run first by clicking the 'Start Daily Run' button."
        );
        return;
      }

      navigate(path);
      return;
    }

    // Logic for viewing the Report
    if (path === "/coordinator/trip-report") {
      if (dashboardData.tripStatus !== "completed") {
        alert(
          "The trip is still in progress. The final report is available only after closing the trip."
        );
        return;
      }
      navigate(path);
      return;
    }

    // Default action: Allow all other actions
    navigate(path);
  };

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

        {/* Trip Status Banner */}
        {dashboardData.tripStatus === "completed" && (
          <StatusBanner $type="success">
            <FaCheckCircle />
            <span>
              Daily run completed successfully! View your trip report in Actions
              below.
            </span>
          </StatusBanner>
        )}

        <AssignmentCard
          assignment={dashboardData.assignment}
          scheduledStartTime={dashboardData.assignment.scheduledStartTime}
        />

        {/* Start Daily Run Button */}
        {dashboardData.tripStatus !== "not_assigned" &&
          dashboardData.tripStatus !== "completed" && (
            <StartRunSection>
              <StartRunButton
                onClick={handleStartDailyRun}
                disabled={dashboardData.runStarted || startingRun}
                $started={dashboardData.runStarted}
              >
                {startingRun ? (
                  "Starting..."
                ) : dashboardData.runStarted ? (
                  <>
                    <FaCheckCircle /> Daily Run Started
                  </>
                ) : (
                  <>
                    <FaPlay /> Start Daily Run
                  </>
                )}
              </StartRunButton>
              {dashboardData.runStarted && (
                <StartRunNote>
                  Run started successfully. You can now proceed with deliveries
                  and close the trip when complete.
                </StartRunNote>
              )}
            </StartRunSection>
          )}

        <ActionsContainer>
          <SectionTitle>Actions</SectionTitle>
          <ActionsGrid>
            {actionCards.map((action, index) => (
              <ActionCard
                key={index}
                icon={action.icon}
                title={action.title}
                onClick={() => handleActionClick(action.path)}
                gradient={action.gradient}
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

// NEW: Status Banner
const StatusBanner = styled.div`
  background: ${(props) =>
    props.$type === "success"
      ? "linear-gradient(135deg, #4caf50 0%, #66bb6a 100%)"
      : "linear-gradient(135deg, #ff9800 0%, #ffa726 100%)"};
  color: white;
  padding: ${theme.spacing.lg};
  border-radius: ${theme.borderRadius.lg};
  margin-bottom: ${theme.spacing.xl};
  display: flex;
  align-items: center;
  gap: ${theme.spacing.md};
  font-weight: ${theme.typography.fontWeight.semibold};
  font-size: ${theme.typography.fontSize.base};
  box-shadow: 0 4px 12px rgba(0, 0, 0, 0.1);

  svg {
    font-size: ${theme.typography.fontSize.xl};
  }
`;

// NEW: Start Run Section
const StartRunSection = styled.div`
  margin-bottom: ${theme.spacing.xl};
  display: flex;
  flex-direction: column;
  align-items: center;
  gap: ${theme.spacing.md};
`;

const StartRunButton = styled.button`
  background: ${(props) =>
    props.$started
      ? "linear-gradient(135deg, #4caf50 0%, #66bb6a 100%)" // Keep green when started
      : "linear-gradient(135deg, ${theme.colors.primary} 0%, ${theme.colors.secondary} 100%)"} !important; // Use primary gradient
  color: ${theme.colors.white};
  border: none;
  padding: ${theme.spacing.lg} ${theme.spacing.xl};
  border-radius: ${theme.borderRadius.lg};
  font-weight: ${theme.typography.fontWeight.bold};
  font-size: ${theme.typography.fontSize.lg};
  cursor: ${(props) => (props.disabled ? "not-allowed" : "pointer")};
  transition: all ${theme.transitions.normal};
  display: flex;
  align-items: center;
  gap: ${theme.spacing.sm};
  box-shadow: 0 4px 12px ${theme.colors.shadowMedium};
  opacity: ${(props) => (props.disabled && !props.$started ? 0.6 : 1)};

  &:hover:not(:disabled) {
    transform: translateY(-2px);
    box-shadow: 0 8px 20px ${theme.colors.shadowMedium};
  }

  svg {
    font-size: ${theme.typography.fontSize.xl};
  }
`;

const StartRunNote = styled.p`
  color: ${theme.colors.success};
  font-size: ${theme.typography.fontSize.sm};
  font-weight: ${theme.typography.fontWeight.medium};
  text-align: center;
  margin: 0;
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
