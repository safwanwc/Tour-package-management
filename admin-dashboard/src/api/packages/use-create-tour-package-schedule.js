import { useMutation, useQueryClient } from "@tanstack/react-query";
import { appAuthConfig } from "../../../apiConfig";

const useCreateTourPackageSchedule = (
  onSuccess = () => {},
  onError = () => {}
) => {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: async (data) => {
      const response = await appAuthConfig.post(
        "/packages/schedules/create/",
        data,
        {
          headers: {
            "Content-Type": "multipart/form-data",
          },
        }
      );
      return response.data;
    },
    onSuccess: () => {
      onSuccess();
      queryClient.invalidateQueries(["tour-package-schedules"]);
    },
    onError,
  });
};

export default useCreateTourPackageSchedule;
