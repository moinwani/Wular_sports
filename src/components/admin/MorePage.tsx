import { FC } from 'react';
import { useAdminData } from '../../hooks/useAdminData';
import { usePlace } from '../../hooks/useAdminPlace';
import { isWaitingReview } from '../../services/shopNumbers';
import { I } from './AdminIcon';
import { Card, PageHead, useUi } from './ui';

export interface SubPage { id: string; label: string; icon: string; text: string; }

/** Pages that are needed now and then, not every day */
export const SUB_PAGES: SubPage[] = [
    { id: 'products', label: 'Products', icon: 'tag', text: 'Prices, photos, sizes and categories' },
    { id: 'reviews', label: 'Reviews', icon: 'star', text: 'Say yes or no to what buyers wrote' },
    { id: 'coupons', label: 'Coupons', icon: 'percent', text: 'Discount codes and their use' },
    { id: 'ads', label: 'Ads', icon: 'bullhorn', text: 'What your ads cost and what they sold' },
    { id: 'blog', label: 'Blog', icon: 'pen', text: 'Write and change articles' },
    { id: 'newsletter', label: 'Newsletter', icon: 'envelope', text: 'People who gave their email address' },
    { id: 'settings', label: 'Settings', icon: 'gear', text: 'Test email, Meta and Google' },
];

export const useSignOut = () => {
    const { ask } = useUi();
    return async () => {
        if (!(await ask({ title: 'Sign out?', text: 'You’ll need your Google account to open the admin again.', yes: 'Sign out' }))) return;
        // Really sign out — otherwise anyone on this device could reopen /admin
        try {
            const { signOut } = await import('../../services/auth');
            await signOut();
        } finally {
            window.location.href = '/';
        }
    };
};

export const MorePage: FC = () => {
    const { reviews } = useAdminData();
    const { go } = usePlace();
    const signOut = useSignOut();
    const waiting = reviews.filter(isWaitingReview).length;
    return (
        <>
            <PageHead title="More" />
            <Card className="ws-card--flush">
                <ul className="ws-todo">
                    {SUB_PAGES.map(p => (
                        <li key={p.id}>
                            <button type="button" onClick={() => go(p.id)}>
                                <span className="ws-todo__icon ws-todo__icon--grey"><I name={p.icon} /></span>
                                <span className="ws-todo__text"><strong>{p.label}</strong><small>{p.text}</small></span>
                                {p.id === 'reviews' && waiting > 0 && <span className="ws-count">{waiting}</span>}
                                <I name="chevron-right" />
                            </button>
                        </li>
                    ))}
                </ul>
            </Card>
            <div className="ws-acts ws-acts--end">
                <a className="ws-btn" href="/" target="_blank" rel="noopener noreferrer"><I name="external-link-alt" />Open your shop</a>
                <button type="button" className="ws-btn" onClick={signOut}><I name="sign-out" />Sign out</button>
            </div>
        </>
    );
};
