import { Navigate, useLocation } from "react-router-dom";

export default function LoginRedirect() {
  const { pathname } = useLocation();
  return <Navigate to={`/login?returnTo=${encodeURIComponent(pathname)}`} replace />;
}