import { useEffect } from 'react';

// Runs after the lazy sections have mounted, so bookmarked section links resolve.
export default function HashNavigation() {
    useEffect(() => {
        const frame = requestAnimationFrame(() => {
            try {
                const id = decodeURIComponent(window.location.hash.slice(1));
                if (id) document.getElementById(id)?.scrollIntoView({ behavior: 'instant', block: 'start' });
            } catch { /* Ignore malformed external fragments. */ }
            window.dispatchEvent(new Event('portfolio:ready'));
        });
        return () => cancelAnimationFrame(frame);
    }, []);
    return null;
}
