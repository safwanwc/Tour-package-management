import { useQuery } from "@tanstack/react-query";
import { appAuthConfig } from "../../../apiConfig";

const useGetCities = (params = {}) => {
  return useQuery({
    queryKey: ["cities", ...Object.values(params)],
    queryFn: async () => {
      const response = await appAuthConfig.get("/general/cities/", { params });
      return response.data;
    },
  });
};

export default useGetCities;
