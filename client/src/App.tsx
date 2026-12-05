import React, { useCallback, useEffect, useRef, useState } from 'react';
import { AlertCircle, X } from 'lucide-react';
import {
  BlackMarketDealType,
  ClientGameState,
  GameMode,
  JoinRoomResult,
} from '../../shared/types';
import {
  clearSession,
  emitWithAck,
  loadSession,
  saveSession,
  socket,
} from './socket';
import { Lobby } from './components/Lobby';
import { GameTable } from './components/GameTable';
import { WinnerScreen } from './components/WinnerScreen';
import { RulebookModal } from './components/modals/RulebookModal';

export const App: React.FC = () => {
  const [connected, setConnected] = useState<boolean>(socket.connected);
  const [gameState, setGameState] = useState<ClientGameState | null>(null);
  const [serverTimeOffset, setServerTimeOffset] = useState<number>(0);
  const [errorToast, setErrorToast] = useState<string | null>(null);
  const [showRulebook, setShowRulebook] = useState<boolean>(false);
  const toastTimerRef = useRef<ReturnType<typeof setTimeout> | null>(null);

  const showError = useCallback((msg: string) => {
    setErrorToast(msg);
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => setErrorToast(null), 4000);
  }, []);

  // Socket lifecycle & automatic session reconnect
  useEffect(() => {
    const attemptReconnect = async () => {
      const saved = loadSession();
      if (!saved) return;
      const res = await emitWithAck<JoinRoomResult>('room:reconnect', {
        roomCode: saved.roomCode,
        reconnectToken: saved.reconnectToken,
      });
      if (!res.ok) {
        clearSession();
        setGameState(null);
      }
    };

    const onConnect = () => {
      setConnected(true);
      void attemptReconnect();
    };

    const onDisconnect = () => {
      setConnected(false);
    };

    const onGameState = (state: ClientGameState) => {
      setServerTimeOffset(state.serverTime - Date.now());
      setGameState(state);
    };

    socket.on('connect', onConnect);
    socket.on('disconnect', onDisconnect);
    socket.on('game:state', onGameState);

    if (socket.connected) {
      void attemptReconnect();
    }

    return () => {
      socket.off('connect', onConnect);
      socket.off('disconnect', onDisconnect);
      socket.off('game:state', onGameState);
    };
  }, []);

  const handleCreateRoom = async (name: string) => {
    const res = await emitWithAck<JoinRoomResult>('room:create', { name });
    if (!res.ok || !res.data) {
      showError(res.error ?? 'ไม่สามารถสร้างห้องได้');
      return;
    }
    saveSession({
      roomCode: res.data.roomCode,
      playerId: res.data.playerId,
      reconnectToken: res.data.reconnectToken,
      name,
    });
  };

  const handleJoinRoom = async (roomCode: string, name: string) => {
    const res = await emitWithAck<JoinRoomResult>('room:join', {
      roomCode,
      name,
    });
    if (!res.ok || !res.data) {
      showError(res.error ?? 'ไม่สามารถเข้าร่วมห้องได้');
      return;
    }
    saveSession({
      roomCode: res.data.roomCode,
      playerId: res.data.playerId,
      reconnectToken: res.data.reconnectToken,
      name,
    });
  };

  const handleLeaveRoom = async () => {
    await emitWithAck('room:leave');
    clearSession();
    setGameState(null);
  };

  const handleSetMode = async (mode: GameMode) => {
    const res = await emitWithAck('lobby:setMode', { mode });
    if (!res.ok && res.error) showError(res.error);
  };

  const handleKick = async (targetId: string) => {
    const res = await emitWithAck('lobby:kick', { targetId });
    if (!res.ok && res.error) showError(res.error);
  };

  const handleStartGame = async () => {
    const res = await emitWithAck('game:start');
    if (!res.ok && res.error) showError(res.error);
  };

  const handleReturnLobby = async () => {
    const res = await emitWithAck('game:returnLobby');
    if (!res.ok && res.error) showError(res.error);
  };

  const handlePlayCard = async (cardId: string, targetId?: string) => {
    const res = await emitWithAck('game:playCard', { cardId, targetId });
    if (!res.ok && res.error) showError(res.error);
  };

  const handleBlackMarket = async (
    dealType: BlackMarketDealType,
    coinCardIds: string[],
    targetId?: string
  ) => {
    const res = await emitWithAck('game:blackMarket', {
      dealType,
      coinCardIds,
      targetId,
    });
    if (!res.ok && res.error) {
      showError(res.error);
      throw new Error(res.error);
    }
  };

  const handlePassWindow = async () => {
    const res = await emitWithAck('game:passWindow');
    if (!res.ok && res.error) showError(res.error);
  };

  const handleDraw = async () => {
    const res = await emitWithAck('game:draw');
    if (!res.ok && res.error) showError(res.error);
  };

  const handleFinishSeeFuture = async (orderedCardIds?: string[]) => {
    const res = await emitWithAck('game:finishSeeFuture', { orderedCardIds });
    if (!res.ok && res.error) showError(res.error);
  };

  const handleRespondFavor = async (cardId: string) => {
    const res = await emitWithAck('game:respondFavor', { cardId });
    if (!res.ok && res.error) showError(res.error);
  };

  const handleDefuse = async (shield: 'BAILOUT' | 'TYCOON_SHIELD') => {
    const res = await emitWithAck('game:defuse', { shield });
    if (!res.ok && res.error) showError(res.error);
  };

  const handleReinsert = async (position: number | 'RANDOM') => {
    const res = await emitWithAck('game:reinsert', { position });
    if (!res.ok && res.error) showError(res.error);
  };

  return (
    <div className="min-h-screen bg-[#0B0F19] text-slate-100">
      {/* Global Error Toast */}
      {errorToast && (
        <div className="fixed top-4 inset-x-0 z-[60] px-4 flex justify-center pointer-events-none">
          <div className="pointer-events-auto max-w-md w-full bg-rose-950/95 border border-rose-500/70 text-rose-100 px-4 py-3 rounded-2xl shadow-2xl flex items-center justify-between gap-3 animate-slide-up">
            <div className="flex items-center gap-2 text-xs sm:text-sm font-semibold">
              <AlertCircle className="w-4 h-4 text-rose-400 shrink-0" />
              <span>{errorToast}</span>
            </div>
            <button
              type="button"
              onClick={() => setErrorToast(null)}
              className="p-1 rounded-lg hover:bg-rose-800/60 text-rose-300 shrink-0"
            >
              <X className="w-4 h-4" />
            </button>
          </div>
        </div>
      )}

      {/* Main Screen Switch */}
      {!gameState || gameState.phase === 'LOBBY' ? (
        <Lobby
          gameState={gameState}
          connected={connected}
          onCreateRoom={handleCreateRoom}
          onJoinRoom={handleJoinRoom}
          onSetMode={handleSetMode}
          onStartGame={handleStartGame}
          onKickPlayer={handleKick}
          onLeaveRoom={handleLeaveRoom}
          onOpenRulebook={() => setShowRulebook(true)}
        />
      ) : gameState.phase === 'GAME_OVER' ? (
        <WinnerScreen
          state={gameState}
          onPlayAgain={handleStartGame}
          onReturnLobby={handleReturnLobby}
        />
      ) : (
        <GameTable
          state={gameState}
          serverTimeOffset={serverTimeOffset}
          onPlayCard={handlePlayCard}
          onBlackMarket={handleBlackMarket}
          onPassWindow={handlePassWindow}
          onDraw={handleDraw}
          onFinishSeeFuture={handleFinishSeeFuture}
          onRespondFavor={handleRespondFavor}
          onDefuse={handleDefuse}
          onReinsert={handleReinsert}
          onEliminateDisconnected={handleKick}
          onLeaveRoom={handleLeaveRoom}
          onOpenRulebook={() => setShowRulebook(true)}
        />
      )}

      {/* Rulebook Modal */}
      {showRulebook && <RulebookModal onClose={() => setShowRulebook(false)} />}
    </div>
  );
};

export default App;
