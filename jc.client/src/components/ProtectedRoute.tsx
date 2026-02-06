import { type ReactNode, useEffect, useState } from 'react';
import { Navigate } from 'react-router-dom';
import { validateLocalStorageUser } from '../utils/auth';

interface ProtectedRouteProps {
  children: ReactNode;
}

function ProtectedRoute({ children }: ProtectedRouteProps) {
    const [isValidating, setIsValidating] = useState(true);
    const [isValidUser, setIsValidUser] = useState(false);

    useEffect(() => {
        const validateUser = async () => {
            const isValid = await validateLocalStorageUser();
            setIsValidUser(isValid);
            setIsValidating(false);
        };

        validateUser();
    }, []);

    // Show loading state while validating
    if (isValidating) {
        return <div>Loading...</div>;
    }

    if (!isValidUser) {
        return <Navigate to="/login" replace />;
    }

    return <>{children}</>;
}

export default ProtectedRoute;
