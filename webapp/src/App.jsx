import React from 'react';
import { BrowserRouter, Routes, Route } from 'react-router-dom';
import Layout from './components/Layout';
import Dashboard from './pages/Dashboard';
import Alerts from './pages/Alerts';
import Compliance from './pages/Compliance';
import Contract from './pages/Contract';
import Pipeline from './pages/Pipeline';
import Financial from './pages/Financial';
import Claims from './pages/Claims';
import Knowledge from './pages/Knowledge';
import Rates from './pages/Rates';
import Profile from './pages/Profile';
import Procurement from './pages/Procurement';
import Equipment from './pages/Equipment';
import Labour from './pages/Labour';
import Executive from './pages/Executive';
import Projects from './pages/Projects';
import Predict from './pages/Predict';
import Tender from './pages/Tender';
import TenderDetail from './pages/TenderDetail';
import Bid from './pages/Bid';
import Estimating from './pages/Estimating';
import Methods from './pages/Methods';
import BOQ from './pages/BOQ';
import Settings from './pages/Settings';

import Auth from './pages/Auth';
import { AuthProvider } from './contexts/AuthContext';
import ProtectedRoute from './components/ProtectedRoute';

// Placeholder for other pages
function Placeholder({ title }) {
  return (
    <div className="page active">
      <div className="ph">
        <h1>{title}</h1>
        <p>This page is currently being converted to React.</p>
      </div>
    </div>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <BrowserRouter>
        <Routes>
          <Route path="/login" element={<Auth />} />
          <Route path="/*" element={
            <ProtectedRoute>
              <Layout>
                <Routes>
                  <Route path="/" element={<Dashboard />} />
                  <Route path="/executive" element={<Executive />} />
                  <Route path="/projects" element={<Projects />} />
                  <Route path="/predict" element={<Predict />} />
                  <Route path="/alerts" element={<Alerts />} />
                  <Route path="/tender" element={<Tender />} />
                  <Route path="/tender/:id" element={<TenderDetail />} />
                  <Route path="/compliance" element={<Compliance />} />
                  <Route path="/bid" element={<Bid />} />
                  <Route path="/procurement" element={<Procurement />} />
                  <Route path="/estimating" element={<Estimating />} />
                  <Route path="/methods" element={<Methods />} />
                  <Route path="/boq" element={<BOQ />} />
                  <Route path="/contract" element={<Contract />} />
                  <Route path="/pipeline" element={<Pipeline />} />
                  <Route path="/equipment" element={<Equipment />} />
                  <Route path="/labour" element={<Labour />} />
                  <Route path="/financial" element={<Financial />} />
                  <Route path="/claims" element={<Claims />} />
                  <Route path="/knowledge" element={<Knowledge />} />
                  <Route path="/rates" element={<Rates />} />
                  <Route path="/settings" element={<Settings />} />
                  <Route path="/profile" element={<Profile />} />
                </Routes>
              </Layout>
            </ProtectedRoute>
          } />
        </Routes>
      </BrowserRouter>
    </AuthProvider>
  );
}
