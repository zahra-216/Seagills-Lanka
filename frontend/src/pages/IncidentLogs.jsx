import React, { useState, useEffect } from "react";
import styled from "styled-components";
import {
  FaChevronDown,
  FaChevronUp,
  FaCalendarAlt,
  FaFilter,
} from "react-icons/fa";
import theme from "../styles/theme";
import { incidentAPI } from "../services/api";

const AdminIncidentLogs = () => {
  const [loading, setLoading] = useState(false);
  const [incidents, setIncidents] = useState([]);
  const [expandedIncidentId, setExpandedIncidentId] = useState(null);
  const [selectedDate, setSelectedDate] = useState(
    new Date().toISOString().split("T")[0]
  );
  const [selectedSeverity, setSelectedSeverity] = useState("all");
  const [selectedType, setSelectedType] = useState("all");
  const [error, setError] = useState(null);

  useEffect(() => {
    document.body.style.paddingTop = "0";
    return () => {
      document.body.style.paddingTop = "80px";
    };
  }, []);

  useEffect(() => {
    fetchIncidents();
  }, [selectedDate, selectedSeverity, selectedType]);

  const fetchIncidents = async () => {
    setLoading(true);
    setError(null);
    try {
      const params = { date: selectedDate };
      if (selectedSeverity !== "all") params.severity = selectedSeverity;
      if (selectedType !== "all") params.incidentType = selectedType;

      const response = await incidentAPI.getAllIncidents(params);
      setIncidents(response.data.incidents || []);
    } catch (err) {
      console.error("Error fetching incidents:", err);
      setError("Failed to load incidents. Please try again.");
      setIncidents([]);
    } finally {
      setLoading(false);
    }
  };

  const getMaxDate = () => {
    return new Date().toISOString().split("T")[0];
  };

  const getSeverityColor = (severity) => {
    const severityMap = {
      low: "#4CAF50",
      medium: theme.colors.warning,
      high: "#FF6F00",
      critical: theme.colors.error,
    };
    return severityMap[severity] || theme.colors.textSecondary;
  };

  const getIncidentTypeLabel = (type) => {
    const typeMap = {
      breakdown: "Breakdown",
      delay: "Delay",
      accident: "Accident",
      other: "Other",
    };
    return typeMap[type] || type;
  };

  const formatDate = (dateString) => {
    return new Date(dateString).toLocaleDateString("en-US", {
      year: "numeric",
      month: "short",
      day: "numeric",
    });
  };

  const formatTime = (timeString) => {
    return new Date(timeString).toLocaleTimeString("en-US", {
      hour: "2-digit",
      minute: "2-digit",
    });
  };

  const toggleDetailsExpand = (incidentId) => {
    setExpandedIncidentId(
      expandedIncidentId === incidentId ? null : incidentId
    );
  };

  const filteredIncidents = incidents.filter((incident) => {
    if (selectedSeverity !== "all" && incident.severity !== selectedSeverity)
      return false;
    if (selectedType !== "all" && incident.incidentType !== selectedType)
      return false;
    return true;
  });

  return (
    <PageContainer>
      <CustomHeader>
        <LogoSection>
          <Logo>📦</Logo>
          <BrandInfo>
            <BrandName>Seagills Lanka</BrandName>
            <BrandTagline>Incident Management</BrandTagline>
          </BrandInfo>
        </LogoSection>
      </CustomHeader>

      <MainContent>
        <PageHeader>
          <div>
            <PageTitle>Incident Logs</PageTitle>
            <PageSubtitle>View and manage all incident reports</PageSubtitle>
          </div>
        </PageHeader>

        <FiltersSection>
          <FilterGroup>
            <FilterLabel>
              <FaCalendarAlt /> Date
            </FilterLabel>
            <DateInput
              type="date"
              value={selectedDate}
              onChange={(e) => setSelectedDate(e.target.value)}
              max={getMaxDate()}
            />
          </FilterGroup>

          <FilterGroup>
            <FilterLabel>
              <FaFilter /> Severity
            </FilterLabel>
            <SeveritySelect
              value={selectedSeverity}
              onChange={(e) => setSelectedSeverity(e.target.value)}
            >
              <option value="all">All Severity</option>
              <option value="low">Low</option>
              <option value="medium">Medium</option>
              <option value="high">High</option>
              <option value="critical">Critical</option>
            </SeveritySelect>
          </FilterGroup>

          <FilterGroup>
            <FilterLabel>
              <FaFilter /> Type
            </FilterLabel>
            <TypeSelect
              value={selectedType}
              onChange={(e) => setSelectedType(e.target.value)}
            >
              <option value="all">All Types</option>
              <option value="breakdown">Breakdown</option>
              <option value="delay">Delay</option>
              <option value="accident">Accident</option>
              <option value="other">Other</option>
            </TypeSelect>
          </FilterGroup>

          <ResultsCount>
            {filteredIncidents.length} incident(s) found
          </ResultsCount>
        </FiltersSection>

        {error && <ErrorMessage>{error}</ErrorMessage>}

        {loading ? (
          <LoadingText>Loading incidents...</LoadingText>
        ) : filteredIncidents.length === 0 ? (
          <EmptyState>
            <EmptyText>No incidents found for the selected filters</EmptyText>
          </EmptyState>
        ) : (
          <IncidentsContainer>
            {filteredIncidents.map((incident) => (
              <IncidentCard key={incident._id}>
                <CardHeader>
                  <IncidentInfo>
                    <IncidentId>
                      #{incident._id.slice(-6).toUpperCase()}
                    </IncidentId>
                    <IncidentType>
                      {getIncidentTypeLabel(incident.incidentType)}
                    </IncidentType>
                  </IncidentInfo>
                  <SeverityBadge severity={incident.severity}>
                    {incident.severity.toUpperCase()}
                  </SeverityBadge>
                </CardHeader>

                <CardContent>
                  <InfoRow>
                    <InfoLabel>Truck:</InfoLabel>
                    <InfoValue>{incident.truckID?.plateNo}</InfoValue>
                  </InfoRow>

                  <InfoRow>
                    <InfoLabel>Coordinator:</InfoLabel>
                    <InfoValue>
                      {incident.coordinatorID?.firstName}{" "}
                      {incident.coordinatorID?.lastName}
                    </InfoValue>
                  </InfoRow>

                  <InfoRow>
                    <InfoLabel>Location:</InfoLabel>
                    <InfoValue>{incident.location}</InfoValue>
                  </InfoRow>

                  <InfoRow>
                    <InfoLabel>Time:</InfoLabel>
                    <InfoValue>{formatTime(incident.incidentTime)}</InfoValue>
                  </InfoRow>

                  <DescriptionRow>
                    <InfoLabel>Description:</InfoLabel>
                    <DescriptionText>{incident.description}</DescriptionText>
                  </DescriptionRow>

                  {incident.durationInMinutes && (
                    <InfoRow>
                      <InfoLabel>Duration:</InfoLabel>
                      <InfoValue>
                        {incident.durationInMinutes} minutes
                      </InfoValue>
                    </InfoRow>
                  )}
                </CardContent>

                <DetailsToggle
                  onClick={() => toggleDetailsExpand(incident._id)}
                >
                  {expandedIncidentId === incident._id ? (
                    <>
                      <FaChevronUp /> Hide Details
                    </>
                  ) : (
                    <>
                      <FaChevronDown /> Show Details
                    </>
                  )}
                </DetailsToggle>

                {expandedIncidentId === incident._id && (
                  <DetailsSection>
                    {incident.cause && (
                      <DetailRow>
                        <DetailLabel>Cause:</DetailLabel>
                        <DetailValue>{incident.cause}</DetailValue>
                      </DetailRow>
                    )}

                    {incident.resolutionAction && (
                      <DetailRow>
                        <DetailLabel>Resolution Action:</DetailLabel>
                        <DetailValue>{incident.resolutionAction}</DetailValue>
                      </DetailRow>
                    )}

                    {incident.resolvedAt && (
                      <DetailRow>
                        <DetailLabel>Resolved At:</DetailLabel>
                        <DetailValue>
                          {formatDate(incident.resolvedAt)}
                        </DetailValue>
                      </DetailRow>
                    )}

                    {incident.adminNotes && (
                      <DetailRow>
                        <DetailLabel>Admin Notes:</DetailLabel>
                        <DetailValue>{incident.adminNotes}</DetailValue>
                      </DetailRow>
                    )}
                  </DetailsSection>
                )}
              </IncidentCard>
            ))}
          </IncidentsContainer>
        )}
      </MainContent>
    </PageContainer>
  );
};

