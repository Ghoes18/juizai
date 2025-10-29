import { fetchChat } from "@/lib/mock";
import { ChatInterface } from "@/app/(app)/chat/chat-interface";

export default async function ChatPage() {
  const msgs = await fetchChat();

  return <ChatInterface initialMessages={msgs} />;
}


