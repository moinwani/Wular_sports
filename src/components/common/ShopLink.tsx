import { FC, ReactNode } from 'react';
import Link from 'next/link';
import { chooseShop, samePageIn, type ShopId } from '../../lib/usaRegion';

/**
 * "Indian Shop (₹)", "UAE Shop": a visitor uses it to pick another country's
 * shop. The choice is remembered, so nothing takes them back to their own
 * (AbroadVisitor leaves links with data-shop alone).
 */
export const ShopLink: FC<{ to: ShopId; href?: string; className?: string; children: ReactNode }> = ({ to, href, className, children }) => (
    <Link href={href || samePageIn(to, '/')} prefetch={false} className={className} data-shop={to} onClick={() => chooseShop(to)}>{children}</Link>
);
