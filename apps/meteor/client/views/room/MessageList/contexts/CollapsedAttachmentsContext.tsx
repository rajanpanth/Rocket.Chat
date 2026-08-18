import { Emitter } from '@rocket.chat/emitter';
import { createContext, useCallback, useContext, useSyncExternalStore } from 'react';

import { MAX_TOGGLED_ATTACHMENTS } from '../../../../lib/constants';

export const collapseToggleStore = new (class CollapseToggleStore extends Emitter<{ [collapseKey: string]: boolean }> {
	toggledAttachments = new Set<string>();

	isToggled(collapseKey: string): boolean {
		return this.toggledAttachments.has(collapseKey);
	}

	toggle(collapseKey: string): void {
		if (this.toggledAttachments.has(collapseKey)) {
			this.toggledAttachments.delete(collapseKey);
			this.emit(collapseKey, false);
			return;
		}

		if (this.toggledAttachments.size >= MAX_TOGGLED_ATTACHMENTS) {
			const oldest = this.toggledAttachments.values().next().value;
			if (oldest !== undefined) {
				this.toggledAttachments.delete(oldest);
				this.emit(oldest, false);
			}
		}

		this.toggledAttachments.add(collapseKey);
		this.emit(collapseKey, true);
	}
})();

type CollapsedAttachmentsContextValue = {
	collapseToggleStore: typeof collapseToggleStore;
};

export const CollapsedAttachmentsContext = createContext<CollapsedAttachmentsContextValue>({
	collapseToggleStore,
});

/** Whether `collapseKey`'s attachment collapse state was manually toggled away from the site default. */
export const useIsAttachmentCollapseToggled = (collapseKey: string | undefined): boolean => {
	const { collapseToggleStore } = useContext(CollapsedAttachmentsContext);

	const subscribe = useCallback(
		(callback: () => void): (() => void) => {
			if (!collapseKey) {
				return () => undefined;
			}
			return collapseToggleStore.on(collapseKey, callback);
		},
		[collapseToggleStore, collapseKey],
	);

	const getSnapshot = useCallback(
		(): boolean => (collapseKey ? collapseToggleStore.isToggled(collapseKey) : false),
		[collapseToggleStore, collapseKey],
	);

	return useSyncExternalStore(subscribe, getSnapshot);
};

export const useToggleAttachmentCollapse = (collapseKey: string | undefined): (() => void) => {
	const { collapseToggleStore } = useContext(CollapsedAttachmentsContext);

	return useCallback(() => {
		if (!collapseKey) {
			return;
		}
		collapseToggleStore.toggle(collapseKey);
	}, [collapseToggleStore, collapseKey]);
};
