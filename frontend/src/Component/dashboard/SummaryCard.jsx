// src/Component/dashboard/SummaryCard.jsx
import React from "react";
import styled from "styled-components";
import theme from "../../styles/theme";

const SummaryCard = ({ summary }) => {
  return (
    <CardContainer>
      <SectionTitle>Today's Summary</SectionTitle>
      <SummaryGrid>
        <SummaryItem>
          <SummaryValue>
            {summary.completed}/{summary.total}
          </SummaryValue>
          <SummaryLabel>Orders Completed</SummaryLabel>
        </SummaryItem>
        <SummaryDivider />
        <SummaryItem>
          <SummaryValue>
            LKR{" "}
            {summary.revenue.toLocaleString("en-US", {
              minimumFractionDigits: 2,
            })}
          </SummaryValue>
          <SummaryLabel>Total Revenue</SummaryLabel>
        </SummaryItem>
      </SummaryGrid>
    </CardContainer>
  );
};

// Styled Components
const CardContainer = styled.div`
  background: ${theme.colors.white};
  border-radius: ${theme.borderRadius.xl};
  padding: ${theme.spacing.xl};
  box-shadow: 0 2px 8px ${theme.colors.shadow};
`;

const SectionTitle = styled.h3`
  color: ${theme.colors.textPrimary};
  font-size: ${theme.typography.fontSize["2xl"]};
  font-weight: ${theme.typography.fontWeight.semibold};
  margin: 0 0 ${theme.spacing.lg};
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

export default SummaryCard;
