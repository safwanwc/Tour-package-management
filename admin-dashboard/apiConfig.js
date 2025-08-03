import axios from "axios";

export const URI = "http://localhost:8000/api/v1";

const appConfig = axios.create({
  baseURL: URI,
  headers: {
    "Content-Type": "application/json",
  },
});

const appAuthConfig = axios.create({
  baseURL: URI,
  headers: {
    "Content-Type": "application/json",
  },
});

// Request Interceptor
appAuthConfig.interceptors.request.use(
  (request) => {
    try {
      const auth = JSON.parse(localStorage.getItem("auth") || "{}");
      const access = auth?.state?.access_token;

      if (access) {
        request.headers.Authorization = `Bearer ${access}`;
      }
    } catch (err) {
      console.error("Error parsing auth token:", err);
    }

    return request;
  },
  (error) => Promise.reject(error)
);

// Response Interceptor
appAuthConfig.interceptors.response.use(
  (res) => {
    if (res.data?.StatusCode && res.data.StatusCode !== 6000) {
      return Promise.reject(res);
    }
    return res;
  },
  (err) => Promise.reject(err)
);

export { appConfig, appAuthConfig };
