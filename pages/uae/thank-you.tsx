import { GulfShop } from '../../src/context/GulfShop';
import { UsaThankYouView } from '../../src/views/UsaThankYouView';

/** Shown after a paid order from the UAE */
export default function UaeThankYouPage() {
    return <GulfShop id="ae"><UsaThankYouView /></GulfShop>;
}
