import { FC } from 'react';
import type { IconDefinition } from '@fortawesome/fontawesome-svg-core';
import { FontAwesomeIcon } from '@fortawesome/react-fontawesome';
import {
    faBullhorn, faChartLine, faCopy, faDownload, faEllipsis, faEye, faEyeSlash, faGear, faHouse, faInbox,
    faPen, faPercent, faPlus, faRightFromBracket, faTag, faTrashAlt, faTriangleExclamation, faUsers,
} from '@fortawesome/free-solid-svg-icons';
import { Icon } from '../common/Icon';

/** Icons only the admin panel uses, kept apart so shoppers never download them */
const ADMIN_ICONS: Record<string, IconDefinition> = {
    bullhorn: faBullhorn, chart: faChartLine, copy: faCopy, download: faDownload, dots: faEllipsis,
    eye: faEye, 'eye-slash': faEyeSlash, gear: faGear, home: faHouse, inbox: faInbox, pen: faPen, percent: faPercent, plus: faPlus,
    'sign-out': faRightFromBracket, tag: faTag, trash: faTrashAlt, warning: faTriangleExclamation, users: faUsers,
};

/** An admin icon by short name, or one the shop has too ("whatsapp", "check", "box-open"…) */
export const I: FC<{ name: string; className?: string }> = ({ name, className }) =>
    ADMIN_ICONS[name]
        ? <FontAwesomeIcon icon={ADMIN_ICONS[name]} className={className} fixedWidth />
        : <Icon name={`fa-${name}`} className={className} fixedWidth />;
