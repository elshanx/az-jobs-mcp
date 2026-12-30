import { cookies } from 'next/headers';
import { chooseModel } from '@/common/chat/model';
import { listRecordings } from '@/common/chat/recordings';
import { questionsLeft, USAGE_COOKIE } from '@/common/chat/usage';
import { Chat } from './_components/Chat';

export default async function HomePage() {
  const [store, recordings] = await Promise.all([cookies(), listRecordings()]);

  return (
    <Chat
      aiReady={chooseModel() !== null}
      initialLeft={questionsLeft(store.get(USAGE_COOKIE)?.value)}
      recordings={recordings}
    />
  );
}
