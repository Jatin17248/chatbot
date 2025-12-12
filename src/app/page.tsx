'use client';
import {
  Conversation,
  ConversationContent,
  ConversationEmptyState,
  ConversationScrollButton,
} from '@/components/ai-elements/conversation';
import { 
  Message, 
  MessageContent,
  MessageResponse,
} from '@/components/ai-elements/message';
import {
  PromptInput,
  PromptInputTextarea,
  PromptInputSubmit,
} from '@/components/ai-elements/prompt-input';
import { MessageSquare } from 'lucide-react';
import { useState } from 'react';
// import { useChat } from '@ai-sdk/react';

type message = {
  from: 'user' | 'assistant';
  key: string;
  value: string;  
}
const page = () => {
  const [input, setInput] = useState('');
  const [messages, setMessages] = useState<message[]>([]);
  const [visibleMessages, setVisibleMessages] = useState<message[]>([]);
  // const { messages, sendMessage, status } = useChat();
  // const handleSubmit = (e: React.FormEvent) => {
  //   e.preventDefault();
  //   if (input.trim()) {
  //     sendMessage({ text: input });
  //     setInput('');
  //   }
  // };
  const handleSubmit = () => {
    console.log("Submit:", input);
  }


  return (
    <div className='h-[full] min-h-screen w-full flex items-center justify-center'>
    <div className="max-w-4xl mx-auto p-6 relative size-full rounded-lg border h-150">
      <div className="flex flex-col h-full">
     
        <Conversation className="relative size-full">
      <ConversationContent>
        {visibleMessages.length === 0 ? (
          <ConversationEmptyState
            description="Messages will appear here as the conversation progresses."
            icon={<MessageSquare className="size-6" />}
            title="Start a conversation"
          />
        ) : (
          visibleMessages.map(({ key, value, from }) => (
            <Message from={from} key={key}>
              <MessageContent>{value}</MessageContent>
            </Message>
          ))
        )}
      </ConversationContent>
      <ConversationScrollButton />
    </Conversation>
        <PromptInput
          onSubmit={handleSubmit}
          
          className="mt-4 w-full max-w-2xl mx-auto relative"
        >
          <PromptInputTextarea
            value={input}
            placeholder="Say something..."
            onChange={(e) => setInput(e.currentTarget.value)}
            className="pr-12"
          />
          <PromptInputSubmit
            status={status === 'streaming' ? 'streaming' : 'ready'}
            disabled={!input.trim()}
            className="absolute bottom-1 right-1"
          />
        </PromptInput>
      </div>
    </div>
    </div>
  );
};
export default page;