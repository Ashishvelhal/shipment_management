import axiosInstance from "../Common/axiosConfig";

export const getBranchAddressByBranchCode = (branchCode) => {
  return axiosInstance.get(`/branchAddressDetailsByBranchCode`, {
    params: { branchCode },
  });
}

export const addForm = (role, email, form) => {
  return axiosInstance.post(`/addForm?role=${role}&email=${email}`, form);
};

export const getFormById = (id, role, email) => {
  return axiosInstance.get(`/getFormById/${id}?role=${role}&email=${email}`);
};

export function updateForm(id, role, email, formData) {
  return axiosInstance.put(`/updateForm/${id}?role=${role}&email=${email}`, formData);
}

export const deleteForm = (id, role, email) => {
  return axiosInstance.delete(`/deleteForm/${id}?role=${role}&email=${email}`);
};

export const getAllForms = (filters, page, size, branchCode, role, email, timeFrame, startDate, endDate) => {
  return axiosInstance.post(`/getAllForms`, filters, {
    params: {
      page,
      size,
      branchCode,
      role,
      email,
      timeFrame,
      ...(startDate && { startDate }),
      ...(endDate && { endDate })
    }
  });
};
