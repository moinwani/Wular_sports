import { FC } from 'react';
import Link from 'next/link';
import { abroadShop } from '../../lib/gulf';
import { money } from '../../lib/abroad';
import type { AbroadId } from '../../lib/usaRegion';

/** The delivery part of the shipping policy, for a visitor in a country with its own shop: that country's charge and no other */
export const DeliveryAbroad: FC<{ id: AbroadId }> = ({ id }) => {
    const shop = abroadShop(id)!;
    return (
        <>
            <h3>Delivery to {shop.place}:</h3>
            <ul>
                <li>Delivery is <strong>{money(shop, shop.delivery)} per bat</strong> {shop.everywhere}. Our <Link href={shop.path}>{shop.short} shop</Link> shows every price {shop.inMoney}, with delivery.</li>
                <li>Orders are paid in full: by card on the website, or as we agree with you on WhatsApp.</li>
                {id === 'sa' && <li>We need your National Address. Parcel companies in Saudi Arabia no longer take a parcel without it.</li>}
                <li>Teams ordering several bats to one address can ask us for one delivery price for the whole box.</li>
            </ul>
        </>
    );
};
