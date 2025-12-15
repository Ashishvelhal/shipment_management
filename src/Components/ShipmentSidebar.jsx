// For Build file



// import { NavLink, Outlet, useLocation } from "react-router-dom";
// import { Box, Button, Stack, Paper } from "@mui/material";

// const navItems = [
//   { label: "Dashboard", to: "/superadminclient/layout/shipment" },
//   { label: "Shipment Report", to: "/superadminclient/layout/shipment/shipment-report" },
//   { label: " Order Management", to: "/superadminclient/layout/shipment/order-management" },
//     { label: " Transport Report", to: "/superadminclient/layout/shipment/transport-Report" },
// //  { label: "ClassRoom", to: "/superadminclient/layout/shipment/add-Class" },
// //  { label: "Attendance", to: "/superadminclient/layout/shipment/attendance" },
//   { label: "Settings", to: "/superadminclient/layout/shipment/shipment-Setting" },
// ];

// const AdmissionSidebar = () => {
//   const location = useLocation();

//   return (
//     <Box>
//       <Paper
//         elevation={3}
//         sx={{
//           display: "flex",
//           justifyContent: "space-between",
//           marginBottom: "5px",
//           backgroundColor: "#2980B9",
//           padding: "8px",
//           borderRadius: "30px",
//           boxShadow: "0px 2px 5px rgba(0, 0, 0, 0.1)",
//         }}
//       >
//         <Stack
//           direction="row"
//           spacing={2}
//           sx={{
//             justifyContent: "space-evenly",
//             width: "100%",
//           }}
//         >
//           {navItems.map((item, index) => {
//             const isActive = location.pathname === item.to;

//             return (
//               <NavLink
//                 key={index}
//                 to={item.to}
//                 style={{ textDecoration: "none", flex: 1 }}
//               >
//                 <Button
//                   fullWidth
//                   sx={{
//                     padding: "4px 10px",
//                     fontSize: "12px",
//                     fontWeight: isActive ? "bold" : "normal",
//                     textAlign: "center",
//                     color: isActive ? "black" : "white",
//                     backgroundColor: isActive ? "white" : "transparent",
//                     borderRadius: "30px",
//                     textTransform: "none",
//                     cursor: "pointer",
//                     boxShadow: isActive
//                       ? "0px 4px 8px rgba(0, 0, 0, 0.2)"
//                       : "none",
//                     transition: "background-color 0.3s ease, color 0.3s ease",
//                     "&:hover": {
//                       backgroundColor: isActive ? "#f5f5f5" : "#1f618d",
//                     },
//                   }}
//                 >
//                   {item.label}
//                 </Button>
//               </NavLink>
//             );
//           })}
//         </Stack>
//       </Paper>

//       <Box>
//         <Outlet />
//       </Box>
//     </Box>
//   );
// };

// export default AdmissionSidebar;

// // for Dev file

import { NavLink, Outlet, useLocation } from "react-router-dom";
import { Box, Button, Stack, Paper, useTheme, useMediaQuery } from "@mui/material";

const navItems = [
  { label: "Shipment Dashboard", to: "/" },
  { label: "Shipment Report", to: "/shipment-report" },
  { label: "Order Management", to: "/order-management" },
  { label: "Transport Report", to: "/transport-Report" },
  { label: "Shipment Settings", to: "/shipment-Setting" },
  
];

const ShipmentSidebar = () => {
  const location = useLocation();
  const theme = useTheme();
  const isMobile = useMediaQuery(theme.breakpoints.down("sm"));

  return (
    <Box>
      <Paper
        elevation={3}
        sx={{
          display: "flex",
          justifyContent: "space-between",
          marginBottom: "5px",
          backgroundColor: "#2980B9",
          padding: isMobile ? "4px" : "8px",
          borderRadius: "30px",
          boxShadow: "0px 2px 5px rgba(0, 0, 0, 0.1)",
          overflowX: isMobile ? "auto" : "visible",
        }}
      >
        <Stack
          direction={isMobile ? "column" : "row"}
          spacing={isMobile ? 1 : 2}
          sx={{
            justifyContent: isMobile ? "flex-start" : "space-evenly",
            width: "100%",
            alignItems: isMobile ? "stretch" : "center",
          }}
        >
          {navItems.map((item, index) => {
            const isActive = location.pathname === item.to;

            return (
              <NavLink
                key={index}
                to={item.to}
                style={{
                  textDecoration: "none",
                  flex: 1,
                  minWidth: isMobile ? 180 : undefined,
                  width: isMobile ? "100%" : undefined,
                }}
              >
                <Button
                  fullWidth
                  sx={{
                    padding: isMobile ? "8px 6px" : "4px 10px",
                    fontSize: isMobile ? "14px" : "12px",
                    fontWeight: isActive ? "bold" : "normal",
                    textAlign: "center",
                    color: isActive ? "black" : "white",
                    backgroundColor: isActive ? "white" : "transparent",
                    borderRadius: "30px",
                    textTransform: "none",
                    cursor: "pointer",
                    boxShadow: isActive
                      ? "0px 4px 8px rgba(0, 0, 0, 0.2)"
                      : "none",
                    transition: "background-color 0.3s ease, color 0.3s ease",
                    "&:hover": {
                      backgroundColor: isActive ? "#f5f5f5" : "#1f618d",
                    },
                  }}
                >
                  {item.label}
                </Button>
              </NavLink>
            );
          })}
        </Stack>
      </Paper>

      <Box>
        <Outlet />
      </Box>
    </Box>
  );
};

export default ShipmentSidebar;
