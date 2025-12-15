import axiosInstance from "../Common/axiosConfig";

export const getAllSentBy = (role, email) => {
  return axiosInstance.get(`/getAllSentBy?role=${role}&email=${email}`);
};

export const addSentBy = (role, email, sentBy) => {
  return axiosInstance.post(`/addSentBy?role=${role}&email=${email}`, sentBy);
};

export const updateSentBy = (id, role, email, sentBy) => {
  return axiosInstance.put(`/updateSentBy/${id}?role=${role}&email=${email}`, sentBy);
};

export const deleteSentBy = (id, role, email) => {
  return axiosInstance.delete(`/deleteSentBy/${id}?role=${role}&email=${email}`);
};