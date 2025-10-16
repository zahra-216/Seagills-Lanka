// frontend/src/Component/orders/VerifyOrdersHeader.jsx
import React from "react";
import styled from "styled-components";
import { useNavigate } from "react-router-dom";
import { FaTruck, FaArrowLeft } from "react-icons/fa";
import theme from "../../styles/theme";

const VerifyOrdersHeader = ({ username }) => {
  const navigate = useNavigate();

  return (
    <Header>
      <LogoSection onClick={() => navigate("/coordinator-dashboard")}>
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
          <UserName>{username}</UserName>
          <UserRole>Coordinator</UserRole>
        </UserInfo>
        <BackButton onClick={() => navigate("/coordinator-dashboard")}>
          <FaArrowLeft /> Back
        </BackButton>
      </UserSection>
    </Header>
  );
};

export default VerifyOrdersHeader;

// Styled Components
const Header = styled.header`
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
  font-size: ${theme.typography.fontSize.base};
`;

const UserRole = styled.div`
  color: rgba(255, 255, 255, 0.85);
  font-size: ${theme.typography.fontSize.sm};
`;

const BackButton = styled.button`
  background: ${theme.colors.white};
  color: ${theme.colors.primary};
  border: none;
  padding: ${theme.spacing.sm} ${theme.spacing.lg};
  border-radius: ${theme.borderRadius.md};
  font-weight: ${theme.typography.fontWeight.semibold};
  cursor: pointer;
  transition: all ${theme.transitions.normal};
  display: flex;
  align-items: center;
  gap: ${theme.spacing.sm};

  &:hover {
    transform: translateY(-2px);
    box-shadow: 0 4px 12px ${theme.colors.shadowMedium};
  }
`;
