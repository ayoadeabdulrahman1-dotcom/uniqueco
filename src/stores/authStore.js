import { account } from "@/lib/appwrite";
import { GetProfile } from "@/lib/auth";
import { create } from "zustand";
import { createJSONStorage, persist } from "zustand/middleware";

const useAuth = create(
  persist(
    (set) => ({
      isAuthenticated: false,
      loading: true,
      user: null,
      error: null,

      fetchCurrentUser: async () => {
        try {
          const user = await GetProfile();
          if (user) {
            set({ user, isAuthenticated: true, error: null });
          } else {
            set({
              user: null,
              isAuthenticated: false,
              error: "Authentication required",
            });
          }
        } finally {
          set({ loading: false });
        }
      },

      logout: async () => {
        try {
          await account.deleteSession("current");
          set({ user: null, isAuthenticated: false, error: null });
        } catch (error) {
          console.log(error);
          set({ error });
        } finally {
          set({ loading: false });
        }
      },
    }),
    {
      name: "uniqueco-auth",
      storage: createJSONStorage(() => localStorage),
    },
  ),
);

export default useAuth;
