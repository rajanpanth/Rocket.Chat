import { mockAppRoot } from '@rocket.chat/mock-providers';
import { render, screen } from '@testing-library/react';
import userEvent from '@testing-library/user-event';

import DefaultAttachment from './DefaultAttachment';
import { collapseToggleStore } from '../../../../views/room/MessageList/contexts/CollapsedAttachmentsContext';

beforeEach(() => {
	collapseToggleStore.toggledAttachments.clear();
});

const giphyAttachment = (collapseKey: string | undefined) => ({
	collapseKey,
	title: 'GIPHY',
	image_url: 'https://media.giphy.com/foo.gif',
	image_alt: 'a fun gif',
});

it('should render expanded by default and collapse on toggle click', async () => {
	render(<DefaultAttachment {...giphyAttachment('message-1-0')} />, { wrapper: mockAppRoot().build() });
	expect(screen.getByRole('img')).toBeInTheDocument();

	await userEvent.click(screen.getByTitle('Collapse'));
	expect(screen.queryByRole('img')).not.toBeInTheDocument();
});

it('should keep a manually collapsed attachment collapsed after the row unmounts and remounts (simulating virtua recycling it on scroll)', async () => {
	const attachment = giphyAttachment('message-2-0');
	const { unmount } = render(<DefaultAttachment {...attachment} />, { wrapper: mockAppRoot().build() });

	await userEvent.click(screen.getByTitle('Collapse'));
	expect(screen.queryByRole('img')).not.toBeInTheDocument();

	unmount();

	render(<DefaultAttachment {...attachment} />, { wrapper: mockAppRoot().build() });
	expect(screen.queryByRole('img')).not.toBeInTheDocument();
});

it('should keep a manually expanded attachment expanded after unmount/remount when collapsed by default', async () => {
	const attachment = { ...giphyAttachment('message-3-0'), collapsed: true };

	const { unmount } = render(<DefaultAttachment {...attachment} />, { wrapper: mockAppRoot().build() });
	expect(screen.queryByRole('img')).not.toBeInTheDocument();

	await userEvent.click(screen.getByTitle('Uncollapse'));
	expect(screen.getByRole('img')).toBeInTheDocument();

	unmount();

	render(<DefaultAttachment {...attachment} />, { wrapper: mockAppRoot().build() });
	expect(screen.getByRole('img')).toBeInTheDocument();
});

it('should not affect other messages when one is toggled', async () => {
	const { unmount } = render(<DefaultAttachment {...giphyAttachment('message-4a-0')} />, { wrapper: mockAppRoot().build() });
	await userEvent.click(screen.getByTitle('Collapse'));

	unmount();

	render(<DefaultAttachment {...giphyAttachment('message-4b-0')} />, { wrapper: mockAppRoot().build() });
	expect(screen.getByRole('img')).toBeInTheDocument();
});

it('should toggle attachments within the same message independently', async () => {
	const { unmount } = render(<DefaultAttachment {...giphyAttachment('message-5-0')} />, {
		wrapper: mockAppRoot().build(),
	});
	await userEvent.click(screen.getByTitle('Collapse'));

	unmount();

	render(<DefaultAttachment {...giphyAttachment('message-5-1')} />, { wrapper: mockAppRoot().build() });
	expect(screen.getByRole('img')).toBeInTheDocument();
});

it('should still toggle via local state when there is no collapseKey (e.g. the composer quote preview)', async () => {
	render(<DefaultAttachment {...giphyAttachment(undefined)} />, { wrapper: mockAppRoot().build() });
	expect(screen.getByRole('img')).toBeInTheDocument();

	await userEvent.click(screen.getByTitle('Collapse'));
	expect(screen.queryByRole('img')).not.toBeInTheDocument();

	await userEvent.click(screen.getByTitle('Uncollapse'));
	expect(screen.getByRole('img')).toBeInTheDocument();
});