// Styled Components
const PageContainer = styled.div`
  min-height: 100vh;
  background: ${theme.colors.background};
  font-family: ${theme.typography.fontFamily};
`;

const CustomHeader = styled.header`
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

const MainContent = styled.main`
  max-width: 1400px;
  margin: 0 auto;
  padding: ${theme.spacing.xl};
`;

const PageHeader = styled.div`
  margin-bottom: ${theme.spacing.xl};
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

const FiltersSection = styled.div`
  background: ${theme.colors.white};
  border-radius: ${theme.borderRadius.xl};
  padding: ${theme.spacing.lg};
  margin-bottom: ${theme.spacing.xl};
  box-shadow: 0 2px 8px ${theme.colors.shadow};
  display: flex;
  gap: ${theme.spacing.lg};
  flex-wrap: wrap;
  align-items: flex-end;

  @media (max-width: 768px) {
    flex-direction: column;
    align-items: stretch;
  }
`;

const FilterGroup = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${theme.spacing.sm};
`;

const FilterLabel = styled.label`
  color: ${theme.colors.textPrimary};
  font-weight: ${theme.typography.fontWeight.semibold};
  font-size: ${theme.typography.fontSize.sm};
  display: flex;
  align-items: center;
  gap: ${theme.spacing.sm};
