import { readdir, readFile } from 'node:fs/promises';
import { join } from 'node:path';
import type { ChatChunk } from './types';

const FOLDER = join(process.cwd(), 'recordings');
const LONGEST_PAUSE = 900;

export interface Recording {
  id: string;
  question: string;
  model: string;
  recordedAt: string;
  chunks: { at: number; chunk: ChatChunk }[];
}

export type RecordingSummary = Pick<Recording, 'id' | 'question' | 'recordedAt'>;

const read = async (file: string): Promise<Recording> =>
  JSON.parse(await readFile(join(FOLDER, file), 'utf8')) as Recording;

export async function listRecordings(): Promise<RecordingSummary[]> {
  const files = (await readdir(FOLDER)).filter((file) => file.endsWith('.json')).toSorted();
  const recordings = await Promise.all(files.map(read));
  return recordings.map(({ id, question, recordedAt }) => ({ id, question, recordedAt }));
}

export async function findRecording(id: string): Promise<Recording | undefined> {
  const files = await readdir(FOLDER);
  return files.includes(`${id}.json`) ? read(`${id}.json`) : undefined;
}

export async function* replay({ chunks }: Recording): AsyncGenerator<ChatChunk> {
  let previous = 0;
  for (const { at, chunk } of chunks) {
    const pause = Math.min(at - previous, LONGEST_PAUSE);
    if (pause > 0) await new Promise((resolve) => setTimeout(resolve, pause));
    previous = at;
    yield chunk;
  }
}
