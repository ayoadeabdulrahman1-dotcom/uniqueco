import { useEffect, useState } from "react";
import { Navigate, Outlet } from "react-router";
import { IsAdmin } from "@/lib/auth";

export default function AdminRoute() {
  const [isAdmin, setIsAdmin] = useState(null);

  useEffect(() => {
    let active = true;

    IsAdmin().then((result) => {
      if (active) setIsAdmin(result);
    });

    return () => {
      active = false;
    };
  }, []);

  if (isAdmin === null) {
    return (
      <div className="flex min-h-screen items-center justify-center">
        Checking admin access...
      </div>
    );
  }

  if (!isAdmin) {
    return <Navigate to="/signin" replace />;
  }

  return <Outlet />;
}