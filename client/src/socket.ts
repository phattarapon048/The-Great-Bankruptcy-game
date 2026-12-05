import { io, Socket } from 'socket.io-client';
import { SocketAck } from '../../shared/types';

export const socket: Socket = io(undefined, {
  autoConnect: true,
  transports: ['websocket', 'polling'],
  reconnection: true,
  reconnectionAttempts: Infinity,
  reconnectionDelay: 1000,
});

export function emitWithAck<T = undefined>(
  event: string,
  payload?: unknown
): Promise<SocketAck<T>> {
  return new Promise((resolve) => {
    if (payload === undefined) {
      socket.emit(event, (res: SocketAck<T>) => resolve(res));
    } else {
      socket.emit(event, payload, (res: SocketAck<T>) => resolve(res));
    }
  });
}

const SESSION_KEY = 'tgb_session_v1';

export interface SavedSession {
  roomCode: string;
  playerId: string;
  reconnectToken: string;
  name: string;
}

export function saveSession(session: SavedSession): void {
  try {
    sessionStorage.setItem(SESSION_KEY, JSON.stringify(session));
  } catch {
    // ignore storage errors
  }
}

export function loadSession(): SavedSession | null {
  try {
    const raw = sessionStorage.getItem(SESSION_KEY);
    if (!raw) return null;
    return JSON.parse(raw) as SavedSession;
  } catch {
    return null;
  }
}

export function clearSession(): void {
  try {
    sessionStorage.removeItem(SESSION_KEY);
  } catch {
    // ignore
  }
}
