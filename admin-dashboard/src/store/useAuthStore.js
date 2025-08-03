import { create } from "zustand";
import { persist, createJSONStorage } from "zustand/middleware";

const initialState = {
  name: "",
  username: "",
  access_token: "",
  refresh_token: "",
  user_role: "",
  is_verified: false,
};

const useAuthStore = create(
  persist(
    (set, get) => ({
      ...initialState,
      setIsVerified: (value) => set({ is_verified: value }),
      setLogin: (data) => {
        set({ ...data, is_verified: true });
      },

      logout: () => {
        set({
          access_token: "",
          refresh_token: "",
          user_role: "",
          is_verified: false,
        });
        localStorage.clear();
      },
    }),
    {
      name: "auth",
      storage: createJSONStorage(() => localStorage),
    }
  )
);

export default useAuthStore;
