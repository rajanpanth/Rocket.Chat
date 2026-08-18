import { Emitter } from '@rocket.chat/emitter';
import { createContext, useCallback, useContext, useSyncExternalStore } from 'react';

import { MAX_TOGGLED_ATTACHMENTS } from '../../../../lib/constants';

export const collapseToggleStore = new (class CollapseToggleStore extends Emitter<{ [mid: string]: boolean }> {
	toggledAttachments = new Set<string>();

	isToggled(mid: string): boolean {
		return this.toggledAttachments.has(mid);
	}

	toggle(mid: string): void {
		if (this.toggledAttachments.has(mid)) {
			this.toggledAttachments.delete(mid);
			this.emit(mid, false);
			return;
		}

		if (this.toggledAttachments.size >= MAX_TOGGLED_ATTACHMENTS) {
			const oldest = this.toggledAttachments.values().next().value;
			if (oldest !== undefined) {
				this.toggledAttachments.delete(oldest);
				this.emit(oldest, false);
			}
		}

		this.toggledAttachments.add(mid);
		this.emit(mid, true);
	}
})();

type CollapsedMessagesContextValue = {
	collapseToggleStore: typeof collapseToggleStore;
};

export const CollapsedMessagesContext = createContext<CollapsedMessagesContextValue>({
	collapseToggleStore,
});

export const useIsMessageCollapseToggled = (mid: string | undefined): boolean => {
	const { collapseToggleStore } = useContext(CollapsedMessagesContext);

	const subscribe = useCallback(
		(callback: () => void): (() => void) => {
			if (!mid) {
				return () => undefined;
			}
			return collapseToggleStore.on(mid, callback);
		},
		[collapseToggleStore, mid],
	);

	const getSnapshot = useCallback((): boolean => (mid ? collapseToggleStore.isToggled(mid) : false), [collapseToggleStore, mid]);

	return useSyncExternalStore(subscribe, getSnapshot);
};

export const useToggleMessageCollapse = (mid: string | undefined): (() => void) => {
	const { collapseToggleStore } = useContext(CollapsedMessagesContext);

	return useCallback(() => {
		if (!mid) {
			return;
		}
		collapseToggleStore.toggle(mid);
	}, [collapseToggleStore, mid]);
};
