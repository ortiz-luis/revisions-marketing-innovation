/** Attachment shapes the AI provider code accepts. File reading was removed with the Create screen. */
export type Source =
  | { id: string; kind: 'text';  name: string; text: string;  size: number }
  | { id: string; kind: 'pdf';   name: string; data: string;  size: number }
  | { id: string; kind: 'image'; name: string; data: string;  size: number; mediaType: string }
