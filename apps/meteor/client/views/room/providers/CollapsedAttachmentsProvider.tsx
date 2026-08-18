import type { ReactNode } from 'react';
import { useMemo } from 'react';

import { CollapsedAttachmentsContext, collapseToggleStore } from '../MessageList/contexts/CollapsedAttachmentsContext';

export type CollapsedAttachmentsProviderProps = {
	children?: ReactNode;
};

export const CollapsedAttachmentsProvider = ({ children }: CollapsedAttachmentsProviderProps) => {
	const value = useMemo(() => ({ collapseToggleStore }), []);

	return <CollapsedAttachmentsContext.Provider value={value}>{children}</CollapsedAttachmentsContext.Provider>;
};
