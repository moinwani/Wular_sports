import { FC, useState } from 'react';
import { getCDNUrl } from '../../services/githubService';
import imageLoader from '../../utils/imageLoader';
import { I } from './AdminIcon';

/** A small square photo; an icon when there is none, or it can't be loaded */
export const PhotoThumb: FC<{ src?: string; size?: number; icon?: string; alt?: string }> = ({ src, size = 56, icon = 'box-open', alt = '' }) => {
    const [broken, setBroken] = useState('');
    return (
        <span className="ws-photo" style={{ width: size, height: size }}>
            {src && broken !== src
                ? <img src={imageLoader({ src: getCDNUrl(src), width: size * 2 })} alt={alt} loading="lazy" onError={() => setBroken(src)} />
                : <I name={icon} />}
        </span>
    );
};
