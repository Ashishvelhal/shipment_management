import axiosInstance from "../Common/axiosConfig";

export const getAllOrders = (role, email) => {
  return axiosInstance.get(`/getAllOrders`, {
    params: { role, email },
  });
};

export const addOrder = (role, email, order) => {
  return axiosInstance.post(`/addOrder`, order, {
    params: { role, email },
  });
};

export const updateOrder = (id, role, email, order) => {
  return axiosInstance.put(`/updateOrder/${id}`, order, {
    params: { role, email },
  });
};

export const deleteOrder = (id, role, email) => {
  return axiosInstance.delete(`/deleteOrder/${id}`, {
    params: { role, email },
  });
};
