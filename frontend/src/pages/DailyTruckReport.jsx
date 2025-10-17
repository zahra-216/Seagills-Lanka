import React, { useEffect, useState } from "react";
import styled, { createGlobalStyle } from "styled-components";
import axios from "axios";
import { jsPDF } from "jspdf";
import "jspdf-autotable";
import theme from "../styles/theme";
import { useNavigate } from "react-router-dom";

// Reset html/body margins for this component only
const ResetGlobalStyle = createGlobalStyle`
  html, body {
    margin: 0 !important;
    padding: 0 !important;
    height: 100%;
  }
`;

const DailyTruckReport = () => {
  const navigate = useNavigate();
  const [reportData, setReportData] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);

  // Fetch today's report
  useEffect(() => {
    // Get today's date in Sri Lanka timezone (UTC+5:30)
    const now = new Date();
    const slTime = new Date(now.getTime() + 330 * 60 * 1000); // add 5:30 hours
    const yyyy = slTime.getUTCFullYear();
    const mm = String(slTime.getUTCMonth() + 1).padStart(2, "0");
    const dd = String(slTime.getUTCDate()).padStart(2, "0");
    const slDate = `${yyyy}-${mm}-${dd}`; // YYYY-MM-DD in Sri Lanka time

    console.log("Fetching report for date:", slDate);

    const fetchReport = async () => {
      try {
        setLoading(true);
        console.log(`Making request to: http://localhost:5000/api/reports/daily/${slDate}`);
        const res = await axios.get(
          `http://localhost:5000/api/reports/daily/${slDate}`
        );
        console.log("API Response:", res.data);
        if (res.data.success) {
          console.log("Report data:", res.data.report);
          setReportData(res.data.report);
          setError(null);
        }
      } catch (err) {
        console.error("Failed to fetch report:", err);
        setError(`Failed to fetch report data: ${err.message}`);
        setReportData([]);
      } finally {
        setLoading(false);
      }
    };

    fetchReport();
  }, []);

  // Replace ONLY the downloadPDF function in DailyTruckReport.jsx with this:

const downloadPDF = () => {
  try {
    // Import autoTable plugin
    const autoTable = require('jspdf-autotable').default;
    
    const doc = new jsPDF();
    
    // Apply the plugin
    autoTable(doc, {
      head: [
        [
          "Truck Number",
          "Plate No",
          "Colour",
          "Status",
          "Route",
          "Start Time",
          "Trip Status",
        ]
      ],
      body: reportData.map((truck) => [
        truck.truckNumber || "-",
        truck.plateNo || "-",
        truck.colour || "-",
        truck.status || "-",
        truck.route ? truck.route.replace(/→/g, "->") : "-",
        truck.startTime || "-",
        truck.tripStatus || "-",
      ]),
      startY: 30,
      styles: {
        font: "helvetica",
        fontSize: 10,
      },
      headStyles: {
        fillColor: [41, 128, 185],
        textColor: 255,
        fontStyle: "bold",
      },
    });

    // Add header
    doc.setFontSize(18);
    doc.text("Seagills Lanka - Daily Truck Report", 14, 15);

    // Date in top-right
    const dateStr = new Date().toLocaleDateString();
    doc.setFontSize(10);
    doc.text(`Date: ${dateStr}`, 180, 10, { align: "right" });

    doc.save(`SeagillsLanka_DailyTruckReport_${dateStr}.pdf`);
    console.log("PDF generated successfully");
  } catch (err) {
    console.error("PDF download error:", err);
    alert("Error generating PDF: " + err.message);
  }
};

  return (
    <>
      <ResetGlobalStyle />
      <PageContainer>
        <Header>
          <Title>Daily Truck Assignment Report</Title>
          <BackButton onClick={() => navigate("/admin-reports")}>
            Back
          </BackButton>
        </Header>

        <Content>
          {loading && <LoadingMessage>Loading report data...</LoadingMessage>}
          {error && <ErrorMessage>{error}</ErrorMessage>}

          {!loading && (
            <>
              <TableContainer>
                <Table>
                  <thead>
                    <tr>
                      <th>Truck Number</th>
                      <th>Plate No</th>
                      <th>Colour</th>
                      <th>Status</th>
                      <th>Route</th>
                      <th>Start Time</th>
                      <th>Trip Status</th>
                    </tr>
                  </thead>
                  <tbody>
                    {reportData.length > 0 ? (
                      reportData.map((truck, idx) => (
                        <tr key={idx}>
                          <td>{truck.truckNumber}</td>
                          <td>{truck.plateNo}</td>
                          <td>{truck.colour}</td>
                          <td>{truck.status}</td>
                          <td>{truck.route}</td>
                          <td>{truck.startTime || "-"}</td>
                          <td>{truck.tripStatus}</td>
                        </tr>
                      ))
                    ) : (
                      <tr>
                        <td colSpan="7">No trucks assigned for today</td>
                      </tr>
                    )}
                  </tbody>
                </Table>
              </TableContainer>

              {reportData.length > 0 && (
                <DownloadButton onClick={downloadPDF}>
                  Download as PDF
                </DownloadButton>
              )}
            </>
          )}
        </Content>
      </PageContainer>
    </>
  );
};

