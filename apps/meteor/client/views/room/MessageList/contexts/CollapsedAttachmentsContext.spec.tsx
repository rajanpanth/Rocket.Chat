import { act, renderHook } from '@testing-library/react';

import { collapseToggleStore, useIsAttachmentCollapseToggled, useToggleAttachmentCollapse } from './CollapsedAttachmentsContext';
import { MAX_TOGGLED_ATTACHMENTS } from '../../../../lib/constants';

beforeEach(() => {
	collapseToggleStore.toggledAttachments.clear();
});

it('should not be toggled by default', () => {
	const { result } = renderHook(() => useIsAttachmentCollapseToggled('message-a-0'));
	expect(result.current).toBe(false);
});

it('should flip on toggle and flip back on a second toggle', () => {
	const { result: isToggled } = renderHook(() => useIsAttachmentCollapseToggled('message-b-0'));
	const { result: toggle } = renderHook(() => useToggleAttachmentCollapse('message-b-0'));

	expect(isToggled.current).toBe(false);

	act(() => toggle.current());
	expect(isToggled.current).toBe(true);

	act(() => toggle.current());
	expect(isToggled.current).toBe(false);
});

it('should keep the toggled state for a collapse key across unmount and remount', () => {
	const { result: toggle } = renderHook(() => useToggleAttachmentCollapse('message-c-0'));
	act(() => toggle.current());

	const { result, unmount } = renderHook(() => useIsAttachmentCollapseToggled('message-c-0'));
	expect(result.current).toBe(true);

	unmount();

	const { result: resultAfterRemount } = renderHook(() => useIsAttachmentCollapseToggled('message-c-0'));
	expect(resultAfterRemount.current).toBe(true);
});

it('should not leak the toggle to a different collapse key', () => {
	const { result: toggle } = renderHook(() => useToggleAttachmentCollapse('message-d-0'));
	act(() => toggle.current());

	const { result } = renderHook(() => useIsAttachmentCollapseToggled('message-e-0'));
	expect(result.current).toBe(false);
});

it('should be a no-op when the collapse key is undefined', () => {
	const { result: isToggled } = renderHook(() => useIsAttachmentCollapseToggled(undefined));
	const { result: toggle } = renderHook(() => useToggleAttachmentCollapse(undefined));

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
