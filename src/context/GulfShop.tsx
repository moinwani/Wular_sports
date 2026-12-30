import { FC, ReactNode } from 'react';
import { abroadShop } from '../lib/gulf';
import type { GulfId } from '../lib/usaRegion';
import { ShopProvider } from './ShopContext';

/** Around every page of a Gulf shop. Apart from ShopContext, so US pages don't download the Gulf */
export const GulfShop: FC<{ id: GulfId; children: ReactNode }> = ({ id, children }) =>
    <ShopProvider value={abroadShop(id)!}>{children}</ShopProvider>;
