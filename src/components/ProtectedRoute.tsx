import { Navigate, useLocation } from 'react-router-dom';
import { useAuth } from '@/contexts/AuthContext';
import { useToast } from '@/hooks/use-toast';
import { useEffect } from 'react';

interface ProtectedRouteProps {
    children: React.ReactNode;
    requiredRoles?: string[];
}

const ProtectedRoute = ({ children, requiredRoles }: ProtectedRouteProps) => {
    const { isAuthenticated, hasRole, user } = useAuth();
    const location = useLocation();
    const { toast } = useToast();

    useEffect(() => {
        if (isAuthenticated && requiredRoles && requiredRoles.length > 0) {
            const isAuthorized = requiredRoles.some((role) => hasRole(role));
            if (!isAuthorized) {
                toast({
                    title: 'Access Denied',
                    description: 'You do not have permission to access this page.',
                    variant: 'destructive',
                });
            }
        }
    }, [isAuthenticated, requiredRoles, hasRole, toast, user]);

    if (!isAuthenticated) {
        // Redirect to login but save the current location they were trying to go to
        return <Navigate to="/login" state={{ from: location }} replace />;
    }

    if (requiredRoles && requiredRoles.length > 0) {
        const isAuthorized = requiredRoles.some((role) => hasRole(role));
        if (!isAuthorized) {
            return <Navigate to="/dashboard" replace />;
        }
    }

    return <>{children}</>;
};

export default ProtectedRoute;
