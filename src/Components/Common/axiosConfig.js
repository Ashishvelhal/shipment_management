
import axios from "axios";
import Swal from "sweetalert2";

const BASE_URL = "http://localhost:8110"; 
// const BASE_URL = "https://pjsofttech.in:56443";

const axiosInstance = axios.create({
  baseURL: BASE_URL,
});

// Automatically attach token for all requests
axiosInstance.interceptors.request.use((config) => {
const token = sessionStorage.getItem("authToken") || "eyJhbGciOiJIUzI1NiJ9.eyJzdWIiOiJzdGFmZkBnbWFpbC5jb20iLCJpYXQiOjE3NTM3ODM5ODAsImV4cCI6MTc1Mzc4NzU4MH0.TnQ8LDLrVUKDKUWgtkj5REIHTMJ-GDVUVlWIGf2Bm9k";
  //console.log("Token being sent:", token); // Debug the token
  if (token) {
    config.headers.Authorization = `Bearer ${token}`;
  }
  return config;
 },
  (error) => Promise.reject(error)
);

// Response Interceptor: handle expired token
axiosInstance.interceptors.response.use(
  (response) => response,
  (error) => {
    const originalRequest = error.config;

    if (error.response && error.response.status === 401) {
      // Token expired or unauthorized
      Swal.fire({
        icon: "warning",
        title: "Session Expired",
        text: "Please login again.",
        confirmButtonColor: "#3085d6",
      }).then(() => {
        sessionStorage.clear(); // Clear token and other session data
        window.location.href = "/superadminclient"; // Navigate to login
      });
    }

    return Promise.reject(error);
  }
);

export default axiosInstance;