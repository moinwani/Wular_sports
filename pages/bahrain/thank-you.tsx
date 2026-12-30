import { GulfShop } from '../../src/context/GulfShop';
import { UsaThankYouView } from '../../src/views/UsaThankYouView';

/** Shown after a paid order from Bahrain */
export default function BahrainThankYouPage() {
    return <GulfShop id="bh"><UsaThankYouView /></GulfShop>;
}
