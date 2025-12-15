import axiosInstance from "../Common/axiosConfig";

export const getRevenueCount = (role, email, type, days, countdays) =>
  axiosInstance.post(`/getRevenueCount`, null, {
    params: { role, email, type, days, countdays }
  });

export const getGraphByMonth = (role, email, type, month, year) =>
  axiosInstance.post(`/GraphByMonth`, null, {
    params: { role, email, type, month, year }
  });

export const getGraphByYear = (role, email, type, year) =>
  axiosInstance.post(`/GraphByYear`, null, {
    params: { role, email, type, year }
  });

export const getCompareGraphByYears = (role, email, type, year1, year2) =>
  axiosInstance.post(`/CompareGraphByYears`, null, {
    params: { role, email, type, year1, year2 }
  });

export const getStatus = (role, email) =>
  axiosInstance.get(`/getStatus`, {
    params: { role, email }
  });