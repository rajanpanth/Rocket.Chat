import type { MessageAttachmentBase } from '@rocket.chat/core-typings';
import { isFileAttachment, isQuoteAttachment } from '@rocket.chat/core-typings';
import { memo } from 'react';

import DefaultAttachment from './DefaultAttachment';
import FileAttachment from './FileAttachment';
import { QuoteAttachment } from './QuoteAttachment';
import type { AudioAttachmentSource } from './file/AudioAttachment';

export type AttachmentsItemProps = {
	attachment: MessageAttachmentBase;
	id: string | undefined;
	path: string;
	source?: AudioAttachmentSource;
};

const AttachmentsItem = ({ attachment, id, path, source }: AttachmentsItemProps) => {
	if (isFileAttachment(attachment)) {
		return <FileAttachment id={id} source={source} {...attachment} />;
	}

	if (isQuoteAttachment(attachment)) {
		return <QuoteAttachment attachment={attachment} source={source} path={path} />;
	}

	// Scoped to this attachment's full path so messages with more than one collapsible
	// attachment toggle independently instead of sharing a single collapse state, and so
	// an attachment nested inside a quote can't collide with a top-level one at the same index.
	const collapseKey = source?.mid ? `${source.mid}-${path}` : undefined;

	return <DefaultAttachment {...attachment} collapseKey={collapseKey} />;
};

export default memo(AttachmentsItem);
