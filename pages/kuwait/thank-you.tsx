import { GulfShop } from '../../src/context/GulfShop';
import { UsaThankYouView } from '../../src/views/UsaThankYouView';

/** Shown after a paid order from Kuwait */
export default function KuwaitThankYouPage() {
    return <GulfShop id="kw"><UsaThankYouView /></GulfShop>;
}
