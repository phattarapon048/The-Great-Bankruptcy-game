import path from 'path';
import fs from 'fs';
import http from 'http';
import express from 'express';
import cors from 'cors';
import { Server } from 'socket.io';
import { GameEngine } from './gameEngine';
import {
  BlackMarketDealType,
  GameMode,
  JoinRoomResult,
  RoomSettings,
  SocketAck,
  TableReaction,
  TableThemeId,
} from '../../shared/types';

const PORT = Number(process.env.PORT) || 3000;

const app = express();
app.use(cors());
app.use(express.json());

const httpServer = http.createServer(app);
const io = new Server(httpServer, {
  cors: {
    origin: '*',
    methods: ['GET', 'POST'],
  },
});

const engine = new GameEngine(
  (roomCode) => {
    broadcastRoomState(roomCode);
  },
  5000,
  {
    onReaction: (roomCode, reaction) => {
      broadcastReaction(roomCode, reaction);
    },
  }
);

function broadcastRoomState(roomCode: string): void {
  const room = engine.getRoom(roomCode);
  if (!room) return;

  for (const player of room.players) {
    if (!player.socketId) continue;
    const state = engine.getClientState(roomCode, player.id);
    if (state) {
      io.to(player.socketId).emit('game:state', state);
    }
  }
}

function broadcastReaction(roomCode: string, reaction: TableReaction): void {
  const room = engine.getRoom(roomCode);
  if (!room) return;

  for (const player of room.players) {
    if (!player.socketId) continue;
    io.to(player.socketId).emit('table:reaction', reaction);
  }
}

app.get('/api/health', (_req, res) => {
  res.json({ ok: true, status: 'running', version: '2.0', timestamp: Date.now() });
});

// Cached Soft Female Thai TTS Proxy (Natural Thai Female Voice, zero extra deps)
const ttsCache = new Map<string, Buffer>();
const MAX_TTS_CACHE = 120;

app.get('/api/tts', async (req, res) => {
  try {
    const raw = typeof req.query.q === 'string' ? req.query.q : '';
    const text = raw.trim().slice(0, 190);
    if (!text) {
      res.status(400).end();
      return;
    }

    const cached = ttsCache.get(text);
    if (cached) {
      res.setHeader('Content-Type', 'audio/mpeg');
      res.setHeader('Cache-Control', 'public, max-age=86400');
      res.send(cached);
      return;
    }

    const ttsUrl = `https://translate.google.com/translate_tts?ie=UTF-8&tl=th&client=tw-ob&q=${encodeURIComponent(
      text
    )}`;
    const upstream = await fetch(ttsUrl, {
      headers: {
        'User-Agent':
          'Mozilla/5.0 (Windows NT 10.0; Win64; x64) AppleWebKit/537.36 (KHTML, like Gecko) Chrome/124.0.0.0 Safari/537.36',
      },
    });
    if (!upstream.ok) {
      res.status(502).end();
      return;
    }

    const buf = Buffer.from(await upstream.arrayBuffer());
    if (buf.length > 0 && buf.length < 300_000) {
      if (ttsCache.size >= MAX_TTS_CACHE) {
        const oldestKey = ttsCache.keys().next().value;
        if (oldestKey) ttsCache.delete(oldestKey);
      }
      ttsCache.set(text, buf);
    }

    res.setHeader('Content-Type', 'audio/mpeg');
    res.setHeader('Cache-Control', 'public, max-age=86400');
    res.send(buf);
  } catch {
    res.status(502).end();
  }
});

// Serve built client static files in production
const candidateClientDirs = [
  path.resolve(__dirname, '../../../../client/dist'), // from server/dist/server/src
  path.resolve(__dirname, '../../client/dist'),       // from server/src
  path.resolve(process.cwd(), 'client/dist'),         // from repo root
];
const clientDistDir = candidateClientDirs.find((dir) =>
  fs.existsSync(path.join(dir, 'index.html'))
);

if (clientDistDir) {
  app.use(express.static(clientDistDir));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/socket.io') || req.path.startsWith('/api')) {
      return next();
    }
    res.sendFile(path.join(clientDistDir, 'index.html'));
  });
}

