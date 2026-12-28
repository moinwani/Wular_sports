import { useMemo } from 'react';
import { usePlace } from '../../hooks/useAdminPlace';

/** The "‹ More" link at the top of the pages under More */
export const useBackToMore = () => {
    const { go } = usePlace();
    return useMemo(() => ({ label: 'More', onClick: () => go('more') }), [go]);
};
