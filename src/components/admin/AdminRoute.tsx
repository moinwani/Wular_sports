import { FC, ReactNode, useState, useEffect, useRef } from 'react';
import { isAdmin } from '../../services/auth';
import { Loading } from './ui';

interface AdminRouteProps {
    children: ReactNode;
}

/**
 * Admin Route Guard
 * Only the store owner's Google account (ADMIN_EMAIL) — or a user with the
 * admin custom claim — can access admin routes. Re-checks live on every
 * auth state change so signing in on this page unlocks it immediately.
 */
export const AdminRoute: FC<AdminRouteProps> = ({ children }) => {
    const [loading, setLoading] = useState(true);
    const [authorized, setAuthorized] = useState(false);
    const googleBtnRef = useRef<HTMLDivElement>(null);

    useEffect(() => {
        let unsubscribe: (() => void) | undefined;
        (async () => {
            try {
                const { subscribeToAuthChanges } = await import('../../services/auth');
                unsubscribe = subscribeToAuthChanges(async () => {
                    try {
                        setAuthorized(await isAdmin());
                    } catch {
                        setAuthorized(false);
                    } finally {
                        setLoading(false);
                    }
                });
            } catch {
                setAuthorized(false);
                setLoading(false);
            }
        })();
        return () => { if (unsubscribe) unsubscribe(); };
    }, []);

    // Offer Google sign-in directly on the unauthorized screen
    useEffect(() => {
        if (loading || authorized || !googleBtnRef.current) return;
        let cancelled = false;
        (async () => {
            const { renderGoogleSignInButton, signInWithGoogle } = await import('../../services/auth');
            if (cancelled || !googleBtnRef.current) return;
            renderGoogleSignInButton(googleBtnRef.current, async (response) => {
                try {
                    await signInWithGoogle(response.credential);
                    // The auth subscription above re-runs the admin check
                } catch (err) {
                    console.error('Admin sign-in failed:', err);
                }
            });
        })();
        return () => { cancelled = true; };
    }, [loading, authorized]);

    if (loading) return <Loading what="Checking who you are…" />;

    if (!authorized) {
        return (
            <main className="ws-gate">
                <img src="/icon-192.png" alt="" width={64} height={64} />
                <h1>Wular Sports admin</h1>
                <p>Sign in with the shop owner’s Google account.</p>
                <div ref={googleBtnRef} className="ws-gate__google"></div>
                <p className="ws-help">Any other account sees only this page.</p>
                <a className="ws-btn" href="/">Back to the shop</a>
            </main>
        );
    }

    return <>{children}</>;
};
