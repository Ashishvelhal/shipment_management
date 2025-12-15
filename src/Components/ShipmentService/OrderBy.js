import axiosInstance from "../Common/axiosConfig";

export const getAllOrderBy = (role, email) => {
  return axiosInstance.get(`/getAllOrderBy?role=${role}&email=${email}`);
};

export const addOrderBy = (role, email, orderBy) => {
  return axiosInstance.post(`/addOrderBy?role=${role}&email=${email}`, orderBy);
};

export const updateOrderBy = (id, role, email, orderBy) => {
  return axiosInstance.put(`/updateOrderBy/${id}?role=${role}&email=${email}`, orderBy);
};

export const deleteOrderBy = (id, role, email) => {
  return axiosInstance.delete(`/deleteOrderBy/${id}?role=${role}&email=${email}`);
};