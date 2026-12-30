import { FC } from 'react';
import Image from 'next/image';
import Link from 'next/link';
import type { Faq } from '../../lib/seoContent';
import type { GuideLink } from '../../lib/usaGuides';
import type { ProductFull } from '../../types';
import { shortName } from '../../lib/seoContent';
import { batSpecs, deliveredIn, money, teamMessage } from '../../lib/abroad';
import { useShop } from '../../context/ShopContext';
import { USA_GUIDES_PATH } from '../../lib/usaRegion';
import { UsaWhatsApp } from './UsaBat';

export const UsaFaq: FC<{ faq: Faq[] }> = ({ faq }) => (
    <div className="usa-faq">
        {faq.map(f => (
            <details key={f.question} className="blog-faq__item">
                <summary>{f.question}</summary>
                <p>{f.answer}</p>
            </details>
        ))}
    </div>
);

/** Links to articles for US players */
export const UsaGuideLinks: FC<{ guides: GuideLink[] }> = ({ guides }) => (
    <ul className="usa-guides">
        {guides.map(g => (
            <li key={g.slug}>
                <Link href={`${USA_GUIDES_PATH}/${g.slug}`}>{g.title}</Link>
                {g.description && <p>{g.description}</p>}
            </li>
        ))}
    </ul>
);

/** Bats side by side. On a phone each bat becomes its own block, so nothing scrolls sideways */
export const UsaCompare: FC<{ products: ProductFull[] }> = ({ products }) => {
    const shop = useShop();
    return (
        <table className="usa-table usa-compare">
            <thead><tr><th scope="col">Bat</th><th scope="col">Weight</th><th scope="col">Edges</th><th scope="col">Back</th><th scope="col">Price with delivery</th></tr></thead>
            <tbody>
                {products.map(p => {
                    const spec = Object.fromEntries(batSpecs(shop, p));
                    return (
                        <tr key={p.id}>
                            <th scope="row"><Link href={`${shop.path}/${p.id}`}>{shortName(p)}</Link></th>
                            <td data-label="Weight">{spec.Weight}</td>
                            <td data-label="Edges">{spec.Edges}</td>
                            <td data-label="Back">{spec.Back}</td>
                            <td data-label="With delivery">{money(shop, deliveredIn(shop, p))}</td>
                        </tr>
                    );
                })}
            </tbody>
        </table>
    );
};

/** How to order, beside the box for team orders. `pay`: "in dollars", "in UAE dirhams" */
export const UsaHowToOrder: FC<{ pay: string }> = ({ pay }) => {
    const shop = useShop();
    return (
        <section className="usa-section usa-split">
            <div>
                <h2>How to order from {shop.place}</h2>
                <ol className="usa-steps">
                    <li><strong>Choose your bat and size.</strong> Not sure? Ask us, we will help you pick.</li>
                    <li><strong>Buy it your way.</strong> Tap Buy now to pay {pay} by card, or Buy on WhatsApp to order in a chat with us.</li>
                    <li><strong>We send your bat</strong> from Srinagar, knocked in and oiled, with a cover, toe guard and extra grip, and give you a tracking number.</li>
                </ol>
                <p>You can also email us at <a href={`mailto:wularsports@gmail.com?subject=${encodeURIComponent(`Bat order from ${shop.place}`)}`}>wularsports@gmail.com</a>.</p>
            </div>
            <div className="usa-team">
                <h2>Ordering for your team?</h2>
                <p>
                    Send us one list with each player&rsquo;s bat and size, and one address. Several bats in one box usually cost
                    less per bat to send, so we give you one delivery price for the whole box.
                </p>
                <UsaWhatsApp message={teamMessage(shop)} source="page_team" className="btn usa-btn">Get a team price</UsaWhatsApp>
            </div>
        </section>
    );
};

export const UsaMaker: FC = () => (
    <section className="usa-section usa-maker">
        <Image src="/images/moin-wani-ceo-wular-sports.jpg" alt="Moin Wani, CEO of Wular Sports" width={640} height={800} sizes="(max-width: 860px) 100vw, 340px" />
        <div>
            <h2>Who makes your bat</h2>
            <p>
                We are a family business in Srinagar, Kashmir. Parvez Ahmad Wani started the factory in 2015 and leads
                manufacturing and quality control. His son Moin Wani runs the online shop and customer service. Moin played
                leather ball cricket for about ten years and has played tennis ball cricket since 2023.
            </p>
            <p>
                So when you message us, you talk to the people who make the bat. <Link href="/about">See the workshop on video</Link>
            </p>
        </div>
    </section>
);
