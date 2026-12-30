import { GulfShop } from '../../src/context/GulfShop';
import { UsaThankYouView } from '../../src/views/UsaThankYouView';

/** Shown after a paid order from Oman */
export default function OmanThankYouPage() {
    return <GulfShop id="om"><UsaThankYouView /></GulfShop>;
}
