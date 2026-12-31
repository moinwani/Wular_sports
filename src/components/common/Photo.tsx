import { FC } from 'react';
import Image, { type ImageProps } from 'next/image';
import { photoPath } from '../../lib/photos';

/**
 * A photo of a bat. Phones and laptops download a copy in the size they need
 * (srcset), the same as with a plain <Image>. What changes is `src`, which only
 * search engines and AI tools read: the photo's one named address
 * (/photos/wular-sports-….jpg) instead of a resized copy without a name.
 */
export const Photo: FC<ImageProps & { src: string }> = props => <Image {...props} overrideSrc={photoPath(props.src)} />;