`;

const DateInput = styled.input`
  padding: ${theme.spacing.sm} ${theme.spacing.md};
  border: 1px solid ${theme.colors.border};
  border-radius: ${theme.borderRadius.md};
  font-size: ${theme.typography.fontSize.base};
  font-family: ${theme.typography.fontFamily};
  cursor: pointer;
  transition: all ${theme.transitions.normal};
  min-width: 140px;
  background: ${theme.colors.white};

  &:hover {
    border-color: ${theme.colors.primary};
  }

  &:focus {
    outline: none;
    border-color: ${theme.colors.primary};
    box-shadow: 0 0 0 3px rgba(55, 186, 190, 0.1);
  }
`;

const BaseSelect = styled.select`
  padding: ${theme.spacing.sm} ${theme.spacing.md};
  border: 1px solid ${theme.colors.border};
  border-radius: ${theme.borderRadius.md};
  font-size: ${theme.typography.fontSize.base};
  font-family: ${theme.typography.fontFamily};
  cursor: pointer;
  background: ${theme.colors.white};
  transition: all ${theme.transitions.normal};
  min-width: 140px;

  &:hover {
    border-color: ${theme.colors.primary};
  }

  &:focus {
    outline: none;
    border-color: ${theme.colors.primary};
    box-shadow: 0 0 0 3px rgba(55, 186, 190, 0.1);
  }
`;

const SeveritySelect = styled(BaseSelect)``;
const TypeSelect = styled(BaseSelect)``;

const ResultsCount = styled.div`
  color: ${theme.colors.textSecondary};
  font-size: ${theme.typography.fontSize.sm};
  font-weight: ${theme.typography.fontWeight.medium};
  margin-left: auto;

  @media (max-width: 768px) {
    margin-left: 0;
  }
`;

const ErrorMessage = styled.div`
  background: ${theme.colors.error};
  color: ${theme.colors.white};
  padding: ${theme.spacing.lg};
  border-radius: ${theme.borderRadius.lg};
  margin-bottom: ${theme.spacing.lg};
  font-size: ${theme.typography.fontSize.base};
`;

const IncidentsContainer = styled.div`
  display: grid;
  grid-template-columns: repeat(auto-fill, minmax(350px, 1fr));
  gap: ${theme.spacing.lg};
`;

const IncidentCard = styled.div`
  background: ${theme.colors.white};
  border-radius: ${theme.borderRadius.xl};
  box-shadow: 0 2px 8px ${theme.colors.shadow};
  overflow: hidden;
  transition: all ${theme.transitions.normal};

  &:hover {
    transform: translateY(-4px);
    box-shadow: 0 8px 24px ${theme.colors.shadowMedium};
  }
`;

const CardHeader = styled.div`
  background: linear-gradient(
    135deg,
    ${theme.colors.primary} 0%,
    ${theme.colors.primaryDark} 100%
  );
  padding: ${theme.spacing.lg};
  display: flex;
  justify-content: space-between;
  align-items: flex-start;
  gap: ${theme.spacing.md};
`;

const IncidentInfo = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${theme.spacing.xs};
`;

