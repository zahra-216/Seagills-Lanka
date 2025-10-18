// src/pages/TruckRouteSchedule.jsx
import React, { useState, useEffect } from "react";
import styled from "styled-components";
import theme from "../styles/theme";
import { useNavigate } from "react-router-dom";
import { FaTruck, FaPlus, FaEdit, FaTrash, FaTimes } from "react-icons/fa";
import { truckRouteAPI, truckAPI, routeAPI } from "../services/api";
import Modal from "../Component/Modal";

const TruckRouteSchedule = () => {
  const navigate = useNavigate();
  const [loading, setLoading] = useState(true);
  const [schedules, setSchedules] = useState([]);
  const [trucks, setTrucks] = useState([]);
  const [routes, setRoutes] = useState([]);
  const [showForm, setShowForm] = useState(false);
  const [editingId, setEditingId] = useState(null);

  const [formData, setFormData] = useState({
    truckID: "",
    routeID: "",
    date: new Date().toISOString().split("T")[0],
    startTime: "",
  });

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
    fetchAllData();
  }, []);

  const fetchAllData = async () => {
    setLoading(true);
    try {
      await Promise.all([
        fetchSchedules(),
        fetchTrucks(),
        fetchRoutes(),
      ]);
    } catch (err) {
      console.error("Error fetching data:", err);
      setModal({
        isOpen: true,
        type: "error",
        title: "Error",
        message: "Failed to load data",
      });
    } finally {
      setLoading(false);
    }
  };

  const fetchSchedules = async () => {
    try {
      const response = await truckRouteAPI.getAllTruckRoutes();
      console.log("Schedules response:", response.data);
      
      // Handle both array and object responses
      let data = [];
      if (Array.isArray(response.data)) {
        data = response.data;
      } else if (response.data && Array.isArray(response.data.schedules)) {
        data = response.data.schedules;
      } else if (response.data && Array.isArray(response.data)) {
        data = response.data;
      }
      
      setSchedules(data);
      console.log("Loaded schedules:", data.length);
    } catch (err) {
      console.error("Error fetching schedules:", err);
      setSchedules([]);
    }
  };

  const fetchTrucks = async () => {
    try {
      const response = await truckAPI.getAllTrucks();
      console.log("Trucks response:", response.data);
      
      let data = [];
      if (Array.isArray(response.data)) {
        data = response.data;
      } else if (response.data && Array.isArray(response.data.trucks)) {
        data = response.data.trucks;
      }
      
      setTrucks(data);
      console.log("Loaded trucks:", data.length);
    } catch (err) {
      console.error("Error fetching trucks:", err);
      setTrucks([]);
    }
  };

  const fetchRoutes = async () => {
    try {
      const response = await routeAPI.getAllRoutes();
      console.log("Routes response:", response.data);
      
      let data = [];
      if (Array.isArray(response.data)) {
        data = response.data;
      } else if (response.data && Array.isArray(response.data.routes)) {
        data = response.data.routes;
      }
      
      setRoutes(data);
      console.log("Loaded routes:", data.length);
    } catch (err) {
      console.error("Error fetching routes:", err);
      setRoutes([]);
    }
  };

  const handleInputChange = (e) => {
    const { name, value } = e.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!formData.truckID || !formData.routeID || !formData.startTime) {
      setModal({
        isOpen: true,
        type: "error",
        title: "Missing Information",
        message: "Please fill in all required fields",
      });
      return;
    }

    try {
      const payload = {
        truckID: formData.truckID,
        routeID: formData.routeID,
        date: formData.date,
        startTime: formData.startTime,
      };

      if (editingId) {
        console.log("Updating route assignment:", editingId, payload);
        const response = await truckRouteAPI.updateTruckRoute(editingId, payload);
        console.log("Update response:", response.data);
        
        setModal({
          isOpen: true,
          type: "success",
          title: "Success",
          message: response.data.message || "Assignment updated successfully",
        });
      } else {
        console.log("Creating route assignment:", payload);
        const response = await truckRouteAPI.createTruckRoute(payload);
        console.log("Create response:", response.data);
        
        setModal({
          isOpen: true,
          type: "success",
          title: "Success",
          message: response.data.message || "Assignment created successfully",
        });
      }
      
      resetForm();
      fetchSchedules();
    } catch (err) {
      console.error("Error saving assignment:", err);
      setModal({
        isOpen: true,
        type: "error",
        title: "Error",
        message: err.response?.data?.message || "Failed to save assignment",
      });
    }
  };

  const handleEdit = (schedule) => {
    if (!schedule) return;
    
    const dateStr = new Date(schedule.date).toISOString().split("T")[0];
    setFormData({
      truckID: schedule.truckID?._id || schedule.truckID || "",
      routeID: schedule.routeID?._id || schedule.routeID || "",
      date: dateStr,
      startTime: schedule.startTime || "",
    });
    setEditingId(schedule._id);
    setShowForm(true);
  };

  const handleDelete = async (id) => {
    if (!window.confirm("Are you sure you want to delete this assignment?")) return;
    
    try {
      console.log("Deleting route assignment:", id);
      const response = await truckRouteAPI.deleteTruckRoute(id);
      console.log("Delete response:", response.data);
      
      setModal({
        isOpen: true,
        type: "success",
        title: "Deleted",
        message: "Assignment deleted successfully",
      });
      fetchSchedules();
    } catch (err) {
      console.error("Error deleting assignment:", err);
      setModal({
        isOpen: true,
        type: "error",
        title: "Error",
        message: err.response?.data?.message || "Failed to delete assignment",
      });
    }
  };

  const resetForm = () => {
    setFormData({
      truckID: "",
      routeID: "",
      date: new Date().toISOString().split("T")[0],
      startTime: "",
    });
    setEditingId(null);
    setShowForm(false);
  };

  const formatDate = (dateString) => {
    if (!dateString) return "-";
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "numeric",
      day: "numeric",
    });
  };

  const getStatusColor = (status) => {
    switch (status) {
      case "scheduled":
        return "#2196F3";
      case "in_progress":
        return "#FF9800";
      case "completed":
        return "#4CAF50";
      default:
        return "#9E9E9E";
    }
  };

  const getTruckName = (truck) => {
    if (!truck) return "N/A";
    if (typeof truck === "object") {
      return truck.truckNumber || "N/A";
    }
    return truck;
  };

  const getRouteName = (route) => {
    if (!route) return "N/A";
    if (typeof route === "object") {
      const start = route.start?.name || "Unknown";
      const end = route.end?.name || "Unknown";
      return `${start} → ${end}`;
    }
    return route;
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
              {JSON.parse(localStorage.getItem("user") || "{}").username || "Admin"}
            </UserName>
            <UserRole>Admin</UserRole>
          </UserInfo>
          <SignOutButton onClick={() => navigate("/admin-dashboard")}>
            Back
          </SignOutButton>
        </UserSection>
      </Header>

      <MainContent>
        <PageHeader>
          <div>
            <PageTitle>Assign Trucks to Routes</PageTitle>
            <PageSubtitle>Manage truck route assignments and schedules</PageSubtitle>
          </div>
          <DateDisplay>
            {new Date().toLocaleDateString("en-US", {
              weekday: "long",
              year: "numeric",
              month: "long",
              day: "numeric",
            })}
          </DateDisplay>
        </PageHeader>

        {showForm && (
          <FormSection>
            <FormCard>
              <FormHeader>
                <FormTitle>
                  <FaPlus /> {editingId ? "Edit" : "New"} Route Assignment
                </FormTitle>
                <CloseButton onClick={resetForm}>
                  <FaTimes />
                </CloseButton>
              </FormHeader>

              <form onSubmit={handleSubmit}>
                <FormGrid>
                  <FormGroup>
                    <Label>Truck *</Label>
                    <Select
                      name="truckID"
                      value={formData.truckID}
                      onChange={handleInputChange}
                      required
                    >
                      <option value="">Select a truck...</option>
                      {trucks.map((truck) => (
                        <option key={truck._id} value={truck._id}>
                          {truck.truckNumber} - {truck.plateNo} ({truck.colour})
                        </option>
                      ))}
                    </Select>
                  </FormGroup>

                  <FormGroup>
                    <Label>Route *</Label>
                    <Select
                      name="routeID"
                      value={formData.routeID}
                      onChange={handleInputChange}
                      required
                    >
                      <option value="">Select a route...</option>
                      {routes.map((route) => (
                        <option key={route._id} value={route._id}>
                          {route.start?.name} → {route.end?.name}
                        </option>
                      ))}
                    </Select>
                  </FormGroup>

                  <FormGroup>
                    <Label>Date *</Label>
                    <Input
                      type="date"
                      name="date"
                      value={formData.date}
                      onChange={handleInputChange}
                      required
                    />
                  </FormGroup>

                  <FormGroup>
                    <Label>Start Time *</Label>
                    <Input
                      type="time"
                      name="startTime"
                      value={formData.startTime}
                      onChange={handleInputChange}
                      required
                    />
                  </FormGroup>
                </FormGrid>

                <ButtonGroup>
                  <SubmitButton type="submit">
                    {editingId ? "Update Assignment" : "Create Assignment"}
                  </SubmitButton>
                  <CancelButton type="button" onClick={resetForm}>
                    Cancel
                  </CancelButton>
                </ButtonGroup>
              </form>
            </FormCard>
          </FormSection>
        )}

        {!showForm && (
          <AddButton onClick={() => setShowForm(true)}>
            <FaPlus /> New Route Assignment
          </AddButton>
        )}

        <TableSection>
          <SectionTitle>All Route Assignments</SectionTitle>
          
          {loading ? (
            <LoadingText>Loading assignments...</LoadingText>
          ) : schedules.length === 0 ? (
            <EmptyState>
              <EmptyText>No route assignments found. Create one to get started!</EmptyText>
            </EmptyState>
          ) : (
            <TableWrapper>
              <Table>
                <thead>
                  <tr>
                    <th>Truck Number</th>
                    <th>Plate No</th>
                    <th>Colour</th>
                    <th>Route</th>
                    <th>Date</th>
                    <th>Start Time</th>
                    <th>Status</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {schedules.map((schedule) => (
                    <tr key={schedule._id}>
                      <td>{schedule.truckID?.truckNumber || "N/A"}</td>
                      <td>{schedule.truckID?.plateNo || "N/A"}</td>
                      <td>{schedule.truckID?.colour || "N/A"}</td>
                      <td>{getRouteName(schedule.routeID)}</td>
                      <td>{formatDate(schedule.date)}</td>
                      <td>{schedule.startTime || "-"}</td>
                      <td>
                        <StatusBadge color={getStatusColor(schedule.tripStatus)}>
                          {schedule.tripStatus || "scheduled"}
                        </StatusBadge>
                      </td>
                      <td>
                        <ActionCell>
                          <EditBtn onClick={() => handleEdit(schedule)}>
                            <FaEdit />
                          </EditBtn>
                          <DeleteBtn onClick={() => handleDelete(schedule._id)}>
                            <FaTrash />
                          </DeleteBtn>
                        </ActionCell>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </Table>
            </TableWrapper>
          )}
        </TableSection>
      </MainContent>
    </PageContainer>
  );
};

// ==================== STYLED COMPONENTS ====================

const PageContainer = styled.div`
  min-height: 100vh;
  background: ${theme.colors.background};
  font-family: ${theme.typography.fontFamily};
`;

const Header = styled.header`
  background: linear-gradient(135deg, ${theme.colors.primary} 0%, ${theme.colors.primaryDark} 100%);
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

const SignOutButton = styled.button`
  background: ${theme.colors.white};
  color: ${theme.colors.primary};
  border: none;
  padding: ${theme.spacing.sm} ${theme.spacing.lg};
  border-radius: ${theme.borderRadius.md};
  font-weight: ${theme.typography.fontWeight.semibold};
  cursor: pointer;
  transition: all 0.3s ease;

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
`;

const DateDisplay = styled.div`
  color: ${theme.colors.textSecondary};
  font-size: ${theme.typography.fontSize.sm};
  font-weight: ${theme.typography.fontWeight.medium};
`;

const FormSection = styled.div`
  background: ${theme.colors.white};
  border-radius: ${theme.borderRadius.xl};
  padding: ${theme.spacing.xl};
  box-shadow: 0 2px 8px ${theme.colors.shadow};
  margin-bottom: ${theme.spacing.xl};
`;

const FormCard = styled.div``;

const FormHeader = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  margin-bottom: ${theme.spacing.lg};
`;

const FormTitle = styled.h3`
  color: ${theme.colors.textPrimary};
  font-size: ${theme.typography.fontSize.xl};
  font-weight: ${theme.typography.fontWeight.semibold};
  margin: 0;
  display: flex;
  align-items: center;
  gap: ${theme.spacing.sm};
`;

const CloseButton = styled.button`
  background: none;
  border: none;
  color: ${theme.colors.textSecondary};
  font-size: 24px;
  cursor: pointer;
  transition: color 0.2s ease;

  &:hover {
    color: ${theme.colors.textPrimary};
  }
`;

const FormGrid = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fit, minmax(200px, 1fr));
  gap: ${theme.spacing.lg};
  margin-bottom: ${theme.spacing.lg};
`;

const FormGroup = styled.div`
  display: flex;
  flex-direction: column;
`;

const Label = styled.label`
  color: ${theme.colors.textPrimary};
  font-size: ${theme.typography.fontSize.sm};
  font-weight: ${theme.typography.fontWeight.medium};
  margin-bottom: ${theme.spacing.sm};
`;

const Select = styled.select`
  padding: ${theme.spacing.md};
  border: 1px solid ${theme.colors.border};
  border-radius: ${theme.borderRadius.md};
  font-size: ${theme.typography.fontSize.base};
  background: ${theme.colors.white};
  cursor: pointer;
  transition: all 0.2s ease;

  &:focus {
    outline: none;
    border-color: ${theme.colors.primary};
    box-shadow: 0 0 0 3px rgba(55, 186, 190, 0.1);
  }
`;

const Input = styled.input`
  padding: ${theme.spacing.md};
  border: 1px solid ${theme.colors.border};
  border-radius: ${theme.borderRadius.md};
  font-size: ${theme.typography.fontSize.base};
  transition: all 0.2s ease;

  &:focus {
    outline: none;
    border-color: ${theme.colors.primary};
    box-shadow: 0 0 0 3px rgba(55, 186, 190, 0.1);
  }
`;

const ButtonGroup = styled.div`
  display: flex;
  gap: ${theme.spacing.md};
  justify-content: flex-end;
`;

const SubmitButton = styled.button`
  background: linear-gradient(135deg, ${theme.colors.primary} 0%, ${theme.colors.secondary} 100%);
  color: white;
  border: none;
  padding: ${theme.spacing.sm} ${theme.spacing.xl};
  border-radius: ${theme.borderRadius.md};
  font-weight: ${theme.typography.fontWeight.semibold};
  cursor: pointer;
  transition: all 0.3s ease;

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px ${theme.colors.shadowMedium};
  }
