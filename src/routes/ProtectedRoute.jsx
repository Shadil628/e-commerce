
import React, { useEffect, useState } from "react";
import { useDispatch, useSelector } from "react-redux";
import { Navigate, Outlet } from "react-router-dom";

import { logout } from "../redux/slices/authSlice";
import { getUserById } from "../services/userService";

function ProtectedRoute() {
    const dispatch = useDispatch();

    const user = useSelector(
        (state) => state.auth.user
    );

    const [checking, setChecking] = useState(true);
    const [blocked, setBlocked] = useState(false);

    useEffect(() => {
        if (!user?.id) {
            setChecking(false);
            return;
        }

        let isMounted = true;

        const checkUserStatus = async () => {
            try {
                const latestUser = await getUserById(user.id);

                if (!isMounted) return;

                if (latestUser.blocked === true) {
                    setBlocked(true);
                    dispatch(logout());
                    return;
                }

                setChecking(false);

            } catch (error) {
                if (!isMounted) return;

                // If the user no longer exists, log them out.
                if (error.response?.status === 404) {
                    dispatch(logout());
                    return;
                }

                // Keep the user logged in if there is
                // only a temporary server connection problem.
                setChecking(false);
            }
        };

        checkUserStatus();

        const interval = setInterval(
            checkUserStatus,
            5000
        );

        return () => {
            isMounted = false;
            clearInterval(interval);
        };

    }, [user?.id, dispatch]);

    if (!user) {
        return <Navigate to="/login" replace />;
    }

    if (checking) {
        return (
            <div className="min-h-screen flex items-center justify-center">
                Checking account...
            </div>
        );
    }

    if (blocked) {
        return (
            <Navigate
                to="/login"
                replace
                state={{
                    message: "Your account has been blocked. Please contact the administrator."
                }}
            />
        );
    }

    if (!user) {
      return <Navigate to="/login" replace />;
    }
    return <Outlet />;
}

export default ProtectedRoute;
