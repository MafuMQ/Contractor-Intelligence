import React from 'react';
import Navigation from './Navigation';
import Sidebar from './Sidebar';

export default function Layout({ children }) {
  return (
    <>
      <Navigation />
      <div className="shell">
        <Sidebar />
        <main className="main">
          {children}
        </main>
      </div>
      
      {/* Mobile nav could go here */}
      <div className="mobile-nav">
        <button className="active"><i className="ti ti-layout-dashboard"></i> Command</button>
        <button><i className="ti ti-target"></i> Bids</button>
        <button><i className="ti ti-building-skyscraper"></i> Projects</button>
        <button><i className="ti ti-coin"></i> Financial</button>
      </div>
    </>
  );
}
