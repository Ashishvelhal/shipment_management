import { Suspense, useState } from "react";
import LoadingOverlay from "./Common/LoadingOverlay";

// import icons
import LocalShippingIcon from '@mui/icons-material/LocalShipping';
import BarChartIcon from '@mui/icons-material/BarChart';
import MenuBookIcon from '@mui/icons-material/MenuBook';
import StoreIcon from '@mui/icons-material/Store';
import PersonIcon from '@mui/icons-material/Person';
import EditIcon from '@mui/icons-material/Edit';
import ShoppingCartIcon from '@mui/icons-material/ShoppingCart';

// Import components
import AddProduct from "./ShipmentSetting/AddProduct";
import AddStatus from "./ShipmentSetting/AddStatus";
import AddProductType from "./ShipmentSetting/AddProductType";
import AddVendor from "./ShipmentSetting/AddVendor";
import AddSentBy from "./ShipmentSetting/AddSentBy";
import AddWriter from "./ShipmentSetting/AddWriter";
import OrderBy from "./ShipmentSetting/OrderBy";
import { Box, Paper, Typography } from "@mui/material";

const menuItems = [
  { id: "product", label: "Add Product", icon: <LocalShippingIcon /> },
  { id: "status", label: "Add Status", icon: <BarChartIcon /> },
  { id: "producttype", label: "Add Type", icon: <MenuBookIcon /> },
  { id: "vendor", label: "Add Vendor", icon: <StoreIcon /> },
  { id: "sentby", label: "Add Sent By", icon: <PersonIcon /> },
  { id: "writer", label: "Add Writer", icon: <EditIcon /> },
  { id: "orderby", label: "Order By", icon: <ShoppingCartIcon />},
];

// Sidebar Component
const Sidebar = ({ selectedComponent, onSelect }) => {
  
  const [isCollapsed, setIsCollapsed] = useState(true);

  return (
    <Paper
      elevation={3}
      sx={{
        width: isCollapsed ? 45 : 230,
        padding: 1,
        display: "flex",
        flexDirection: "column",
        borderRadius: 8,
        backgroundColor: "#2980B9",
        transition: "width 0.3s ease",
        height: "100%",
        overflowY: "hidden",
      }}
      onMouseEnter={() => setIsCollapsed(false)}
      onMouseLeave={() => setIsCollapsed(true)}
    >
      {menuItems.map((item) => (
          <Typography
            key={item.id} 
            onClick={() => onSelect(item.id)}
            sx={{
              display: "flex",
              alignItems: "center",
              gap: 1.5,
              padding: "10px",
              cursor: "pointer",
              fontSize: 13,
              color: selectedComponent === item.id ? "black" : "white",
              fontWeight: selectedComponent === item.id ? 600 : 400,
              borderRadius: 16,
              backgroundColor:
                selectedComponent === item.id ? "white" : "transparent",
              boxShadow:
                selectedComponent === item.id
                  ? "0px 4px 10px rgba(0, 0, 0, 0.2)"
                  : "none",
              transition: "all 0.2s ease",
              whiteSpace: "nowrap",
            }}
          >
            {item.icon}
            {!isCollapsed && item.label}
          </Typography>
      ))}
    </Paper>
  );
};

// Main AdmissionSetting Component
const ShipmentSetting = () => {
  const [selectedComponent, setSelectedComponent] = useState("product");

  const renderSelectedComponent = () => {
    const components = {
      product: <AddProduct />,
      status: <AddStatus />,
      producttype: <AddProductType />,
      vendor: <AddVendor />,
      sentby: <AddSentBy />,
      writer: <AddWriter />,
      orderby: <OrderBy />,
    };
    return components[selectedComponent] || null;
  };

  return (
    <Box sx={{ display: "flex", padding: 2, height: "100%" }}>
      <Sidebar
        selectedComponent={selectedComponent}
        onSelect={setSelectedComponent}
      />
      <Box
        sx={{
          flexGrow: 1,
          padding: 2,
          marginLeft: 2,
          border: "1px solid #ddd",
          borderRadius: 2,
          backgroundColor: "#f9f9f9",
          position: "relative",
        }}
      >
        <Suspense fallback={<LoadingOverlay loading={true}/>}>
        {renderSelectedComponent()}
        </Suspense>
      </Box>
    </Box>
  );
};

export default ShipmentSetting;