import { useEffect, useState } from 'react';
import { deliveryBy } from '../lib/delivery';

/**
 * "Mon 4 Jan": when a bat ordered today usually arrives in India. Empty in the
 * stored page and for the first instant in the browser, so the text around it
 * has to read well without a date too.
 */
export const useDeliveryBy = (): string => {
    const [by, setBy] = useState('');
    useEffect(() => { setBy(deliveryBy()); }, []);
    return by;
};
