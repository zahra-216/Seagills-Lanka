// frontend/src/pages/CloseTrip.jsx
import React, { useState, useEffect } from "react";
import styled from "styled-components";
import { useNavigate } from "react-router-dom";
import {
  FaLock,
  FaCheckCircle,
  FaTruck,
  FaUser,
  FaCalendarAlt,
  FaClock,
} from "react-icons/fa";
import theme from "../styles/theme";
import Modal from "../Component/Modal";
import LoadingState from "../Component/common/LoadingState";
import PageLayout from "../Component/Layout/PageLayout";
import { assignedTruckAPI, tripSummaryAPI } from "../services/api"; // Ensure tripSummaryAPI is imported

// Helper function to get current time formatted for datetime-local input (YYYY-MM-DDTHH:MM)
const getCurrentTimeInput = () => {
  const now = new Date();
  // Adjust time zone offset to avoid inputs being in UTC when intended for local time
  const offset = now.getTimezoneOffset() * 60000;
  const localIso = new Date(now - offset).toISOString().slice(0, 16);
  return localIso;
};

const CloseTrip = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [assignment, setAssignment] = useState(null);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [systemTime, setSystemTime] = useState(getCurrentTimeInput()); // Tracks current system time

  // We only require tripStartTime, tripEndTime, and coordinatorNotes for submission
  const [formData, setFormData] = useState({
    tripStartTime: "", // Will be prefilled from schedule
    tripEndTime: getCurrentTimeInput(), // Defaults to current system time
    coordinatorNotes: "",
  });

  const [modal, setModal] = useState({
    isOpen: false,
    type: "success",
    title: "",
    message: "",
  });

  // 1. Fetch Assignment Data
  useEffect(() => {
    fetchAssignmentData();
  }, []);

  // 2. Continuous System Time Update for Read-Only Field
  useEffect(() => {
    const timer = setInterval(() => {
      setSystemTime(getCurrentTimeInput());
    }, 1000); // Update every second
    return () => clearInterval(timer);
  }, []);

  const fetchAssignmentData = async () => {
    const userStr = localStorage.getItem("user");
    if (!userStr) {
      navigate("/login");
      return;
    }
    const user = JSON.parse(userStr);
    const coordinatorId = user.id;
    const today = new Date().toISOString().split("T")[0];

    try {
      setLoading(true);
      const response = await assignedTruckAPI.getCoordinatorDailySchedule(
        coordinatorId,
        today
      );

      if (response.data.success && response.data.schedule) {
        const schedule = response.data.schedule;

        if (!schedule.truckId) {
          throw new Error("Truck ID missing from assignment data.");
        }

        // Correctly format the scheduled start time to YYYY-MM-DDTHH:MM
        const scheduledStartTimeFormatted = schedule.startTime
          ? `${today}T${schedule.startTime}:00` // Assuming backend time is HH:MM
          : "";

        setAssignment({
          truckID: schedule.truckId,
          coordinatorID: coordinatorId,
          tripDate: today,
          truckPlate: schedule.truck,
          driverName: schedule.driver,
        });

        // Prefill form data with fetched start time
        setFormData((prev) => ({
          ...prev,
          tripStartTime: scheduledStartTimeFormatted,
        }));
      } else {
        setModal({
          isOpen: true,
          type: "error",
          title: "No Active Assignment",
          message: "No assigned truck found for today. Cannot close trip.",
        });
        setAssignment(null);
      }
    } catch (err) {
      console.error("Error fetching assignment:", err);
      setModal({
        isOpen: true,
        type: "error",
        title: "Data Error",
        message: err.message || "Failed to load truck assignment details.",
      });
      setAssignment(null);
    } finally {
      setLoading(false);
    }
  };

  const handleInputChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!assignment || !formData.tripEndTime) {
      setModal({
        isOpen: true,
        type: "error",
        title: "Missing Data",
        message: "Truck assignment and end time are required for trip closure.",
      });
      return;
    }

    if (isSubmitting) return;
    setIsSubmitting(true);

    const submissionData = {
      truckID: assignment.truckID,
      coordinatorID: assignment.coordinatorID,
      tripDate: assignment.tripDate,
      coordinatorNotes: formData.coordinatorNotes,

      // Convert inputs to ISO strings for backend (Date type)
      // Trip Start Time is sent if it was successfully fetched/prefilled
      tripStartTime: formData.tripStartTime
        ? new Date(formData.tripStartTime).toISOString()
        : undefined,
      // Trip End Time uses the live system time from the current state/input
      tripEndTime: new Date(formData.tripEndTime).toISOString(),
    };

    // Simple validation for end time being after start time (if start time is provided)
    if (
      submissionData.tripStartTime &&
      new Date(submissionData.tripStartTime) >=
        new Date(submissionData.tripEndTime)
    ) {
      setModal({
        isOpen: true,
        type: "error",
        title: "Invalid Time",
        message: "Trip End Time must be after the Start Time.",
      });
      setIsSubmitting(false);
      return;
    }

    try {
      const response = await tripSummaryAPI.closeTrip(submissionData);

      if (response.data.success) {
        setModal({
          isOpen: true,
          type: "success",
          title: "Trip Closed Successfully",
          message:
            "The trip summary has been generated and the run is officially closed.",
        });
        // Redirect to the dashboard after a short delay
        setTimeout(() => navigate("/coordinator-dashboard"), 1500);
      } else {
        throw new Error(response.data.message || "Failed to close trip.");
      }
    } catch (err) {
      console.error("Submission Error:", err);
      setModal({
        isOpen: true,
        type: "error",
        title: "Closure Failed",
        message:
          err.response?.data?.message ||
          err.message ||
          "An unexpected error occurred during trip closure (perhaps it's already closed?).",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  if (loading) {
    return <LoadingState text="Checking trip status..." />;
  }

  return (
    <PageLayout
      pageTitle="Close Trip Summary"
      pageSubtitle="Submit final details to officially close today's run"
      icon={<FaLock />}
    >
      <Modal
        isOpen={modal.isOpen}
        onClose={() => setModal({ ...modal, isOpen: false })}
        type={modal.type}
        title={modal.title}
        message={modal.message}
      />

      <AssignmentInfoCard $assigned={!!assignment}>
        <InfoItem>
          <FaTruck /> Truck: <span>{assignment?.truckPlate || "N/A"}</span>
        </InfoItem>
        <InfoItem>
          <FaUser /> Driver: <span>{assignment?.driverName || "N/A"}</span>
        </InfoItem>
        <InfoItem>
          <FaCalendarAlt /> Trip Date:{" "}
          <span>{assignment?.tripDate || "N/A"}</span>
        </InfoItem>
      </AssignmentInfoCard>

      {assignment ? (
        <FormCard onSubmit={handleSubmit}>
          <SectionHeader>
            <FaClock /> Final Trip Details
          </SectionHeader>

          <FormGrid>
            {/* Trip Start Time (Prefilled/Editable if needed) */}
            <FormGroup>
              <Label htmlFor="tripStartTime">Trip Start Time (Scheduled)</Label>
              <Input
                id="tripStartTime"
                type="datetime-local"
                name="tripStartTime"
                value={formData.tripStartTime}
                onChange={handleInputChange}
                max={getCurrentTimeInput()}
                placeholder="Time must be fetched from schedule"
              />
            </FormGroup>

            {/* Trip End Time (System Current Time - Read Only) */}
            <FormGroup>
              <Label htmlFor="tripEndTime">
                Trip End Time (System Time) <Required>*</Required>
              </Label>
              <Input
                id="tripEndTime"
                type="datetime-local"
                name="tripEndTime"
                // Always use the live system time state for the display value
                value={systemTime}
                readOnly
                required
                style={{ cursor: "default" }}
              />
              {/* Hidden field to submit the actual live system time */}
              <input type="hidden" name="tripEndTime" value={systemTime} />
            </FormGroup>

            <FullWidthGroup>
              <Label htmlFor="coordinatorNotes">Coordinator Notes</Label>
              <Textarea
                id="coordinatorNotes"
                name="coordinatorNotes"
                value={formData.coordinatorNotes}
                onChange={handleInputChange}
                placeholder="Summary of day's events, issues, or key observations."
                rows="4"
              />
            </FullWidthGroup>
          </FormGrid>

          <ButtonGroup>
            <SubmitButton type="submit" disabled={isSubmitting}>
              {isSubmitting ? (
                "Closing Trip..."
              ) : (
                <>
                  <FaCheckCircle /> Close Trip & Generate Summary
                </>
              )}
            </SubmitButton>
          </ButtonGroup>
        </FormCard>
      ) : (
        <EmptyState>
          <p>Trip closure is disabled without an active daily assignment.</p>
        </EmptyState>
      )}
    </PageLayout>
  );
};

// --- Styled Components ---

const FormCard = styled.form`
  background: ${theme.colors.white};
  border-radius: ${theme.borderRadius.xl};
  padding: ${theme.spacing.xl};
  box-shadow: 0 2px 8px ${theme.colors.shadow};
  margin-top: ${theme.spacing.xl};
`;

const SectionHeader = styled.h3`
  color: ${theme.colors.textPrimary};
  font-size: ${theme.typography.fontSize.xl};
  font-weight: ${theme.typography.fontWeight.semibold};
  margin: 0 0 ${theme.spacing.lg};
  display: flex;
  align-items: center;
  gap: ${theme.spacing.sm};

  svg {
    color: ${theme.colors.primary};
  }
`;

const FormGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(250px, 1fr));
  gap: ${theme.spacing.lg};
  margin-bottom: ${theme.spacing.lg};
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
`;

const FullWidthGroup = styled(FormGroup)`
  grid-column: 1 / -1;
`;

const Label = styled.label`
  color: ${theme.colors.textPrimary};
  font-size: ${theme.typography.fontSize.sm};
  font-weight: ${theme.typography.fontWeight.medium};
  margin-bottom: ${theme.spacing.sm};
  display: flex;
  align-items: center;
`;

const Required = styled.span`
  color: ${theme.colors.error};
  margin-left: 4px;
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
`;

const Textarea = styled(Input).attrs({ as: "textarea" })`
  resize: vertical;
  min-height: 80px;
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

// --- Assignment Info Card Styles ---

const AssignmentInfoCard = styled.div`
  background: ${theme.colors.white};
  border-radius: ${theme.borderRadius.lg};
  padding: ${theme.spacing.lg};
  margin-top: ${theme.spacing.md};
  margin-bottom: ${theme.spacing.xl};
  box-shadow: 0 1px 4px ${theme.colors.shadow};
  display: flex;
  justify-content: space-around;
  flex-wrap: wrap;
  gap: ${theme.spacing.md};
`;

const InfoItem = styled.div`
  display: flex;
  align-items: center;
  gap: ${theme.spacing.sm};
  color: ${theme.colors.textPrimary};
  font-size: ${theme.typography.fontSize.base};
  font-weight: ${theme.typography.fontWeight.medium};

  svg {
    color: ${theme.colors.primary};
  }
  span {
    font-weight: ${theme.typography.fontWeight.semibold};
  }
`;

const EmptyState = styled.div`
  text-align: center;
  padding: ${theme.spacing.xl};
  background: ${theme.colors.white};
  border-radius: ${theme.borderRadius.xl};
  box-shadow: 0 2px 8px ${theme.colors.shadow};
  color: ${theme.colors.textSecondary};
`;

export default CloseTrip;
