import axiosInstance from "../Common/axiosConfig";

export const addType = (role, email, type) => {
  return axiosInstance.post(`/addType?role=${role}&email=${email}`, type);
};

export const getAllType = (role, email) => {
  return axiosInstance.get(`/getAllType?role=${role}&email=${email}`);
};

export const updateType = (id, role, email, type) => {
  return axiosInstance.put(`/updateType/${id}?role=${role}&email=${email}`, type);
};

export const deleteType = (id, role, email) => {
  return axiosInstance.delete(`/deleteType/${id}?role=${role}&email=${email}`);
};