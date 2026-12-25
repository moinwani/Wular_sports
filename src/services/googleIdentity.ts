/**
 * Google sign-in script (Google Identity Services), loaded only when needed.
 *
 * About 100 KB of JavaScript, so it only loads where a "Sign in with Google"
 * button is shown (checkout, admin). Google's One Tap ("Continue as …") box is
 * left out on purpose: nobody needs an account to buy, and shoppers close boxes
 * that open by themselves. Pure browser code with no Firebase imports.
 */
const GSI_SRC = 'https://accounts.google.com/gsi/client';

let loading: Promise<boolean> | null = null;

const gsi = () => (typeof window !== 'undefined' ? (window as any).google?.accounts?.id : undefined);

/** Resolves true once the script is ready (false if it couldn't load) */
export function loadGoogleIdentity(): Promise<boolean> {
    if (typeof window === 'undefined') return Promise.resolve(false);
    if (gsi()) return Promise.resolve(true);
    if (!loading) {
        loading = new Promise<boolean>((resolve) => {
            const script = document.createElement('script');
            script.src = GSI_SRC;
            script.async = true;
            script.onload = () => resolve(!!gsi());
            script.onerror = () => { loading = null; resolve(false); };
            document.head.appendChild(script);
        });
    }
    return loading;
}
