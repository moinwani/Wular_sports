import { GulfShop } from '../../src/context/GulfShop';
import { UsaThankYouView } from '../../src/views/UsaThankYouView';

/** Shown after a paid order from Saudi Arabia */
export default function SaudiArabiaThankYouPage() {
    return <GulfShop id="sa"><UsaThankYouView /></GulfShop>;
}
