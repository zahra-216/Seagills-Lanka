// src/pages/AdminDashboard.jsx
import React, { useState, useEffect } from "react";
import styled from "styled-components";
import { useNavigate } from "react-router-dom";
import theme from "../styles/theme";
import Modal from "../Component/Modal";
import {
  truckAPI,
  userAPI,
  preorderAPI,
  enrouteOrderAPI,
} from "../services/api";
import { quickActions } from "../features/admin/AdminQuickActionsData";
import Header from "../Component/Layout/Header";
import LoadingState from "../Component/common/LoadingState";
import StatsGrid from "../Component/dashboard/StatsGrid";
import ActionsSection from "../Component/dashboard/ActionsSection";

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [currentTime, setCurrentTime] = useState(new Date());

  // Dashboard state, which will be passed down to StatsGrid
  const [dashboardData, setDashboardData] = useState({
    preOrders: 0,
    preOrdersChange: "+0%",
    enrouteOrders: 0,
    enrouteOrdersChange: "+0%",
    totalTrucks: 0,
    trucksChange: "+0%",
    coordinators: 0,
    coordinatorsChange: "+0%",
    drivers: 0,
    driversChange: "+0%",
  });

  const [modal, setModal] = useState({
    isOpen: false,
    type: "success",
    title: "",
    message: "",
  });

  // Data Fetching Logic
  const fetchDashboardData = async () => {
    setLoading(true);
    try {
      const [trucksRes, coordinatorsRes, driversRes, preordersRes, enrouteRes] =
        await Promise.all([
          truckAPI.getAllTrucks(),
          userAPI.getAllDeliveryCoordinators(),
          userAPI.getUsersByRole("truck_driver"),
          preorderAPI.getAllPreorders(),
          enrouteOrderAPI.getAllOrders(),
        ]);

      const truckCount = trucksRes.data.length;
      const coordinatorCount = coordinatorsRes.data.count || 0;
      const driverCount = driversRes.data.length;

      // Count preorders and enroute orders
      const preOrderCount = preordersRes.data.length;
      const enrouteOrderCount = enrouteRes.data.length;

      setDashboardData((prevData) => ({
        ...prevData,
        totalTrucks: truckCount,
        coordinators: coordinatorCount,
        drivers: driverCount,
        preOrders: preOrderCount,
        enrouteOrders: enrouteOrderCount,
      }));
    } catch (error) {
      console.error("Error fetching dashboard data:", error);
      // setModal({ isOpen: true, type: 'error', title: 'Data Error', message: 'Could not load dashboard stats.' });
    } finally {
      setLoading(false);
    }
  };

  // Lifecycle/Side Effects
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

  // Handlers
  const handleSignOut = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    navigate("/login");
  };

  // Utility for time formatting
  const formatTime = currentTime.toLocaleString("en-US", {
    weekday: "long",
    year: "numeric",
    month: "long",
    day: "numeric",
    hour: "2-digit",
    minute: "2-digit",
    second: "2-digit",
    hour12: true,
  });

  // Render Loading State
  if (loading) {
    return <LoadingState />;
  }

  // Main Render
  return (
    <PageContainer>
      <Modal
        isOpen={modal.isOpen}
        onClose={() => setModal({ ...modal, isOpen: false })}
        type={modal.type}
        title={modal.title}
        message={modal.message}
      />

      {/* Reusable Header Component */}
      <Header onSignOut={handleSignOut} />

      <MainContent>
        {/* Page Header Section */}
        <PageHeader>
          <div>
            <PageTitle>Admin Dashboard</PageTitle>
            <PageSubtitle>
              Welcome back! Here's what's happening with your deliveries today.
            </PageSubtitle>
          </div>
          <TimeDisplay>{formatTime}</TimeDisplay>
        </PageHeader>

        {/* Reusable Stats Grid Component */}
        <StatsGrid data={dashboardData} />

        {/* Reusable Actions Section Component */}
        <ActionsSection actions={quickActions} navigate={navigate} />
      </MainContent>
    </PageContainer>
  );
};

// Styled Components for the Main Layout (Keep these here)
const PageContainer = styled.div`
  min-height: 100vh;
  background: ${theme.colors.background};
  font-family: ${theme.typography.fontFamily};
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
  max-width: 600px;
`;

const TimeDisplay = styled.div`
  color: ${theme.colors.textSecondary};
  font-size: ${theme.typography.fontSize.sm};
  font-weight: ${theme.typography.fontWeight.medium};
`;

export default AdminDashboard;
