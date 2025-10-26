import { useStore } from '../../store/useStore';
import { useNavigate } from 'react-router-dom';

export const Sidebar = () => {
  const navigate = useNavigate();
  const channels = useStore((state) => state.channels);
  const currentChannel = useStore((state) => state.currentChannel);
  const currentWorkspace = useStore((state) => state.currentWorkspace);
  const dmGroups = useStore((state) => state.dmGroups);
  const setCurrentChannel = useStore((state) => state.setCurrentChannel);

  const handleChannelClick = (channelId: string) => {
    const channel = channels.find((c) => c.id === channelId);
    if (channel) {
      setCurrentChannel(channel);
      navigate(`/workspace/${currentWorkspace?.id}/channel/${channelId}`);
    }
  };

  return (
    <div className="w-64 bg-purple-900 text-white flex flex-col h-screen">
      {/* Workspace Header */}
      <div className="p-4 border-b border-purple-800">
        <h1 className="text-xl font-bold truncate">{currentWorkspace?.name || 'WorkHub'}</h1>
      </div>

      {/* Channels Section */}
      <div className="flex-1 overflow-y-auto">
        <div className="p-2">
          <div className="flex items-center justify-between px-2 py-1 text-sm font-semibold">
            <span>Channels</span>
            <button className="hover:bg-purple-800 rounded px-1">+</button>
          </div>

          <div className="mt-1">
            {channels.map((channel) => (
              <button
                key={channel.id}
                onClick={() => handleChannelClick(channel.id)}
                className={`w-full text-left px-2 py-1 rounded flex items-center gap-2 ${
                  currentChannel?.id === channel.id
                    ? 'bg-purple-700'
                    : 'hover:bg-purple-800'
                }`}
              >
                <span className="text-gray-400">#</span>
                <span className="truncate">{channel.name}</span>
                {(channel.unreadCount ?? 0) > 0 && (
                  <span className="ml-auto bg-red-500 text-white text-xs rounded-full px-2 py-0.5">
                    {channel.unreadCount}
                  </span>
                )}
              </button>
            ))}
          </div>
        </div>

        {/* Direct Messages Section */}
        <div className="p-2 mt-4">
          <div className="flex items-center justify-between px-2 py-1 text-sm font-semibold">
            <span>Direct Messages</span>
            <button className="hover:bg-purple-800 rounded px-1">+</button>
          </div>

          <div className="mt-1">
            {dmGroups.map((group) => (
              <button
                key={group.id}
                className="w-full text-left px-2 py-1 rounded hover:bg-purple-800 flex items-center gap-2"
              >
                <span className="w-2 h-2 bg-green-500 rounded-full"></span>
                <span className="truncate">
                  {group.members?.map((m) => m.displayName).join(', ')}
                </span>
              </button>
            ))}
          </div>
        </div>
      </div>
    </div>
  );
};
