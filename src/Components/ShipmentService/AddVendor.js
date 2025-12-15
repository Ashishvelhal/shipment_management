import axiosInstance from "../Common/axiosConfig";

export const addVendor = (role, email, vendor) => {
  return axiosInstance.post(`/addVendor?role=${role}&email=${email}`, vendor);
};

export const getAllVendors = (role, email) => {
  return axiosInstance.get(`/getAllVendor?role=${role}&email=${email}`);
};

export const updateVendor = (id, role, email, vendor) => {
  return axiosInstance.put(`/updateVendor/${id}?role=${role}&email=${email}`, vendor);
};

export const deleteVendor = (id, role, email) => {
  return axiosInstance.delete(`/deleteVendor/${id}?role=${role}&email=${email}`);
};