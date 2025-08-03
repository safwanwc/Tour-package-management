import { useMutation, useQueryClient } from "@tanstack/react-query";
import { appAuthConfig } from "../../../apiConfig";

const useDeleteCity = (onSuccess = () => {}, onError = () => {}) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (cityId) => {
      const response = await appAuthConfig.delete(
        `/general/cities/${cityId}/delete/`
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

export default useDeleteCity;
