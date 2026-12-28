import { config, IconDefinition } from '@fortawesome/fontawesome-svg-core';
import { FontAwesomeIcon, FontAwesomeIconProps } from '@fortawesome/react-fontawesome';
// Icon sizing ships with the page's CSS, so icons are the right size from the
// first paint (otherwise it is injected by JavaScript later and the page jumps)
import '@fortawesome/fontawesome-svg-core/styles.css';

config.autoAddCss = false;

import { faArrowLeft, faArrowRight, faBars, faBoxOpen, faCheck, faCheckCircle, faChevronDown, faChevronLeft, faChevronRight, faChevronUp, faEnvelope, faExclamationCircle, faExternalLinkAlt, faGlobe, faInfoCircle, faLightbulb, faLink, faLock, faMapMarkerAlt, faMoneyBillWave, faNewspaper, faPhone, faPlay, faRedoAlt, faSearch, faShieldAlt, faShippingFast, faShoppingBag, faShoppingCart, faSpinner, faStar, faTimes, faTruckFast, faUndoAlt, faUserCircle, faVideo } from '@fortawesome/free-solid-svg-icons';
import { faInstagram, faLinkedin, faPinterest, faWhatsapp, faYoutube } from '@fortawesome/free-brands-svg-icons';
import { faCalendar, faClock } from '@fortawesome/free-regular-svg-icons';

const iconMap: Record<string, IconDefinition> = {
    'fa-arrow-left': faArrowLeft,
    'fa-arrow-right': faArrowRight,
    'fa-bars': faBars,
    'fa-box-open': faBoxOpen,
    'fa-check': faCheck,
    'fa-check-circle': faCheckCircle,
    'fa-chevron-down': faChevronDown,
    'fa-chevron-left': faChevronLeft,
    'fa-chevron-right': faChevronRight,
    'fa-chevron-up': faChevronUp,
    'fa-envelope': faEnvelope,
    'fa-exclamation-circle': faExclamationCircle,
    'fa-external-link-alt': faExternalLinkAlt,
    'fa-globe': faGlobe,
    'fa-info-circle': faInfoCircle,
    'fa-lightbulb': faLightbulb,
    'fa-link': faLink,
    'fa-lock': faLock,
    'fa-map-marker-alt': faMapMarkerAlt,
    'fa-money-bill-wave': faMoneyBillWave,
    'fa-newspaper': faNewspaper,
    'fa-phone': faPhone,
    'fa-play': faPlay,
    'fa-redo-alt': faRedoAlt,
    'fa-search': faSearch,
    'fa-shield-alt': faShieldAlt,
    'fa-shipping-fast': faShippingFast,
    'fa-shopping-bag': faShoppingBag,
    'fa-shopping-cart': faShoppingCart,
    'fa-spinner': faSpinner,
    'fa-star': faStar,
    'fa-times': faTimes,
    'fa-truck-fast': faTruckFast,
    'fa-undo-alt': faUndoAlt,
    'fa-user-circle': faUserCircle,
    'fa-video': faVideo,
    'fa-instagram': faInstagram,
    'fa-linkedin': faLinkedin,
    'fa-pinterest': faPinterest,
    'fa-whatsapp': faWhatsapp,
    'fa-youtube': faYoutube,
    'fa-calendar': faCalendar,
    'fa-clock': faClock,
};

interface IconProps extends Omit<FontAwesomeIconProps, 'icon'> {
    name: string;
}

export function Icon({ name, ...props }: IconProps) {
    const icon = iconMap[name];
    if (!icon) return null;
    return <FontAwesomeIcon icon={icon} {...props} />;
}
