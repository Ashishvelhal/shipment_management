import { Suspense } from "react";
import { Routes, Route } from "react-router-dom";

import theme from "./Components/Common/theme";

import { ThemeProvider } from "@mui/material";
import LoadingOverlay from "./Components/Common/LoadingOverlay";

import ShipmentSidebar from "./Components/ShipmentSidebar";
import ShipmentSetting from "./Components/ShipmentSetting";
import ShipmentDashboard from "./Components/ShipmentDashboard";
import ShipmentReport from "./Components/ShipmentReport/ShipmentReport";
import OrderManagement from "./Components/OrderManagement";
import TransportReport from "./Components/TransportReport";


const App = () => {
  return (
    <ThemeProvider theme={theme}>
      <Suspense fallback={<LoadingOverlay />}>
    <Routes>
      <Route path="/" element={<ShipmentSidebar />}>
        <Route index element={<ShipmentDashboard />} />
        <Route path="shipment-report" element={<ShipmentReport />} />
        <Route path="order-management" element={<OrderManagement />} />
        <Route path="transport-Report" element={<TransportReport />} />
        <Route path="shipment-Setting" element={<ShipmentSetting />} />
        
      </Route>
    </Routes>
    </Suspense>
    </ThemeProvider>
  );
};

export default App;
