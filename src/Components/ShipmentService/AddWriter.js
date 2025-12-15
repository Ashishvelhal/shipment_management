import axiosInstance from "../Common/axiosConfig";

export const getAllWriters = (role, email) => {
  return axiosInstance.get(`/getAllWriter?role=${role}&email=${email}`);
};

export const addWriter = (role, email, writer) => {
  return axiosInstance.post(`/addWriter?role=${role}&email=${email}`, writer);
};

export const updateWriter = (id, role, email, writer) => {
  return axiosInstance.put(`/updateWriter/${id}?role=${role}&email=${email}`, writer);
};

export const deleteWriter = (id, role, email) => {
  return axiosInstance.delete(`/deleteWriter/${id}?role=${role}&email=${email}`);
};