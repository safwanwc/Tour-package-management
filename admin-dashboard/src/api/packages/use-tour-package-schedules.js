import { useQuery } from "@tanstack/react-query";
import { appAuthConfig } from "../../../apiConfig";

const useTourPackageSchedules = (params = {}) => {
  return useQuery({
    queryKey: ["tour-package-schedules", ...Object.values(params)],
    queryFn: async () => {
      const response = await appAuthConfig.get("/packages/schedules/", {
        params,
      });
      return response.data;
    },
  });
};

export default useTourPackageSchedules;