`;

const CancelButton = styled.button`
  background: ${theme.colors.background};
  color: ${theme.colors.textPrimary};
  border: 1px solid ${theme.colors.border};
  padding: ${theme.spacing.sm} ${theme.spacing.xl};
  border-radius: ${theme.borderRadius.md};
  font-weight: ${theme.typography.fontWeight.semibold};
  cursor: pointer;
  transition: all 0.3s ease;

  &:hover {
    background: ${theme.colors.backgroundDark};
  }
`;

const AddButton = styled.button`
  background: linear-gradient(135deg, ${theme.colors.primary} 0%, ${theme.colors.secondary} 100%);
  color: white;
  border: none;
  padding: ${theme.spacing.md} ${theme.spacing.xl};
  border-radius: ${theme.borderRadius.md};
  font-weight: ${theme.typography.fontWeight.semibold};
  cursor: pointer;
  transition: all 0.3s ease;
  display: flex;
  align-items: center;
  gap: ${theme.spacing.sm};
  margin-bottom: ${theme.spacing.xl};

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px ${theme.colors.shadowMedium};
  }
`;

const TableSection = styled.div`
  background: ${theme.colors.white};
  border-radius: ${theme.borderRadius.xl};
  padding: ${theme.spacing.xl};
  box-shadow: 0 2px 8px ${theme.colors.shadow};
