import { useEffect } from 'react';
import { useParams } from 'react-router-dom';
import { Sidebar } from '../components/layout/Sidebar';
import { ChannelHeader } from '../components/layout/ChannelHeader';
import { MessageList } from '../components/messages/MessageList';
import { MessageInput } from '../components/messages/MessageInput';
import { useStore } from '../store/useStore';
import { workspacesApi, channelsApi } from '../api/client';
import { useSocket } from '../hooks/useSocket';

export const Workspace = () => {
  const { workspaceId, channelId } = useParams();
  const setCurrentWorkspace = useStore((state) => state.setCurrentWorkspace);
  const setChannels = useStore((state) => state.setChannels);
  const setCurrentChannel = useStore((state) => state.setCurrentChannel);
  const channels = useStore((state) => state.channels);
  const user = useStore((state) => state.user);

  const { joinWorkspace, joinChannel } = useSocket(user ? 'token' : null);

  useEffect(() => {
    if (workspaceId) {
      loadWorkspace();
      loadChannels();
      joinWorkspace(workspaceId);
    }
  }, [workspaceId]);

  useEffect(() => {
    if (channelId) {
      const channel = channels.find((c) => c.id === channelId);
      if (channel) {
        setCurrentChannel(channel);
        joinChannel(channelId);
      }
    }
  }, [channelId, channels]);

  const loadWorkspace = async () => {
    try {
      const response: any = await workspacesApi.get(workspaceId!);
      setCurrentWorkspace(response.data.workspace);
    } catch (error) {
      console.error('Failed to load workspace:', error);
    }
  };

  const loadChannels = async () => {
    try {
      const response: any = await channelsApi.list(workspaceId!);
      setChannels(response.data.channels);
    } catch (error) {
      console.error('Failed to load channels:', error);
    }
  };

  if (!channelId) {
    return (
      <div className="flex h-screen">
        <Sidebar />
        <div className="flex-1 flex items-center justify-center text-gray-500">
          Select a channel to start messaging
        </div>
      </div>
    );
  }

  return (
    <div className="flex h-screen">
      <Sidebar />
      <div className="flex-1 flex flex-col">
        <ChannelHeader />
        <MessageList channelId={channelId} />
        <MessageInput channelId={channelId} />
      </div>
    </div>
  );
};