const IncidentId = styled.div`
  color: rgba(255, 255, 255, 0.85);
  font-size: ${theme.typography.fontSize.sm};
  font-weight: ${theme.typography.fontWeight.medium};
`;

const IncidentType = styled.div`
  color: ${theme.colors.white};
  font-size: ${theme.typography.fontSize.lg};
  font-weight: ${theme.typography.fontWeight.bold};
`;

const SeverityBadge = styled.div`
  background: ${(props) => getSeverityColor(props.severity)};
  color: ${theme.colors.white};
  padding: ${theme.spacing.xs} ${theme.spacing.md};
  border-radius: ${theme.borderRadius.md};
  font-size: ${theme.typography.fontSize.xs};
  font-weight: ${theme.typography.fontWeight.bold};
  white-space: nowrap;
`;

const CardContent = styled.div`
  padding: ${theme.spacing.lg};
  display: flex;
  flex-direction: column;
  gap: ${theme.spacing.md};
  border-bottom: 1px solid ${theme.colors.border};
`;

const InfoRow = styled.div`
  display: flex;
  justify-content: space-between;
  gap: ${theme.spacing.md};
  flex-wrap: wrap;
`;

const InfoLabel = styled.span`
  color: ${theme.colors.textSecondary};
  font-size: ${theme.typography.fontSize.sm};
  font-weight: ${theme.typography.fontWeight.medium};
`;

const InfoValue = styled.span`
  color: ${theme.colors.textPrimary};
  font-size: ${theme.typography.fontSize.sm};
  font-weight: ${theme.typography.fontWeight.semibold};
  text-align: right;
  flex: 1;
`;

const DescriptionRow = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${theme.spacing.sm};
`;

const DescriptionText = styled.p`
  color: ${theme.colors.textPrimary};
  font-size: ${theme.typography.fontSize.sm};
  margin: 0;
  padding: ${theme.spacing.md};
  background: ${theme.colors.backgroundDark};
  border-radius: ${theme.borderRadius.md};
  line-height: 1.5;
`;

const DetailsToggle = styled.button`
  width: 100%;
  background: ${theme.colors.backgroundDark};
  color: ${theme.colors.textPrimary};
  border: none;
  padding: ${theme.spacing.md};
  font-size: ${theme.typography.fontSize.sm};
  font-weight: ${theme.typography.fontWeight.semibold};
  cursor: pointer;
  display: flex;
  align-items: center;
  justify-content: center;
  gap: ${theme.spacing.sm};
  transition: all ${theme.transitions.normal};

  &:hover {
    background: ${theme.colors.border};
  }
`;

const DetailsSection = styled.div`
  padding: ${theme.spacing.lg};
  background: ${theme.colors.backgroundDark};
  display: flex;
  flex-direction: column;
  gap: ${theme.spacing.md};
  border-left: 4px solid ${theme.colors.secondary};
`;

const DetailRow = styled.div`
  display: flex;
  flex-direction: column;
  gap: ${theme.spacing.sm};
`;

const DetailLabel = styled.span`
  color: ${theme.colors.textSecondary};
  font-size: ${theme.typography.fontSize.sm};
  font-weight: ${theme.typography.fontWeight.semibold};
`;

const DetailValue = styled.p`
  color: ${theme.colors.textPrimary};
  font-size: ${theme.typography.fontSize.sm};
  margin: 0;
  padding: ${theme.spacing.md};
  background: ${theme.colors.white};
  border-radius: ${theme.borderRadius.md};
  line-height: 1.5;
`;

const LoadingText = styled.p`
  color: ${theme.colors.textSecondary};
  text-align: center;
  padding: ${theme.spacing.xl};
  font-size: ${theme.typography.fontSize.base};
`;

const EmptyState = styled.div`
  background: ${theme.colors.white};
  border-radius: ${theme.borderRadius.xl};
  padding: ${theme.spacing.xxl};
  text-align: center;
  box-shadow: 0 2px 8px ${theme.colors.shadow};
`;

const EmptyText = styled.p`
  color: ${theme.colors.textSecondary};
  font-size: ${theme.typography.fontSize.base};
`;

const getSeverityColor = (severity) => {
  const severityMap = {
    low: "#4CAF50",
    medium: theme.colors.warning,
    high: "#FF6F00",
    critical: theme.colors.error,
  };
  return severityMap[severity] || theme.colors.textSecondary;
};

export default AdminIncidentLogs;