io.on('connection', (socket) => {
  const safeAck = <T>(
    ack: ((res: SocketAck<T>) => void) | undefined,
    fn: () => T
  ) => {
    try {
      const data = fn();
      ack?.({ ok: true, data });
    } catch (err) {
      const message =
        err instanceof Error ? err.message : 'เกิดข้อผิดพลาดที่ไม่คาดคิด';
      ack?.({ ok: false, error: message });
    }
  };

  socket.on(
    'room:create',
    (
      payload: { name: string; avatarId?: string },
      ack?: (res: SocketAck<JoinRoomResult>) => void
    ) => {
      safeAck(ack, () =>
        engine.createRoom(payload?.name ?? '', socket.id, payload?.avatarId)
      );
    }
  );

  socket.on(
    'room:join',
    (
      payload: { roomCode: string; name: string; avatarId?: string },
      ack?: (res: SocketAck<JoinRoomResult>) => void
    ) => {
      safeAck(ack, () =>
        engine.joinRoom(
          payload?.roomCode ?? '',
          payload?.name ?? '',
          socket.id,
          payload?.avatarId
        )
      );
    }
  );

  socket.on(
    'room:reconnect',
    (
      payload: { roomCode: string; reconnectToken: string },
      ack?: (res: SocketAck<JoinRoomResult>) => void
    ) => {
      safeAck(ack, () =>
        engine.reconnectPlayer(
          payload?.roomCode ?? '',
          payload?.reconnectToken ?? '',
          socket.id
        )
      );
    }
  );

  socket.on('room:leave', (ack?: (res: SocketAck) => void) => {
    safeAck(ack, () => {
      engine.leaveRoom(socket.id);
      return undefined;
    });
  });

  socket.on(
    'lobby:setMode',
    (payload: { mode: GameMode }, ack?: (res: SocketAck) => void) => {
      safeAck(ack, () => {
        const mem = engine.getSocketMembership(socket.id);
        if (!mem) throw new Error('คุณไม่ได้อยู่ในห้องใดๆ');
        engine.setGameMode(mem.roomCode, mem.playerId, payload.mode);
        return undefined;
      });
    }
  );

  socket.on(
    'lobby:setSettings',
    (payload: Partial<RoomSettings>, ack?: (res: SocketAck) => void) => {
      safeAck(ack, () => {
        const mem = engine.getSocketMembership(socket.id);
        if (!mem) throw new Error('คุณไม่ได้อยู่ในห้องใดๆ');
        engine.updateSettings(mem.roomCode, mem.playerId, payload ?? {});
        return undefined;
      });
    }
  );

  socket.on(
    'room:setTheme',
    (payload: { themeId: TableThemeId }, ack?: (res: SocketAck) => void) => {
      safeAck(ack, () => {
        const mem = engine.getSocketMembership(socket.id);
        if (!mem) throw new Error('คุณไม่ได้อยู่ในห้องใดๆ');
        engine.setRoomTheme(mem.roomCode, mem.playerId, payload?.themeId);
        return undefined;
      });
    }
  );

  socket.on(
    'lobby:setAvatar',
    (payload: { avatarId: string }, ack?: (res: SocketAck) => void) => {
      safeAck(ack, () => {
        const mem = engine.getSocketMembership(socket.id);
        if (!mem) throw new Error('คุณไม่ได้อยู่ในห้องใดๆ');
        engine.setAvatar(mem.roomCode, mem.playerId, payload.avatarId);
        return undefined;
      });
    }
  );

  socket.on('lobby:addBot', (ack?: (res: SocketAck) => void) => {
    safeAck(ack, () => {
      const mem = engine.getSocketMembership(socket.id);
      if (!mem) throw new Error('คุณไม่ได้อยู่ในห้องใดๆ');
      engine.addBot(mem.roomCode, mem.playerId);
      return undefined;
    });
  });

  socket.on(
    'lobby:kick',
    (payload: { targetId: string }, ack?: (res: SocketAck) => void) => {
      safeAck(ack, () => {
        const mem = engine.getSocketMembership(socket.id);
        if (!mem) throw new Error('คุณไม่ได้อยู่ในห้องใดๆ');
        engine.kickDisconnectedInLobby(mem.roomCode, mem.playerId, payload.targetId);
        return undefined;
      });
    }
  );

  socket.on(
    'table:chat',
    (payload: { text: string }, ack?: (res: SocketAck) => void) => {
      safeAck(ack, () => {
        const mem = engine.getSocketMembership(socket.id);
        if (!mem) throw new Error('คุณไม่ได้อยู่ในห้องใดๆ');
        engine.sendChat(mem.roomCode, mem.playerId, payload?.text ?? '');
        return undefined;
      });
    }
  );

  socket.on(
    'table:react',
    (payload: { emoji: string; phrase?: string }, ack?: (res: SocketAck) => void) => {
      safeAck(ack, () => {
        const mem = engine.getSocketMembership(socket.id);
        if (!mem) throw new Error('คุณไม่ได้อยู่ในห้องใดๆ');
        engine.sendReaction(
          mem.roomCode,
          mem.playerId,
          payload?.emoji ?? '',
          payload?.phrase
        );
        return undefined;
      });
    }
  );

  socket.on('game:start', (ack?: (res: SocketAck) => void) => {
    safeAck(ack, () => {
      const mem = engine.getSocketMembership(socket.id);
      if (!mem) throw new Error('คุณไม่ได้อยู่ในห้องใดๆ');
      engine.startGame(mem.roomCode, mem.playerId);
      return undefined;
    });
  });

  socket.on(
    'game:pickDraftCeo',
    (payload: { avatarId: string }, ack?: (res: SocketAck) => void) => {
      safeAck(ack, () => {
        const mem = engine.getSocketMembership(socket.id);
        if (!mem) throw new Error('คุณไม่ได้อยู่ในห้องใดๆ');
        engine.pickDraftCeo(mem.roomCode, mem.playerId, payload?.avatarId ?? '');
        return undefined;
      });
    }
  );

  socket.on(
    'game:useCeoSkill',
    (payload: { targetId?: string }, ack?: (res: SocketAck) => void) => {
      safeAck(ack, () => {
        const mem = engine.getSocketMembership(socket.id);
        if (!mem) throw new Error('คุณไม่ได้อยู่ในห้องใดๆ');
        engine.useCeoSkill(mem.roomCode, mem.playerId, payload?.targetId);
        return undefined;
      });
    }
  );

  socket.on('game:returnLobby', (ack?: (res: SocketAck) => void) => {
    safeAck(ack, () => {
      const mem = engine.getSocketMembership(socket.id);
      if (!mem) throw new Error('คุณไม่ได้อยู่ในห้องใดๆ');
      engine.returnToLobby(mem.roomCode, mem.playerId);
      return undefined;
    });
  });

  socket.on(
    'game:playCard',
    (
      payload: { cardId: string; targetId?: string },
      ack?: (res: SocketAck) => void
    ) => {
      safeAck(ack, () => {
        const mem = engine.getSocketMembership(socket.id);
        if (!mem) throw new Error('คุณไม่ได้อยู่ในห้องใดๆ');
        engine.playCard(mem.roomCode, mem.playerId, payload.cardId, payload.targetId);
        return undefined;
      });
    }
  );

  socket.on(
    'game:blackMarket',
    (
      payload: {
        dealType: BlackMarketDealType;
        coinCardIds: string[];
        targetId?: string;
      },
      ack?: (res: SocketAck) => void
    ) => {
      safeAck(ack, () => {
        const mem = engine.getSocketMembership(socket.id);
        if (!mem) throw new Error('คุณไม่ได้อยู่ในห้องใดๆ');
        engine.playBlackMarket(
          mem.roomCode,
          mem.playerId,
          payload.dealType,
          payload.coinCardIds ?? [],
          payload.targetId
        );
        return undefined;
      });
    }
  );

  socket.on('game:passWindow', (ack?: (res: SocketAck) => void) => {
    safeAck(ack, () => {
      const mem = engine.getSocketMembership(socket.id);
      if (!mem) throw new Error('คุณไม่ได้อยู่ในห้องใดๆ');
      engine.passActionWindow(mem.roomCode, mem.playerId);
      return undefined;
    });
  });

  socket.on('game:draw', (ack?: (res: SocketAck) => void) => {
    safeAck(ack, () => {
      const mem = engine.getSocketMembership(socket.id);
      if (!mem) throw new Error('คุณไม่ได้อยู่ในห้องใดๆ');
      engine.drawCard(mem.roomCode, mem.playerId);
      return undefined;
    });
  });

  socket.on(
    'game:finishSeeFuture',
    (payload: { orderedCardIds?: string[] }, ack?: (res: SocketAck) => void) => {
      safeAck(ack, () => {
        const mem = engine.getSocketMembership(socket.id);
        if (!mem) throw new Error('คุณไม่ได้อยู่ในห้องใดๆ');
        engine.finishSeeFuture(mem.roomCode, mem.playerId, payload?.orderedCardIds);
        return undefined;
      });
    }
  );

  socket.on(
    'game:respondFavor',
    (payload: { cardId: string }, ack?: (res: SocketAck) => void) => {
      safeAck(ack, () => {
        const mem = engine.getSocketMembership(socket.id);
        if (!mem) throw new Error('คุณไม่ได้อยู่ในห้องใดๆ');
        engine.respondFavor(mem.roomCode, mem.playerId, payload.cardId);
        return undefined;
      });
    }
  );

  socket.on(
    'game:defuse',
    (
      payload: { shield: 'BAILOUT' | 'TYCOON_SHIELD' },
      ack?: (res: SocketAck) => void
    ) => {
      safeAck(ack, () => {
        const mem = engine.getSocketMembership(socket.id);
        if (!mem) throw new Error('คุณไม่ได้อยู่ในห้องใดๆ');
        engine.chooseDefuse(mem.roomCode, mem.playerId, payload.shield);
        return undefined;
      });
    }
  );

  socket.on(
    'game:reinsert',
    (
      payload: { position: number | 'RANDOM' },
      ack?: (res: SocketAck) => void
    ) => {
      safeAck(ack, () => {
        const mem = engine.getSocketMembership(socket.id);
        if (!mem) throw new Error('คุณไม่ได้อยู่ในห้องใดๆ');
        engine.reinsertBankruptcy(mem.roomCode, mem.playerId, payload.position);
        return undefined;
      });
    }
  );

  socket.on('disconnect', () => {
    engine.handleDisconnect(socket.id);
  });
});

httpServer.listen(PORT, () => {
  console.log(`💼 The Great Bankruptcy V2.0 server listening on http://localhost:${PORT}`);
  if (clientDistDir) {
    console.log(`📦 Serving production client from ${clientDistDir}`);
  }
});
