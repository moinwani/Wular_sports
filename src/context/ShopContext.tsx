import { createContext, useContext } from 'react';
import type { AbroadShop } from '../lib/abroad';
import { USA_SHOP } from '../lib/usa';

/** The shop a page abroad belongs to: its prices, money, address form and texts. The US one, unless a GulfShop is around the page */
const ShopContext = createContext<AbroadShop>(USA_SHOP);
export const ShopProvider = ShopContext.Provider;
export const useShop = () => useContext(ShopContext);
