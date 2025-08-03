import { useMutation, useQueryClient } from "@tanstack/react-query";
import { appAuthConfig } from "../../../apiConfig";

const useDeleteTourPackageSchedule = (
  onSuccess = () => {},
  onError = () => {}
) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (packageId) => {
      const response = await appAuthConfig.delete(
        `/packages/schedules/${packageId}/delete/`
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

export default useDeleteTourPackageSchedule;
