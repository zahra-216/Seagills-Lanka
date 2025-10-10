// src/features/coordinator/CoordinatorQuickActionsData.js
import React from "react";
import {
  FaTruck,
  FaTruckLoading,
  FaDollarSign,
  FaClipboardCheck,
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
