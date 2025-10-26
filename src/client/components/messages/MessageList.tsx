import { useEffect, useRef } from 'react';
import { useStore } from '../../store/useStore';
import { Message } from './Message';
import { messagesApi } from '../../api/client';

export const MessageList = ({ channelId }: { channelId: string }) => {
  const messages = useStore((state) => state.messages[channelId] || []);
  const setMessages = useStore((state) => state.setMessages);
  const messagesEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    loadMessages();
  }, [channelId]);

  useEffect(() => {
    scrollToBottom();
  }, [messages]);

  const loadMessages = async () => {
    try {
      const response: any = await messagesApi.list(channelId);
      setMessages(channelId, response.data.messages);
    } catch (error) {
      console.error('Failed to load messages:', error);
    }
  };

  const scrollToBottom = () => {
    messagesEndRef.current?.scrollIntoView({ behavior: 'smooth' });
  };

  return (
    <div className="flex-1 overflow-y-auto p-4 space-y-4">
      {messages.map((message) => (
        <Message key={message.id} message={message} />
      ))}
      <div ref={messagesEndRef} />
    </div>
  );
};
