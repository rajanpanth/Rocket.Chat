import type { MessageAttachmentBase } from '@rocket.chat/core-typings';

import AttachmentsItem from './attachments/AttachmentsItem';
import type { AudioAttachmentSource } from './attachments/file/AudioAttachment';

export type AttachmentsProps = {
	attachments: MessageAttachmentBase[];
	id?: string | undefined;
	source?: AudioAttachmentSource;
	keyPrefix?: string;
};

const Attachments = ({ attachments, id, source, keyPrefix }: AttachmentsProps) => {
	return (
		<>
			{attachments?.map((attachment, index) => {
				const path = keyPrefix ? `${keyPrefix}.${index}` : String(index);
				return <AttachmentsItem key={index} id={id} path={path} attachment={{ ...attachment }} source={source} />;
			})}
		</>
	);
};

export default Attachments;
