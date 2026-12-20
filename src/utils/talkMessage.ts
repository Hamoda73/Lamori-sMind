// src/utils/talkMessage.ts
// Extends the message type from talk.ts with photos and reply info.
import type { TalkMessage as BaseMessage } from './talk'

export type MessageKind = 'text' | 'voice' | 'doodle' | 'photo'

export type TalkMessage = Omit<BaseMessage, 'kind'> & {
  kind: MessageKind
  reply_to_type?: string | null
  reply_to_id?: string | null
  reply_preview?: string | null
}