// src/features/coordinator/CoordinatorQuickActionsData.js
import React from "react";
import {
  FaTruck,
  FaTruckLoading,
  FaDollarSign,
  FaClipboardCheck,
  FaExclamationTriangle,
  FaLock,
  FaFileAlt,
} from "react-icons/fa";
import theme from "../../styles/theme"; // Import theme

// Define the custom gradient for all coordinator actions
const COORDINATOR_GRADIENT = `linear-gradient(135deg, ${theme.colors.primary} 0%, ${theme.colors.secondary} 100%)`;

export const actionCards = [
  {
    icon: <FaTruckLoading />,
    title: "Daily Loading",
    description: "Record products loaded for delivery",
    path: "/daily-loading",
    gradient: COORDINATOR_GRADIENT,
  },
  {
    icon: <FaClipboardCheck />,
    title: "Verify Orders",
    description: "Verify and confirm orders",
    path: "/verify-orders",
    gradient: COORDINATOR_GRADIENT,
  },
  {
    icon: <FaExclamationTriangle />,
    title: "Record Incident",
    description: "Report breakdowns, delays, or accidents",
    path: "/record-incident",
    gradient: COORDINATOR_GRADIENT,
  },
  {
    icon: <FaLock />,
    title: "Close Trip",
    description: "Submit final deliveries, payments, and close the run",
    path: "/close-trip",
    gradient: COORDINATOR_GRADIENT,
  },
  {
    icon: <FaFileAlt />,
    title: "Trip Report",
    description: "Generate and review the final trip summary report",
    path: "/trip-report",
    gradient: COORDINATOR_GRADIENT,
  },
  {
    icon: <FaTruck />,
    title: "En Route Orders",
    description: "Track orders in transit",
    path: "/en-route-orders",
    gradient: COORDINATOR_GRADIENT,
  },
  {
    icon: <FaDollarSign />,
    title: "Update Payments",
    description: "Record payment information",
    path: "/update-payments",
    gradient: COORDINATOR_GRADIENT,
  },
];
