"use client";
import {
  Conversation,
  ConversationContent,
  ConversationEmptyState,
  ConversationScrollButton,
} from "@/components/ai-elements/conversation";
import {
  Message,
  MessageContent,
  MessageResponse,
} from "@/components/ai-elements/message";
import {
  PromptInput,
  PromptInputTextarea,
  PromptInputSubmit,
} from "@/components/ai-elements/prompt-input";
import { MessageSquare } from "lucide-react";
import { useState } from "react";

type message = {
  from: "user" | "assistant";
  key: string;
  value: string;
};
const page = () => {
  const [input, setInput] = useState<string>("");

  const [visibleMessages, setVisibleMessages] = useState<message[]>([]);
  const [status, setStatus] = useState<"idle" | "streaming" | "error">("idle");


  const appendToMessageByKey = (splId: string, chunk: string) => {
  setVisibleMessages((prev) =>
    prev.map((msg) =>
      msg.key === splId
        ? { ...msg, value: msg.value + chunk }
        : msg
    )
  );
};

  const handleSubmit = async () => {
    try {
      if (status === "streaming") return;
      if (!input.trim()) return;

      setStatus("streaming");
      const userMessage: message = {
        from: "user",
        key: `${Date.now()}-user`,
        value: input,
      };
      setVisibleMessages((prev) => [...prev, userMessage]);
      const toSend = input;
      setInput("");

      const response = await fetch("/api/chatStream ", {
        method: "POST",
        headers: {
          "Content-type": "application/json",
        },
        body: JSON.stringify({ message: toSend }),
      });
      if(!response.body) return;
      const SplId = `${Date.now()}-assistant`
      const llmReply: message = {
        from: "assistant",
        key: SplId,
        value: "",
      };
      
      setVisibleMessages((prev) => [...prev, llmReply]);
      const reader = response.body.getReader();
      const decoder = new TextDecoder()
      while(true){
        const {done, value} = await reader.read();
    
        if(done) break;
        const chunk = decoder.decode(value);
        if(chunk.startsWith("data:")){
          const data = JSON.parse(chunk.slice(6).trim());
          appendToMessageByKey(SplId, data.content);
        }

      }
       
      if (!response.ok) {
        setStatus("error");
        
        return;
      }

      setStatus("idle");
      // setVisibleMessages((prev) => [...prev, llmReply]);
    } catch (error) {
      console.log(error);
      setStatus("error");
    } finally {
      setStatus("idle");
    }
  };

  return (
    <div className="h-[full] min-h-screen w-full flex items-center justify-center">
      <div className="max-w-4xl mx-auto p-6 relative size-full rounded-lg border h-150">
        <div className="flex flex-col h-full">
          <Conversation className="relative size-full">
            <ConversationContent>
              {visibleMessages.length === 0 ? (
                <ConversationEmptyState
                  description="Messages will appear here as the conversation progresses with streaming."
                  icon={<MessageSquare className="size-6" />}
                  title="Start a conversation"
                />
              ) : (
                visibleMessages.map(({ key, value, from }) => (
                  <Message from={from} key={key}>
                    <MessageContent>
                      {value.split("\n").map((line, index) => {
                        const parts = [];
                        let lastIndex = 0;
                        const regex = /###\s+(.+?)(?=\n|$)|---|\*\*(.+?)\*\*|\*(.+?)\*/g;
                        let match;

                        while ((match = regex.exec(line)) !== null) {
                          if (match.index > lastIndex) {
                          parts.push(line.substring(lastIndex, match.index));
                          }
                          if (match[0].startsWith("###")) {
                          parts.push(
                            <h1 key={match.index} className="text-2xl font-bold mt-4 mb-2">
                            {match[1]}
                            </h1>
                          );
                          } else if (match[0] === "---") {
                          parts.push(<hr key={match.index} className="my-4 border-gray-300" />);
                          } else if (match[2]) {
                          parts.push(
                            <strong key={match.index}>{match[2]}</strong>
                          );
                          } else if (match[3]) {
                          parts.push(
                            <em key={match.index}>{match[3]}</em>
                          );
                          }
                          lastIndex = regex.lastIndex;
                        }

                        if (lastIndex < line.length) {
                          parts.push(line.substring(lastIndex));
                        }

                        return (
                          <div key={index}>
                            {parts.length > 0 ? parts : line}
                          </div>
                        );
                      })}
                    </MessageContent>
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
              status={status === "streaming" ? "streaming" : "ready"}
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
