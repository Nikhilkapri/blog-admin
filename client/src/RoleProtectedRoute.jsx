// import React from "react";
// import { Navigate } from "react-router-dom";

// export default function RoleProtectedRoute({
//   children,
//   allowedRoles,
// }) {
//   const token = localStorage.getItem("token");
//   const role = localStorage.getItem("role");

//   if (!token) {
//     return <Navigate to="/" replace />;
//   }

//   if (!allowedRoles.includes(role)) {
//     return <Navigate to="/admin/dashboard" replace />;
//   }

//   return children;
// }