`;

const SectionTitle = styled.h3`
  color: ${theme.colors.textPrimary};
  font-size: ${theme.typography.fontSize.xl};
  font-weight: ${theme.typography.fontWeight.semibold};
  margin: 0 0 ${theme.spacing.lg};
`;

const LoadingText = styled.p`
  color: ${theme.colors.textSecondary};
  text-align: center;
  padding: ${theme.spacing.xl};
`;

const EmptyState = styled.div`
  text-align: center;
  padding: ${theme.spacing.xl};
`;

const EmptyText = styled.p`
  color: ${theme.colors.textSecondary};
  font-size: ${theme.typography.fontSize.base};
`;

const TableWrapper = styled.div`
  overflow-x: auto;
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;

  thead {
    background: ${theme.colors.background};
  }

  th {
    padding: ${theme.spacing.md};
    text-align: left;
    color: ${theme.colors.textSecondary};
    font-size: ${theme.typography.fontSize.sm};
    font-weight: ${theme.typography.fontWeight.semibold};
    text-transform: uppercase;
    border-bottom: 2px solid ${theme.colors.border};
  }

  td {
    padding: ${theme.spacing.md};
    color: ${theme.colors.textPrimary};
    font-size: ${theme.typography.fontSize.sm};
    border-bottom: 1px solid ${theme.colors.border};
  }

  tbody tr:hover {
    background: ${theme.colors.background};
  }
`;

const StatusBadge = styled.span`
  display: inline-block;
  padding: ${theme.spacing.xs} ${theme.spacing.md};
  border-radius: ${theme.borderRadius.full};
  font-size: ${theme.typography.fontSize.xs};
  font-weight: ${theme.typography.fontWeight.semibold};
  text-transform: lowercase;
  background: ${(props) => props.color};
  color: white;
`;

const ActionCell = styled.div`
  display: flex;
  gap: ${theme.spacing.sm};
`;

const EditBtn = styled.button`
  background: none;
  border: none;
  color: ${theme.colors.primary};
  cursor: pointer;
  font-size: 18px;
  padding: ${theme.spacing.xs};
  transition: color 0.2s ease;

  &:hover {
    color: ${theme.colors.primaryDark};
  }
`;

const DeleteBtn = styled.button`
  background: none;
  border: none;
  color: #e74c3c;
  cursor: pointer;
  font-size: 18px;
  padding: ${theme.spacing.xs};
  transition: color 0.2s ease;

  &:hover {
    color: #c0392b;
  }
`;

export default TruckRouteSchedule;