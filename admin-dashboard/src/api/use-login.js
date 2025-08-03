import { useMutation } from "@tanstack/react-query";
import React from "react";
import { appConfig } from "../../apiConfig";

const useLogin = (onSuccess = () => {}, onError = () => {}) => {
  return useMutation({
    mutationFn: async (data) => {
      const response = await appConfig.post("/accounts/admin/login/", data);
      return response.data;
    },
    onSuccess,
    onError,
  });
};

export default useLogin;
