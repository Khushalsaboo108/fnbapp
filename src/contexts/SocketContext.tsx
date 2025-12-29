import React, {
  createContext,
  useEffect,
  useContext,
  useState,
  ReactNode,
} from 'react';
import connectSocket from '../configs/socket.config';
import {Socket} from 'socket.io-client';
import {useAuth} from './AuthContext';

interface SocketContextType {
  socket: Socket | null;
}

const SocketContext = createContext<SocketContextType | null>(null);

export const useSocket = (): Socket | null => {
  const context = useContext(SocketContext);
  if (!context) {
    throw new Error('useSocket must be used within a SocketProvider');
  }
  return context.socket;
};

export const SocketProvider = ({children}: {children: ReactNode}) => {
  const [socket, setSocket] = useState<Socket | null>(null);
  const {session, authLoading} = useAuth();

  useEffect(() => {
    let isMounted = true;
    let nextSocket: Socket | null = null;

    const initializeSocket = async () => {
      if (authLoading) {
        return;
      }

      if (!session?.refreshToken) {
        setSocket(prev => {
          prev?.disconnect();
          return null;
        });
        return;
      }

      nextSocket = await connectSocket(session.refreshToken);

      if (!isMounted || !nextSocket) {
        return;
      }

      setSocket(prev => {
        prev?.disconnect();
        return nextSocket!;
      });
    };

    initializeSocket();

    return () => {
      isMounted = false;
      nextSocket?.disconnect();
    };
  }, [session?.refreshToken, authLoading]);

  useEffect(() => {
    return () => {
      socket?.disconnect();
    };
  }, [socket]);

  return (
    <SocketContext.Provider value={{socket}}>{children}</SocketContext.Provider>
  );
};
