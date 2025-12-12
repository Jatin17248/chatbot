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

      const response = await fetch("/api/chat", {
        method: "POST",
        headers: {
          "Content-type": "application/json",
        },
        body: JSON.stringify({ message: toSend }),
      });
      const data = await response.json();
      if (!response.ok) {
        setStatus("error");
        console.log(data.message);
        return;
      }

      const llmReply: message = {
        from: "assistant",
        key: `${Date.now()}-assistant`,
       value: data.message.content
        // value: typeof data.message === "string" ? data.message : JSON.stringify(data.message, null, 2),
      };
      setStatus("idle");
      setVisibleMessages((prev) => [...prev, llmReply]);
    } catch (error) {
      console.log(error);
      setStatus("error");
    } finally {
      setStatus("idle");
    }
  };

  return (
    <div className="h-[full] min-h-screen w-full flex items-center flex-col justify-center">
     
      <div className="max-w-4xl mx-auto p-6 relative size-full rounded-lg border h-150">
        <div className="flex flex-col h-full">
          <Conversation className="relative size-full">
            <ConversationContent>
              {visibleMessages.length === 0 ? (
                <ConversationEmptyState
                  description="Messages will appear here as the conversation progresses without streaming."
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
                        const regex = /\*\*(.+?)\*\*|\*(.+?)\*/g;
                        let match;

                        while ((match = regex.exec(line)) !== null) {
                          if (match.index > lastIndex) {
                            parts.push(line.substring(lastIndex, match.index));
                          }
                          parts.push(
                            match[1] ? (
                              <strong key={match.index}>{match[1]}</strong>
                            ) : (
                              <em key={match.index}>{match[2]}</em>
                            )
                          );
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
