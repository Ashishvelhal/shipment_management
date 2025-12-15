import axiosInstance from "../Common/axiosConfig";

export const addInfo = (role, email, transportInfo) => {
  return axiosInstance.post(`/addInfo`, transportInfo, {
    params: { role, email },
  });
};

export const updateInfo = (id, role, email, transportInfo) => {
  return axiosInstance.put(`/updateInfo/${id}`, transportInfo, {
    params: { role, email },
  });
};

export const deleteInfo = (id, role, email) => {
  return axiosInstance.delete(`/delete/${id}`, {
    params: { role, email },
  });
};

export const getAllInfo = (
  transportInfo,
  page,
  size,
  role,
  email,
  timeFrame,
  startDate,
  endDate
) => {
  return axiosInstance.post(`/getAllInfo`, transportInfo, {
    params: {
      page,
      size,
      role,
      email,
      timeFrame,
      startDate,
      endDate,
    },
  });
};
