import { useStore } from '../../store/useStore';

export const ChannelHeader = () => {
  const currentChannel = useStore((state) => state.currentChannel);

  if (!currentChannel) return null;

  return (
    <div className="h-14 border-b border-gray-200 flex items-center justify-between px-4 bg-white">
      <div className="flex items-center gap-2">
        <h2 className="text-lg font-bold">#{currentChannel.name}</h2>
        {currentChannel.topic && (
          <span className="text-sm text-gray-600 border-l pl-2 ml-2">
            {currentChannel.topic}
          </span>
        )}
      </div>

      <div className="flex items-center gap-2">
        <button className="px-3 py-1 text-sm border rounded hover:bg-gray-50">
          Members
        </button>
        <button className="px-3 py-1 text-sm border rounded hover:bg-gray-50">
          Search
        </button>
        <button className="px-3 py-1 text-sm border rounded hover:bg-gray-50">
          Settings
        </button>
      </div>
    </div>
  );
};
