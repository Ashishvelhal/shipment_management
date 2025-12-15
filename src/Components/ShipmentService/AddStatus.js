import axiosInstance from "../Common/axiosConfig";

export const getAllStatus = (role, email) => {
  return axiosInstance.get(`/getAllStatus?role=${role}&email=${email}`);
};

export const addStatus = (role, email, status) => {
  return axiosInstance.post(`/addStatus?role=${role}&email=${email}`, status);
};

export const updateStatus = (id, role, email, status) => {
  return axiosInstance.put(`/updateStatus/${id}?role=${role}&email=${email}`, status);
};

export const deleteStatus = (id, role, email) => {
  return axiosInstance.delete(`/deleteStatus/${id}?role=${role}&email=${email}`);
};
