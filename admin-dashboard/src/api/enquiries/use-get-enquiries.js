import { useQuery } from "@tanstack/react-query";
import { appAuthConfig } from "../../../apiConfig";

const useGetEnquiries = (params = {}) => {
  return useQuery({
    queryKey: ["enquiries", ...Object.values(params)],
    queryFn: async () => {
      const response = await appAuthConfig.get("/enquiries/", { params });
      return response.data;
    },
  });
};

export default useGetEnquiries;
