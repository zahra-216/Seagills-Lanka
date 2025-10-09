import React from 'react';
import NavBar from '../NavBar/NavBar';
import Footer from '../Footer/Footer';

const Layout = ({ children }) => (
  <div>
    <NavBar />
    <main>{children}</main>
    <Footer />
  </div>
);

export default Layout;
