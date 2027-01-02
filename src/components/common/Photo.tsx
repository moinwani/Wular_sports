import { FC } from 'react';
import Image, { type ImageProps } from 'next/image';
import { photoBat, photoPath } from '../../lib/photos';

/**
 * A photo of a bat. Phones and laptops download a copy in the size they need
 * (srcset), the same as with a plain <Image>. What changes is `src`, which only
 * search engines and AI tools read: the photo's one named address
 * (/photos/wular-sports-….jpg) instead of a resized copy without a name.
 */
export const Photo: FC<ImageProps & { src: string }> = props => <Image {...props} overrideSrc={photoPath(props.src)} />;

/**
 * A large photo outside the bat pages (first page, top of an article). People tap
 * it, so it opens the page of the bat it shows. `shop` is where the bat pages of
 * this shop are: /product, /usa, /uae…
 *
 * A plain link on purpose: next/link starts downloading the next page as soon as a
 * finger touches it, and many people start scrolling with a finger on the photo.
 */
export const BatPhoto: FC<ImageProps & { src: string; shop: string }> = ({ shop, ...photo }) => {
    const bat = photoBat(photo.src);
    return bat
        ? <a href={`${shop}/${bat}`} className="bat-photo"><Photo {...photo} /></a>
        : <Photo {...photo} />;
};
