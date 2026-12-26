import axios from "axios";
// ====================   BASE CONFIGURATION   ==================== 
const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:3500";
console.log("ENV:", import.meta.env.VITE_API_URL);
console.log("BASE_URL:", BASE_URL);

export default axios.create({ 
    baseURL: BASE_URL
});

export const axiosPrivate = axios.create({
    baseURL: BASE_URL,
    headers: {
        'Content-Type': 'application/json'
    },
    withCredentials: true
});
 


// ====================   API CONFIGURATION   ====================
const DASHBOARD_API_URL = import.meta.env.VITE_DASHBOARD_API_URL|| "http://localhost:9091";

if (!DASHBOARD_API_URL) {
  console.warn("VITE_DASHBOARD_API_URL is not configured");
}

export const API_CONFIG = {
  dashboardBaseURL: DASHBOARD_API_URL,
  timeout: 15000,
};