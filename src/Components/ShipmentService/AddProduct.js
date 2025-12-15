import axiosInstance from "../Common/axiosConfig";

export const getAllProducts = (role, email) => {
  return axiosInstance.get(`/getAllProduct?role=${role}&email=${email}`);
};

export const addProduct = (role, email, product) => {
  return axiosInstance.post(`/addProduct?role=${role}&email=${email}`, product);
};

export const updateProduct = (id, role, email, product) => {
  return axiosInstance.put(`/updateProduct/${id}?role=${role}&email=${email}`, product);
};

export const deleteProduct = (id, role, email) => {
  return axiosInstance.delete(`/deleteProduct/${id}?role=${role}&email=${email}`);
};
