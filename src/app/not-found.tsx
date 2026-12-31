'use client';

import dynamic from 'next/dynamic';

// Next includes this boundary in every route. Load the illustration, links
// and search form only when a page is missing, with server rendering intact.
export default dynamic(() => import('./missing-page'));
