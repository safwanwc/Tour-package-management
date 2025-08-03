import { useQuery } from "@tanstack/react-query";
import { appAuthConfig } from "../../../apiConfig";

const useTourPackages = (params = {}) => {
  return useQuery({
    queryKey: ["tour-packages", ...Object.values(params)],
    queryFn: async () => {
      const response = await appAuthConfig.get("/packages/", { params });
      return response.data;
    },
  });
};

export default useTourPackages;
