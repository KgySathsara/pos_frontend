import { HashRouter as Router, Routes, Route } from 'react-router-dom';
import Login from './Login';
import POS from './POS';

import { Toaster } from 'react-hot-toast';

import MainLayout from './components/MainLayout';
import Dashboard from './features/dashboard/Dashboard';
import Products from './features/catalog/Products';
import Inventory from './features/inventory/Inventory';
import Customers from './features/customers/Customers';
import Orders from './features/sales/Orders';
import Settings from './features/settings/Settings';
import Accounting from './features/accounting/Accounting';
import HR from './features/hr/HR';

function App() {
  return (
    <>
      <Router>
        <Routes>
          <Route path="/" element={<Login />} />
          <Route path="/pos" element={<POS />} />
          
          {/* Admin Routes with Layout */}
          <Route path="/app" element={<MainLayout />}>
            <Route index element={<Dashboard />} />
            <Route path="products" element={<Products />} />
            <Route path="inventory" element={<Inventory />} />
            <Route path="customers" element={<Customers />} />
            <Route path="orders" element={<Orders />} />
            <Route path="accounting" element={<Accounting />} />
            <Route path="hr" element={<HR />} />
            <Route path="settings" element={<Settings />} />
          </Route>
        </Routes>
      </Router>
      <Toaster position="top-right" />
    </>
  );
}

export default App;
