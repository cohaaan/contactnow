import { useState, useRef, KeyboardEvent } from 'react';
import { messagesApi } from '../../api/client';
import { useStore } from '../../store/useStore';

interface MessageInputProps {
  channelId: string;
}

export const MessageInput = ({ channelId }: MessageInputProps) => {
  const [text, setText] = useState('');
  const [isSending, setIsSending] = useState(false);
  const textareaRef = useRef<HTMLTextAreaElement>(null);
  const addMessage = useStore((state) => state.addMessage);

  const handleSend = async () => {
    if (!text.trim() || isSending) return;

    setIsSending(true);
    try {
      const response: any = await messagesApi.create(channelId, text.trim());
      addMessage(channelId, response.data.message);
      setText('');
      textareaRef.current?.focus();
    } catch (error) {
      console.error('Failed to send message:', error);
      alert('Failed to send message');
    } finally {
      setIsSending(false);
    }
  };

  const handleKeyDown = (e: KeyboardEvent<HTMLTextAreaElement>) => {
    if (e.key === 'Enter' && !e.shiftKey) {
      e.preventDefault();
      handleSend();
    }
  };

  return (
    <div className="border-t border-gray-200 p-4">
      <div className="border border-gray-300 rounded-lg">
        <textarea
          ref={textareaRef}
          value={text}
          onChange={(e) => setText(e.target.value)}
          onKeyDown={handleKeyDown}
          placeholder={`Message #${channelId}`}
          className="w-full p-3 resize-none focus:outline-none"
          rows={3}
          disabled={isSending}
        />

        <div className="flex items-center justify-between px-3 pb-2">
          <div className="flex gap-2">
            <button className="p-1 hover:bg-gray-100 rounded" title="Format">
              <span className="text-gray-600">B</span>
            </button>
            <button className="p-1 hover:bg-gray-100 rounded" title="Emoji">
              😊
            </button>
            <button className="p-1 hover:bg-gray-100 rounded" title="Attach">
              📎
            </button>
          </div>

          <button
            onClick={handleSend}
            disabled={!text.trim() || isSending}
            className="px-4 py-1 bg-purple-600 text-white rounded hover:bg-purple-700 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {isSending ? 'Sending...' : 'Send'}
          </button>
        </div>
      </div>
    </div>
  );
};
