import { useMutation, useQueryClient } from "@tanstack/react-query";
import { appAuthConfig } from "../../../apiConfig";

const useDeleteTourPackage = (onSuccess = () => {}, onError = () => {}) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (packageId) => {
      const response = await appAuthConfig.delete(
        `/packages/${packageId}/delete/`
      );
      return response.data;
    },
    onSuccess: () => {
      onSuccess();
      queryClient.invalidateQueries(["tour-packages"]);
    },
    onError,
  });
};

export default useDeleteTourPackage;
