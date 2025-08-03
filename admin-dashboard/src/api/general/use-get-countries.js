import { useQuery } from "@tanstack/react-query";
import { appAuthConfig } from "../../../apiConfig";

const useGetCountries = (params = {}) => {
  return useQuery({
    queryKey: ["countries", ...Object.values(params)],
    queryFn: async () => {
      const response = await appAuthConfig.get("/general/countries/", {
        params,
      });
      return response.data;
    },
  });
};

export default useGetCountries;
