import { useMutation, useQueryClient } from "@tanstack/react-query";
import { appAuthConfig } from "../../../apiConfig";

const useCreateCity = (onSuccess = () => {}, onError = () => {}) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data) => {
      const response = await appAuthConfig.post(
        "/general/cities/create/",
        data
      );
      return response.data;
    },
    onSuccess: () => {
      onSuccess();
      queryClient.invalidateQueries(["cities"]);
    },
    onError,
  });
};

export default useCreateCity;
