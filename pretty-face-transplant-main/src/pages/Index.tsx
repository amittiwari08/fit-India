// Index simply redirects into the dashboard. The real content lives in routed pages.
import { Navigate } from "react-router-dom";

const Index = () => <Navigate to="/" replace />;
export default Index;
