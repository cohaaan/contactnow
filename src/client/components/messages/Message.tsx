import { Message as MessageType } from '../../../shared/types';
import { formatDistanceToNow } from '../../utils/dateUtils';

interface MessageProps {
  message: MessageType;
}

export const Message = ({ message }: MessageProps) => {
  const formatTime = (date: Date) => {
    const dateObj = new Date(date);
    return dateObj.toLocaleTimeString('en-US', {
      hour: '2-digit',
      minute: '2-digit',
    });
  };

  return (
    <div className="group hover:bg-gray-50 px-4 py-2 rounded">
      <div className="flex gap-3">
        {/* Avatar */}
        <div className="w-10 h-10 rounded bg-purple-500 flex items-center justify-center text-white font-bold flex-shrink-0">
          {message.user?.displayName?.charAt(0).toUpperCase() || 'U'}
        </div>

        {/* Content */}
        <div className="flex-1 min-w-0">
          <div className="flex items-baseline gap-2">
            <span className="font-bold text-sm">{message.user?.displayName || 'Unknown User'}</span>
            <span className="text-xs text-gray-500">{formatTime(message.createdAt)}</span>
          </div>

          <div className="text-sm mt-1 whitespace-pre-wrap break-words">
            {message.text}
          </div>

          {/* Reactions */}
          {message.reactions && message.reactions.length > 0 && (
            <div className="flex gap-1 mt-2">
              {message.reactions.map((reaction, idx) => (
                <button
                  key={idx}
                  className="px-2 py-1 bg-gray-100 hover:bg-gray-200 rounded-full text-xs flex items-center gap-1"
                >
                  <span>{reaction.emoji}</span>
                  <span className="text-gray-600">1</span>
                </button>
              ))}
            </div>
          )}

          {/* Thread replies count */}
          {message.replyCount && message.replyCount > 0 && (
            <button className="text-xs text-purple-600 hover:underline mt-2">
              {message.replyCount} {message.replyCount === 1 ? 'reply' : 'replies'}
            </button>
          )}
        </div>

        {/* Action buttons (shown on hover) */}
        <div className="hidden group-hover:flex items-start gap-1">
          <button className="p-1 hover:bg-gray-200 rounded" title="Add reaction">
            😊
          </button>
          <button className="p-1 hover:bg-gray-200 rounded" title="Reply in thread">
            💬
          </button>
          <button className="p-1 hover:bg-gray-200 rounded" title="More">
            ⋮
          </button>
        </div>
      </div>
    </div>
  );
};
