import { type ReactNode } from 'react';
import { Navigate } from 'react-router-dom';

interface ProtectedRouteProps {
  children: ReactNode;
}

function ProtectedRoute({ children }: ProtectedRouteProps) {
    const userStr = localStorage.getItem('user');
    let isValidUser = false;

    if (userStr) {
        try {
            const user = JSON.parse(userStr);
            if (user && user.userID) {
                isValidUser = true;
            }
        } catch {
            // Invalid JSON, isValidUser remains false
        }
    }

    if (!isValidUser) {
        return <Navigate to="/login" replace />;
    }

    return <>{children}</>;
}

export default ProtectedRoute;