// Styled Components
const PageContainer = styled.div`
  min-height: 100vh;
  background: ${theme.colors.background};
  font-family: ${theme.typography.fontFamily};
  margin: 0;
  padding: 0;
`;

const Header = styled.div`
  display: flex;
  justify-content: space-between;
  align-items: center;
  padding: ${theme.spacing.lg} ${theme.spacing.xl};
  background: ${theme.colors.primary};
  color: white;
  margin: 0;
`;

const Title = styled.h2`
  font-size: ${theme.typography.fontSize["2xl"]};
  margin: 0;
`;

const BackButton = styled.button`
  background: white;
  color: ${theme.colors.primary};
  border: none;
  padding: ${theme.spacing.sm} ${theme.spacing.md};
  border-radius: ${theme.borderRadius.md};
  cursor: pointer;

  &:hover {
    opacity: 0.9;
  }
`;

const Content = styled.div`
  max-width: 1200px;
  margin: 0 auto;
  padding: ${theme.spacing.xl};
  display: flex;
  flex-direction: column;
  gap: ${theme.spacing.lg};
`;

const LoadingMessage = styled.div`
  text-align: center;
  padding: ${theme.spacing.xl};
  font-size: ${theme.typography.fontSize.md};
  color: ${theme.colors.text};
`;

const ErrorMessage = styled.div`
  background: #fee;
  border: 1px solid #fcc;
  color: #c33;
  padding: ${theme.spacing.md};
  border-radius: ${theme.borderRadius.md};
  text-align: center;
`;

const TableContainer = styled.div`
  overflow-x: auto;
`;

const Table = styled.table`
  width: 100%;
  border-collapse: collapse;
  background: white;
  border: 1px solid ${theme.colors.border};

  th,
  td {
    padding: ${theme.spacing.sm};
    text-align: left;
    border: 1px solid ${theme.colors.border};
    font-size: ${theme.typography.fontSize.sm};
  }

  th {
    background: ${theme.colors.primary};
    color: white;
    font-weight: bold;
  }

  tbody tr:hover {
    background: #f5f5f5;
  }
`;

const DownloadButton = styled.button`
  align-self: flex-end;
  background: ${theme.colors.primary};
  color: white;
  border: none;
  padding: ${theme.spacing.sm} ${theme.spacing.md};
  border-radius: ${theme.borderRadius.md};
  cursor: pointer;
  font-weight: ${theme.typography.fontWeight.semibold};

  &:hover {
    background: ${theme.colors.primaryDark};
  }

  &:active {
    transform: scale(0.98);
  }
`;

export default DailyTruckReport;