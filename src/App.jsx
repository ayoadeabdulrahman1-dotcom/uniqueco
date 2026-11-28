import { useEffect } from "react";
import { RouterProvider } from "react-router";
import router from "@/App/router.jsx";
import WishlistSync from "@/components/shared/WishlistSync";
import useAuth from "@/stores/authStore";

export default function App() {
  const fetchCurrentUser = useAuth((state) => state.fetchCurrentUser);

  useEffect(() => {
    fetchCurrentUser();
  }, [fetchCurrentUser]);

  return (
    <>
      <WishlistSync />
      <RouterProvider router={router} />
    </>
  );
}