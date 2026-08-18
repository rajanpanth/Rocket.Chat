import { act, renderHook } from '@testing-library/react';

import { collapseToggleStore, useIsMessageCollapseToggled, useToggleMessageCollapse } from './CollapsedMessagesContext';
import { MAX_TOGGLED_ATTACHMENTS } from '../../../../lib/constants';

it('should not be toggled by default', () => {
	const { result } = renderHook(() => useIsMessageCollapseToggled('message-a'));
	expect(result.current).toBe(false);
});

it('should flip on toggle and flip back on a second toggle', () => {
	const { result: isToggled } = renderHook(() => useIsMessageCollapseToggled('message-b'));
	const { result: toggle } = renderHook(() => useToggleMessageCollapse('message-b'));

	expect(isToggled.current).toBe(false);

	act(() => toggle.current());
	expect(isToggled.current).toBe(true);

	act(() => toggle.current());
	expect(isToggled.current).toBe(false);
});

it('should keep the toggled state for a message id across unmount and remount', () => {
	const { result: toggle } = renderHook(() => useToggleMessageCollapse('message-c'));
	act(() => toggle.current());

	const { result, unmount } = renderHook(() => useIsMessageCollapseToggled('message-c'));
	expect(result.current).toBe(true);

	unmount();

	const { result: resultAfterRemount } = renderHook(() => useIsMessageCollapseToggled('message-c'));
	expect(resultAfterRemount.current).toBe(true);
});

it('should not leak the toggle to a different message id', () => {
	const { result: toggle } = renderHook(() => useToggleMessageCollapse('message-d'));
	act(() => toggle.current());

	const { result } = renderHook(() => useIsMessageCollapseToggled('message-e'));
	expect(result.current).toBe(false);
});

it('should be a no-op when the message id is undefined', () => {
	const { result: isToggled } = renderHook(() => useIsMessageCollapseToggled(undefined));
	const { result: toggle } = renderHook(() => useToggleMessageCollapse(undefined));

	act(() => toggle.current());

	expect(isToggled.current).toBe(false);
});

it('should evict the oldest toggle once the store is full, keeping it bounded', () => {
	const total = MAX_TOGGLED_ATTACHMENTS + 1;
	for (let i = 0; i < total; i++) {
		collapseToggleStore.toggle(`bulk-${i}`);
	}

	expect(collapseToggleStore.toggledAttachments.size).toBe(MAX_TOGGLED_ATTACHMENTS);
	expect(collapseToggleStore.isToggled('bulk-0')).toBe(false);
	expect(collapseToggleStore.isToggled('bulk-1')).toBe(true);
	expect(collapseToggleStore.isToggled(`bulk-${total - 1}`)).toBe(true);
});
