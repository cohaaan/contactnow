import { useEffect } from 'react';
import { BrowserRouter, Routes, Route, Navigate } from 'react-router-dom';
import { Login } from './pages/Login';
import { Signup } from './pages/Signup';
import { Workspace } from './pages/Workspace';
import { useStore } from './store/useStore';
import { authApi, workspacesApi } from './api/client';

function App() {
  const user = useStore((state) => state.user);
  const setUser = useStore((state) => state.setUser);
  const setWorkspaces = useStore((state) => state.setWorkspaces);
  const workspaces = useStore((state) => state.workspaces);

  useEffect(() => {
    checkAuth();
  }, []);

  useEffect(() => {
    if (user) {
      loadWorkspaces();
    }
  }, [user]);

  const checkAuth = async () => {
    try {
      const response: any = await authApi.getMe();
      setUser(response.data.user);
    } catch (error) {
      // Not authenticated
      console.log('Not authenticated');
    }
  };

  const loadWorkspaces = async () => {
    try {
      const response: any = await workspacesApi.list();
      setWorkspaces(response.data.workspaces);
    } catch (error) {
      console.error('Failed to load workspaces:', error);
    }
  };

  return (
    <BrowserRouter>
      <Routes>
        <Route
          path="/login"
          element={user ? <Navigate to="/" /> : <Login />}
        />
        <Route
          path="/signup"
          element={user ? <Navigate to="/" /> : <Signup />}
        />
        <Route
          path="/"
          element={
            user ? (
              workspaces.length > 0 ? (
                <Navigate to={`/workspace/${workspaces[0].id}`} />
              ) : (
                <div className="min-h-screen flex items-center justify-center">
                  <div className="text-center">
                    <h1 className="text-2xl font-bold mb-4">Welcome to WorkHub!</h1>
                    <p className="text-gray-600 mb-4">
                      You're not part of any workspace yet.
                    </p>
                    <p className="text-sm text-gray-500">
                      Create a workspace or ask for an invitation.
                    </p>
                  </div>
                </div>
              )
            ) : (
              <Navigate to="/login" />
            )
          }
        />
        <Route
          path="/workspace/:workspaceId"
          element={user ? <Workspace /> : <Navigate to="/login" />}
        />
        <Route
          path="/workspace/:workspaceId/channel/:channelId"
          element={user ? <Workspace /> : <Navigate to="/login" />}
        />
        <Route path="*" element={<Navigate to="/" />} />
      </Routes>
    </BrowserRouter>
  );
}

export default App;
