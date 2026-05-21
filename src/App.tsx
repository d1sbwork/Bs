import React, { useState, useEffect } from 'react';
import { 
  Users, Gamepad2, Award, ShieldAlert, BookOpen, UserCheck, 
  HelpCircle, UserX, AlertTriangle, ArrowRight, LogOut, CheckCircle, Flame, Star
} from 'lucide-react';
import { PlayerProfile, Lobby, ChatMessage, PlayerStatus, SystemLog } from './types';
import { 
  INITIAL_PLAYERS, INITIAL_LOBBIES, RANKS, playSound, formatTime 
} from './utils';
import AimTrainer from './components/AimTrainer';
import LobbyHUB from './components/LobbyHUB';
import AdminPanel from './components/AdminPanel';

export default function App() {
  // Database States backed by localStorage
  const [players, setPlayers] = useState<PlayerProfile[]>([]);
  const [lobbies, setLobbies] = useState<Lobby[]>([]);
  const [logs, setLogs] = useState<SystemLog[]>([]);
  const [chatMessages, setChatMessages] = useState<ChatMessage[]>([]);
  const [platformNotice, setPlatformNotice] = useState<string>(
    'Сегодня в 21:00 по МСК начнется клановый сбор на карте Rust! Тренировка 2х2 по ретейкам.'
  );

  // Authentication & Session state
  const [currentPlayer, setCurrentPlayer] = useState<PlayerProfile | null>(null);
  const [logoClickCount, setLogoClickCount] = useState<number>(0);
  const [isAdminUnlocked, setIsAdminUnlocked] = useState<boolean>(() => {
    return localStorage.getItem('so2_admin_unlocked') === 'true';
  });
  
  // Registration Form States
  const [regId, setRegId] = useState<string>('');
  const [regNickname, setRegNickname] = useState<string>('');
  const [regRank, setRegRank] = useState<string>(RANKS[4]); // default Gold I
  const [regPin, setRegPin] = useState<string>('');

  // Active navigation tab
  const [activeTab, setActiveTab] = useState<'lobbies' | 'aim' | 'leaderboard' | 'admin' | 'rules'>('lobbies');
  const [backgroundStars, setBackgroundStars] = useState<{ id: number; left: string; top: string; size: number; delay: string; opacity: number }[]>([]);

  // Load state from localStorage on mount
  useEffect(() => {
    // Generate twinkling stardust stars
    const stars = Array.from({ length: 32 }).map((_, idx) => ({
      id: idx,
      left: `${Math.random() * 100}%`,
      top: `${Math.random() * 100}%`,
      size: Math.random() * 3 + 1.5,
      delay: `${Math.random() * 5}s`,
      opacity: Math.random() * 0.7 + 0.2
    }));
    setBackgroundStars(stars);

    // 1. Players
    const storedPlayers = localStorage.getItem('so2_platform_players2');
    if (storedPlayers) {
      setPlayers(JSON.parse(storedPlayers));
    } else {
      setPlayers(INITIAL_PLAYERS);
      localStorage.setItem('so2_platform_players2', JSON.stringify(INITIAL_PLAYERS));
    }

    // 2. Lobbies
    const storedLobbies = localStorage.getItem('so2_platform_lobbies');
    if (storedLobbies) {
      setLobbies(JSON.parse(storedLobbies));
    } else {
      setLobbies(INITIAL_LOBBIES);
      localStorage.setItem('so2_platform_lobbies', JSON.stringify(INITIAL_LOBBIES));
    }

    // 3. Current User Session
    const storedSession = localStorage.getItem('so2_platform_session');
    if (storedSession) {
      setCurrentPlayer(JSON.parse(storedSession));
    }

    // 4. Logs
    const storedLogs = localStorage.getItem('so2_platform_logs');
    if (storedLogs) {
      setLogs(JSON.parse(storedLogs));
    } else {
      const initialLogs: SystemLog[] = [
        { id: "log_1", action: "Платформа тренировок Standoff 2 успешно запущена.", timestamp: new Date(Date.now() - 7200000).toISOString(), type: 'info' },
        { id: "log_2", action: "Пользователь Admin_Manager зарегистрировал главную админ-панель.", timestamp: new Date(Date.now() - 3600000).toISOString(), type: 'success' }
      ];
      setLogs(initialLogs);
      localStorage.setItem('so2_platform_logs', JSON.stringify(initialLogs));
    }

    // 5. Chat Messages
    const storedChats = localStorage.getItem('so2_platform_chats');
    if (storedChats) {
      setChatMessages(JSON.parse(storedChats));
    } else {
      const initialChats: ChatMessage[] = [
        { id: "chat_init_1", lobbyId: "lob_2", senderNickname: "Gentont_Kill", senderId: "38495018", text: "Готовы начать ретейк тренировочку?", timestamp: formatTime(new Date().toISOString()) }
      ];
      setChatMessages(initialChats);
      localStorage.setItem('so2_platform_chats', JSON.stringify(initialChats));
    }

    // 6. Platform notice
    const storedNotice = localStorage.getItem('so2_platform_notice');
    if (storedNotice) {
      setPlatformNotice(storedNotice);
    }
  }, []);

  // Synchronize state down to LocalStorage whenever they change
  const savePlayers = (updatedPlayers: PlayerProfile[]) => {
    setPlayers(updatedPlayers);
    localStorage.setItem('so2_platform_players2', JSON.stringify(updatedPlayers));
    
    // Also keep active session in sync if current user profiles gets updated
    if (currentPlayer) {
      const sessionUser = updatedPlayers.find(p => p.so2Id === currentPlayer.so2Id);
      if (sessionUser) {
        setCurrentPlayer(sessionUser);
        localStorage.setItem('so2_platform_session', JSON.stringify(sessionUser));
      }
    }
  };

  const saveLobbies = (updatedLobbies: Lobby[]) => {
    setLobbies(updatedLobbies);
    localStorage.setItem('so2_platform_lobbies', JSON.stringify(updatedLobbies));
  };

  const saveChats = (updatedChats: ChatMessage[]) => {
    setChatMessages(updatedChats);
    localStorage.setItem('so2_platform_chats', JSON.stringify(updatedChats));
  };

  const addLog = (action: string, type: 'info' | 'success' | 'warning' = 'info') => {
    const newLog: SystemLog = {
      id: `log_${Date.now()}`,
      action,
      timestamp: new Date().toISOString(),
      type
    };
    const updated = [newLog, ...logs].slice(0, 40); // keep max 40
    setLogs(updated);
    localStorage.setItem('so2_platform_logs', JSON.stringify(updated));
  };

  // --- ACTIONS & OPERATIONS ---

  // Register or Login Player
  const handleAuthSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!regId || !regNickname || !regPin) return;

    if (!/^\d{5,10}$/.test(regId)) {
      alert("ID Standoff 2 должен состоять только из 5-10 цифр!");
      return;
    }

    if (!/^\d{4}$/.test(regPin)) {
      alert("Защитный PIN-код должен состоять ровно из 4 цифр!");
      return;
    }

    // See if user is already registered in our list
    const existingPlayer = players.find(p => p.so2Id === regId);
    
    if (existingPlayer) {
      if (existingPlayer.pin && existingPlayer.pin !== regPin) {
        alert(`Ошибка безопасности: Неверный PIN-код для игрока ${existingPlayer.nickname} (${regId})!\nЕсли вы забыли PIN, обратитесь к Менеджеру.`);
        return;
      }
      
      // If player exists but didn't have a PIN set yet (legacy), establish it now
      if (!existingPlayer.pin) {
        existingPlayer.pin = regPin;
        const updatedPlayers = players.map(p => p.so2Id === regId ? { ...p, pin: regPin } : p);
        savePlayers(updatedPlayers);
      }

      // Log them in immediately
      setCurrentPlayer(existingPlayer);
      localStorage.setItem('so2_platform_session', JSON.stringify(existingPlayer));
      addLog(`Игрок ${existingPlayer.nickname} (${existingPlayer.so2Id}) вошел в сеть, подтвердив PIN.`, 'info');
      setActiveTab('lobbies');
      playSound('levelUp');
    } else {
      // Register them as new 'verified' directly so they do not have to wait!
      const newProfile: PlayerProfile = {
        so2Id: regId,
        nickname: regNickname,
        rank: regRank,
        status: 'verified', // Instant entrance! No pending delays!
        rating: 1000,
        matchesPlayed: 0,
        wins: 0,
        losses: 0,
        aimHighScore: 0,
        reactionBest: 9999, // placeholder for no score
        joinedAt: new Date().toISOString(),
        pin: regPin
      };

      const updatedPlayers = [...players, newProfile];
      savePlayers(updatedPlayers);
      setCurrentPlayer(newProfile);
      localStorage.setItem('so2_platform_session', JSON.stringify(newProfile));
      addLog(`Новый игрок зарегестрирован: ${regNickname} (${regId}) установил PIN-код.`, 'success');
      setActiveTab('lobbies');
      playSound('levelUp');
    }
    
    // Clear registration fields on success
    setRegId('');
    setRegNickname('');
    setRegPin('');
  };

  // Demo bypass: bypass whitelist with a test profile for developers/testers
  const handleBypassDemoAccess = (role: 'player' | 'admin') => {
    if (role === 'admin') {
      // Admin Manager master profile
      const adminProfile = players.find(p => p.so2Id === "77777777") || INITIAL_PLAYERS[0];
      setCurrentPlayer(adminProfile);
      localStorage.setItem('so2_platform_session', JSON.stringify(adminProfile));
      savePlayers(players.some(p => p.so2Id === adminProfile.so2Id) ? players : [...players, adminProfile]);
      addLog(`Тестовый вход: Менеджер авторизован.`, 'success');
      setActiveTab('admin');
    } else {
      // Fast bypass a standard whitelisted player
      const demoPlayer: PlayerProfile = {
        so2Id: "84729103",
        nickname: "NekitSO2",
        rank: "Phoenix",
        status: "verified",
        rating: 1950,
        matchesPlayed: 60,
        wins: 38,
        losses: 22,
        aimHighScore: 650,
        reactionBest: 194,
        joinedAt: new Date().toISOString()
      };
      
      const updatedList = players.some(p => p.so2Id === demoPlayer.so2Id) 
        ? players.map(p => p.so2Id === demoPlayer.so2Id ? { ...p, status: 'verified' } : p)
        : [...players, demoPlayer];
      
      savePlayers(updatedList);
      setCurrentPlayer(demoPlayer);
      localStorage.setItem('so2_platform_session', JSON.stringify(demoPlayer));
      addLog(`Демо-вход: Игрок NekitSO2 верифицирован для теста.`, 'success');
      setActiveTab('lobbies');
    }
    playSound('levelUp');
  };

  const handleLogout = () => {
    if (currentPlayer) {
      addLog(`Игрок ${currentPlayer.nickname} вышел из системы.`, 'info');
    }
    setCurrentPlayer(null);
    localStorage.removeItem('so2_platform_session');
    setIsAdminUnlocked(false);
    localStorage.removeItem('so2_admin_unlocked');
    setActiveTab('lobbies');
    playSound('miss');
  };

  // Handle secret click reset on inactivity (5 seconds) or instant unlock
  useEffect(() => {
    if (logoClickCount > 0) {
      const resetTimer = setTimeout(() => {
        setLogoClickCount(0);
      }, 5000);
      return () => clearTimeout(resetTimer);
    }
  }, [logoClickCount]);

  const handleSecretDigitClick = (e: React.MouseEvent) => {
    e.stopPropagation();
    playSound('click');
    setLogoClickCount(prev => {
      const next = prev + 1;
      if (next >= 32) {
        setIsAdminUnlocked(true);
        localStorage.setItem('so2_admin_unlocked', 'true');
        addLog('🔒 Разблокирован скрытый доступ к Панели Менеджера!', 'success');
        playSound('levelUp');
        return 0; // reset
      }
      return next;
    });
  };

  // Admin: Update player access status (Whitelist/Verify/Block)
  const handleUpdatePlayerStatus = (so2Id: string, status: PlayerStatus) => {
    const updated = players.map(p => {
      if (p.so2Id === so2Id) {
        return { ...p, status };
      }
      return p;
    });
    savePlayers(updated);
    
    const targetPlayer = players.find(p => p.so2Id === so2Id);
    const textStatus = status === 'verified' ? 'добавлен в БЕЛЫЙ СПИСОК [ДОПУСК]' : status === 'blocked' ? 'ЗАБЛОКИРОВАН в поиске' : 'перенесен в ОЖИДАНИЕ';
    addLog(`Менеджер: Игрок ${targetPlayer?.nickname || so2Id} ${textStatus}.`, status === 'verified' ? 'success' : 'warning');
  };

  // Admin: Toggle player lobby creation permission
  const handleToggleLobbyPermission = (so2Id: string) => {
    const updated = players.map(p => {
      if (p.so2Id === so2Id) {
        return { ...p, canCreateLobby: !p.canCreateLobby };
      }
      return p;
    });
    savePlayers(updated);
    
    const targetPlayer = players.find(p => p.so2Id === so2Id);
    const hasPermission = !targetPlayer?.canCreateLobby;
    addLog(`Менеджер: ${hasPermission ? 'ВЫДАЛ допуск' : 'ОТЗВАЛ допуск'} на создание лобби для игрока ${targetPlayer?.nickname || so2Id}.`, hasPermission ? 'success' : 'warning');
  };

  // Admin: Add player manually
  const handleAddPlayerManually = (playerData: Omit<PlayerProfile, 'aimHighScore' | 'reactionBest' | 'joinedAt' | 'rating' | 'matchesPlayed' | 'wins' | 'losses'>) => {
    const freshPlayer: PlayerProfile = {
      ...playerData,
      rating: 1200,
      matchesPlayed: 0,
      wins: 0,
      losses: 0,
      aimHighScore: 0,
      reactionBest: 10000,
      joinedAt: new Date().toISOString()
    };
    const updated = [...players, freshPlayer];
    savePlayers(updated);
    addLog(`Менеджер вручную добавил киберспортсмена ${freshPlayer.nickname} (${freshPlayer.so2Id}).`, 'success');
  };

  // Admin: Remove player
  const handleDeletePlayer = (so2Id: string) => {
    const updated = players.filter(p => p.so2Id !== so2Id);
    savePlayers(updated);
    addLog(`Менеджер удалил учетную запись ID ${so2Id}.`, 'warning');
  };

  // Admin: Save notice
  const handleUpdateNotice = (updatedNotice: string) => {
    setPlatformNotice(updatedNotice);
    localStorage.setItem('so2_platform_notice', updatedNotice);
    addLog(`Изменено объявление платформы на: "${updatedNotice}"`, 'info');
  };

  // Admin: Reset database to default mock list
  const handleResetDatabase = () => {
    setPlayers(INITIAL_PLAYERS);
    setLobbies(INITIAL_LOBBIES);
    localStorage.removeItem('so2_platform_session');
    setCurrentPlayer(null);
    localStorage.setItem('so2_platform_players2', JSON.stringify(INITIAL_PLAYERS));
    localStorage.setItem('so2_platform_lobbies', JSON.stringify(INITIAL_LOBBIES));
    setPlatformNotice('Сегодня в 21:00 по МСК начнется клановый сбор на карте Rust! Тренировка 2х2 по ретейкам.');
    localStorage.setItem('so2_platform_notice', 'Сегодня в 21:00 по МСК начнется клановый сбор на карте Rust! Тренировка 2х2 по ретейкам.');
    
    const freshLogs: SystemLog[] = [
      { id: `log_${Date.now()}`, action: "Платформа сброшена администратором к исходной чистой базе.", timestamp: new Date().toISOString(), type: 'success' }
    ];
    setLogs(freshLogs);
    localStorage.setItem('so2_platform_logs', JSON.stringify(freshLogs));
    
    setChatMessages([]);
    localStorage.removeItem('so2_platform_chats');
    
    setActiveTab('lobbies');
  };

  // --- LOBBY ACTIONS ---

  // Create platform lobby
  const handleCreateLobby = (lobbyData: Omit<Lobby, 'id' | 'hostId' | 'hostNickname' | 'joinedPlayers' | 'status' | 'createdAt'>) => {
    if (!currentPlayer) return;

    const newLobby: Lobby = {
      ...lobbyData,
      id: `lob_${Date.now()}`,
      hostId: currentPlayer.so2Id,
      hostNickname: currentPlayer.nickname,
      status: 'waiting',
      joinedPlayers: [
        { so2Id: currentPlayer.so2Id, nickname: currentPlayer.nickname, ready: true }
      ],
      createdAt: new Date().toISOString()
    };

    const updated = [...lobbies, newLobby];
    saveLobbies(updated);
    addLog(`Игрок ${currentPlayer.nickname} создал сбор лобби Standoff 2 на карте ${lobbyData.map}.`, 'info');
  };

  // Join a lobby recruitment
  const handleJoinLobby = (lobbyId: string) => {
    if (!currentPlayer) return;

    const updated = lobbies.map(lobby => {
      if (lobby.id === lobbyId) {
        // Double check no duplication
        if (lobby.joinedPlayers.some(p => p.so2Id === currentPlayer.so2Id)) return lobby;
        
        return {
          ...lobby,
          joinedPlayers: [...lobby.joinedPlayers, { so2Id: currentPlayer.so2Id, nickname: currentPlayer.nickname, ready: false }]
        };
      }
      return lobby;
    });

    saveLobbies(updated);
    addLog(`Игрок ${currentPlayer.nickname} подключился к сбору лобби #${lobbyId}.`, 'info');
  };

  // Leave active lobby
  const handleLeaveLobby = (lobbyId: string) => {
    if (!currentPlayer) return;

    const lobby = lobbies.find(l => l.id === lobbyId);
    if (!lobby) return;

    let updated: Lobby[] = [];
    if (lobby.hostId === currentPlayer.so2Id) {
      // Host leaves -> disband lobby recruitment
      updated = lobbies.filter(l => l.id !== lobbyId);
      addLog(`Лобби #${lobbyId} распущено хостом ${currentPlayer.nickname}.`, 'warning');
    } else {
      // Regular player leaves
      updated = lobbies.map(l => {
        if (l.id === lobbyId) {
          return {
            ...l,
            joinedPlayers: l.joinedPlayers.filter(p => p.so2Id !== currentPlayer.so2Id)
          };
        }
        return l;
      });
      addLog(`Игрок ${currentPlayer.nickname} покинул сбор лобби #${lobbyId}.`, 'info');
    }

    saveLobbies(updated);
  };

  // Toggle ready status
  const handleToggleReady = (lobbyId: string) => {
    if (!currentPlayer) return;

    const updated = lobbies.map(l => {
      if (l.id === lobbyId) {
        return {
          ...l,
          joinedPlayers: l.joinedPlayers.map(p => {
            if (p.so2Id === currentPlayer.so2Id) {
              return { ...p, ready: !p.ready };
            }
            return p;
          })
        };
      }
      return l;
    });

    saveLobbies(updated);
  };

  // Start active game match inside lobby
  const handleStartMatch = (lobbyId: string) => {
    const updated = lobbies.map(l => {
      if (l.id === lobbyId) {
        return {
          ...l,
          status: 'progress' as const
        };
      }
      return l;
    });
    saveLobbies(updated);
    addLog(`Матч лобби #${lobbyId} успешно переведен в статус активной игры! Код отправлен игрокам.`, 'success');
  };

  // Finish match with score reporting
  const handleFinishMatch = (lobbyId: string, teamAScore: number, teamBScore: number) => {
    const lobby = lobbies.find(l => l.id === lobbyId);
    if (!lobby) return;

    // Update match outcome results
    const updatedLobbies = lobbies.map(l => {
      if (l.id === lobbyId) {
        return {
          ...l,
          status: 'completed' as const,
          teamAScore,
          teamBScore
        };
      }
      return l;
    });
    saveLobbies(updatedLobbies);

    // Give MMR Ratings adjustment if players are in database
    // Team A is Host's team, Team B is guests. Let's make a basic Elo multiplier.
    const isHostWin = teamAScore > teamBScore;
    const ratingChange = isHostWin ? 25 : -20;

    const updatedPlayers = players.map(p => {
      // Find if they were in this lobby to receive stats update!
      const isMember = lobby.joinedPlayers.some(jp => jp.so2Id === p.so2Id);
      if (isMember) {
        const isHostTeam = p.so2Id === lobby.hostId;
        const playerWin = isHostTeam ? isHostWin : !isHostWin;
        
        return {
          ...p,
          matchesPlayed: p.matchesPlayed + 1,
          wins: p.wins + (playerWin ? 1 : 0),
          losses: p.losses + (playerWin ? 0 : 1),
          rating: Math.max(100, p.rating + (playerWin ? ratingChange : -ratingChange))
        };
      }
      return p;
    });

    savePlayers(updatedPlayers);
    addLog(`Матч лобби #${lobbyId} завершился со счетом ${teamAScore}:${teamBScore}. Рейтинги игроков обновлены!`, 'success');
  };

  // Chat message send
  const handleAddChatMessage = (lobbyId: string, text: string) => {
    if (!currentPlayer) return;

    const newMsg: ChatMessage = {
      id: `chat_${Date.now()}`,
      lobbyId,
      senderNickname: currentPlayer.nickname,
      senderId: currentPlayer.so2Id,
      text,
      timestamp: formatTime(new Date().toISOString())
    };

    const updated = [...chatMessages, newMsg];
    saveChats(updated);
  };

  // Update high score from Aim Trainer component
  const handleUpdateHighScore = (aimScore: number, reactionMs: number) => {
    if (!currentPlayer) return;

    const updated = players.map(p => {
      if (p.so2Id === currentPlayer.so2Id) {
        const checkAimPr = aimScore > p.aimHighScore ? aimScore : p.aimHighScore;
        const checkReactPr = (reactionMs > 0 && reactionMs < p.reactionBest) ? reactionMs : p.reactionBest;
        
        // Add some bonus rating logic when beating aim scores!
        const earnedRating = (aimScore > p.aimHighScore && p.aimHighScore > 0) ? 15 : 0;

        return {
          ...p,
          aimHighScore: checkAimPr,
          reactionBest: checkReactPr,
          rating: p.rating + earnedRating
        };
      }
      return p;
    });

    savePlayers(updated);
    if (aimScore > currentPlayer.aimHighScore) {
      addLog(`СЕНСАЦИЯ: Игрок ${currentPlayer.nickname} побил рекорд по Аиму: ${aimScore} очков!`, 'success');
    }
    if (reactionMs > 0 && reactionMs < currentPlayer.reactionBest) {
      addLog(`МОЛНИЯ: Игрок ${currentPlayer.nickname} показал реакцию ${reactionMs} мс!`, 'success');
    }
  };

  return (
    <div className="min-h-screen bg-[#07080c] font-sans text-gray-200 selection:bg-[#ffb300] selection:text-black flex flex-col justify-between relative overflow-hidden">
      
      {/* Dynamic Background Twinkling Stars */}
      <div className="fixed inset-0 pointer-events-none overflow-hidden z-0">
        {backgroundStars.map(star => (
          <div
            key={star.id}
            className="absolute rounded-full bg-white animate-twinkle shadow-[0_0_8px_rgba(255,255,255,0.7)]"
            style={{
              left: star.left,
              top: star.top,
              width: `${star.size}px`,
              height: `${star.size}px`,
              animationDelay: star.delay,
              opacity: star.opacity,
              '--speed': `${Math.random() * 3 + 2}s`
            } as any}
          />
        ))}
      </div>

      {/* 1. TOP HEADER BRAND NAV */}
      <header className="border-b border-[#1f2833]/40 bg-[#0b0c10]/70 backdrop-blur-md sticky top-0 z-50">
        <div className="max-w-7xl mx-auto px-4 py-3 flex flex-col sm:flex-row justify-between items-center gap-4">
          
          {/* Logo brand */}
          <div 
            className="flex items-center gap-3 select-none"
          >
            <div className="relative w-10 h-10 rounded-lg bg-gradient-to-br from-red-650 to-amber-500 flex items-center justify-center p-0.5 shadow-[0_0_15px_rgba(255,179,0,0.15)] overflow-hidden">
              <div className="absolute inset-0 bg-black/20" />
              <Gamepad2 className="w-6 h-6 text-white relative animate-pulse" />
            </div>
            <div>
              <div className="flex items-center gap-1.5">
                <h1 className="text-lg font-black tracking-wider text-white uppercase font-sans">
                  STANDOFF{' '}
                  <span 
                    onClick={handleSecretDigitClick} 
                    className="cursor-pointer active:text-red-500 transition-colors px-0.5"
                    title="Секретный переключатель"
                  >
                    2
                  </span>{' '}
                  <span className="text-[#ffb300]">ARENA</span>
                </h1>
                <span className="px-1.5 py-0.5 text-[8px] font-mono font-bold tracking-widest bg-red-650 text-white rounded">
                  CYBERSHOCK STYLE
                </span>
              </div>
              <p className="text-[10px] text-gray-400 font-mono tracking-tight uppercase">
                Платформа Лобби и Тренировок Менеджера
              </p>
            </div>
          </div>

          {/* Connected User session widget */}
          {currentPlayer && (
            <div className="flex items-center gap-3 bg-[#151a22]/80 border border-[#1f2833]/70 px-4 py-1.5 rounded-xl text-xs font-mono">
              <div className="text-right">
                <span className="text-gray-400 text-[10px]">Игрок:</span>
                <div className="flex items-center gap-1 text-white font-bold">
                  <Star className="w-3.5 h-3.5 text-[#ffb300] fill-[#ffb300]" />
                  <span>{currentPlayer.nickname}</span>
                  <span className="text-gray-500 font-normal">({currentPlayer.so2Id})</span>
                </div>
              </div>

              <div className="border-l border-[#1f2833] pl-3 text-left">
                <span className="text-gray-400 text-[10px]">Ранг & Рейтинг:</span>
                <div className="font-semibold text-[#ffb300] block mt-0.5">
                  {currentPlayer.rank} ({currentPlayer.rating} MMR)
                </div>
              </div>

              <button
                id="btn-logout-header"
                onClick={handleLogout}
                className="ml-2 p-1.5 rounded hover:bg-red-950/20 text-gray-400 hover:text-red-400 transition-all cursor-pointer"
                title="Sair da conta"
              >
                <LogOut className="w-4 h-4" />
              </button>
            </div>
          )}
        </div>
      </header>

      {/* Ticker Notice Announcement */}
      {platformNotice && (
        <div className="bg-gradient-to-r from-red-950/50 via-amber-950/30 to-red-950/50 border-y border-[#1f2833]/40 py-2">
          <div className="max-w-7xl mx-auto px-4 flex items-center gap-2.5 text-xs">
            <span className="px-2 py-0.5 text-[8px] font-mono font-black uppercase text-black bg-[#ffb300] rounded animate-pulse shrink-0">
              ОБЪЯВЛЕНИЕ
            </span>
            <span className="text-gray-300 overflow-hidden text-ellipsis line-clamp-1 italic font-semibold">
              &ldquo;{platformNotice}&rdquo;
            </span>
          </div>
        </div>
      )}

      {/* MAIN CONTAINER CONTENT BODY */}
      <main className="max-w-7xl w-full mx-auto px-4 py-8 flex-grow">
        
        {/* ACCESS GUARD WALL: If NOT authenticated or logged in */}
        {!currentPlayer ? (
          <div id="auth-wall-container" className="max-w-2xl mx-auto space-y-8 my-4">
            
            {/* Visual intro display */}
            <div className="text-center space-y-3">
              <Gamepad2 className="w-16 h-16 text-[#ffb300] mx-auto filter drop-shadow-[0_0_15px_rgba(255,179,0,0.2)]" />
              <h2 className="text-3xl font-black text-white tracking-widest uppercase">
                ОБЪЕДИНЯЙТЕСЬ ДЛЯ ПОБЕДЫ В <span className="text-[#ffb300]">STANDOFF 2</span>
              </h2>
              <p className="text-sm text-gray-400 max-w-lg mx-auto leading-relaxed">
                Поскольку в Standoff 2 нет открытых ПК серверов, все тренировочные матчи координируются через лобби. Зарегистрируйте свой игровой ID и сразу начинайте играть вместе с нами!
              </p>
            </div>

            {/* Forms layout */}
            <div className="max-w-md mx-auto">
              
              {/* Registration/Login Card */}
              <div className="bg-[#0b0c10] border border-[#1f2833]/80 rounded-2xl p-6 shadow-2xl">
                <div>
                  <h3 className="text-base font-bold text-white uppercase tracking-wider mb-2">
                    Вход по ID Standoff 2
                  </h3>
                  <p className="text-xs text-gray-400 mb-5">
                    Введите ваш внутриигровой Стандофф ID и никнейм. Вход мгновенный и бесплатный, без ожиданий одобрения и верификации!
                  </p>

                  <form onSubmit={handleAuthSubmit} className="space-y-4">
                    <div>
                      <label className="block text-[10px] font-mono text-gray-400 mb-1.5 uppercase tracking-wider">Игровой ID (Цифры)</label>
                      <input 
                        id="auth-so2-id"
                        type="text" 
                        placeholder="Например: 84729103"
                        maxLength={10}
                        value={regId}
                        onChange={(e) => setRegId(e.target.value.replace(/\D/g, ''))} // numbers only
                        className="w-full bg-[#151a22] border border-[#1f2833] rounded-lg px-4 py-2 text-xs text-white uppercase font-bold tracking-widest focus:outline-none focus:border-[#ffb300] block"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-mono text-gray-400 mb-1.5 uppercase tracking-wider">Ваш Никнейм в Игре</label>
                      <input 
                        id="auth-nickname"
                        type="text" 
                        placeholder="Введите точный ник"
                        value={regNickname}
                        onChange={(e) => setRegNickname(e.target.value)}
                        className="w-full bg-[#151a22] border border-[#1f2833] rounded-lg px-4 py-2 text-xs text-white focus:outline-none focus:border-[#ffb300] block"
                        required
                      />
                    </div>

                    <div>
                      <label className="block text-[10px] font-mono text-gray-400 mb-1.5 uppercase tracking-wider">Ваш Максимальный Ранг</label>
                      <select 
                        value={regRank}
                        onChange={(e) => setRegRank(e.target.value)}
                        className="w-full bg-[#151a22] border border-[#1f2833] rounded-lg px-4 py-2 text-xs text-white focus:outline-none focus:border-[#ffb300] block cursor-pointer"
                      >
                        {RANKS.map((rk) => (
                          <option key={rk} value={rk}>{rk}</option>
                        ))}
                      </select>
                    </div>

                    <div>
                      <label className="block text-[10px] font-mono text-gray-400 mb-1.5 uppercase tracking-wider">Защитный PIN-код (4 цифры)</label>
                      <input 
                        id="auth-pin"
                        type="password" 
                        pattern="\d*"
                        inputMode="numeric"
                        maxLength={4}
                        placeholder="••••"
                        value={regPin}
                        onChange={(e) => setRegPin(e.target.value.replace(/\D/g, ''))} // numbers only
                        className="w-full bg-[#151a22] border border-[#1f2833] rounded-lg px-4 py-2 text-xs text-white text-center font-bold tracking-[0.5em] focus:outline-none focus:border-[#ffb300] block"
                        required
                      />
                      <span className="text-[9px] text-gray-450 mt-1 block leading-normal">
                        Придумайте 4 цифры при регистрации нового ID или введите PIN для входа. По умолчанию для демо-аккаунтов: <span className="text-[#ffb300] font-bold">1111</span>
                      </span>
                    </div>

                    <button
                      id="btn-auth-submit"
                      type="submit"
                      className="w-full py-2.5 bg-[#ffb300] hover:bg-amber-400 text-black font-black text-xs uppercase tracking-widest rounded-lg transition-all flex items-center justify-center gap-1 cursor-pointer"
                    >
                      Войти / Зарегистрироваться <ArrowRight className="w-4 h-4" />
                    </button>
                  </form>
                </div>
              </div>

            </div>

          </div>
        ) : currentPlayer.status === 'pending' ? (
          
          /* WALL FOR PENDING PLAYERS: Logged in but waiting for manual approval */
          <div id="pending-wall-container" className="max-w-xl mx-auto bg-[#0b0c10] border-2 border-amber-500/30 rounded-2xl p-8 text-center space-y-6 shadow-2xl relative my-8">
            <div className="w-16 h-16 rounded-full bg-amber-500/10 flex items-center justify-center text-amber-400 mx-auto animate-pulse">
              <AlertTriangle className="w-10 h-10" />
            </div>

            <div className="space-y-2">
              <h3 className="text-2xl font-bold text-white tracking-wide uppercase">ОЖИДАНИЕ ВЕРИФИКАЦИИ</h3>
              <p className="text-[#ffb300] font-mono text-xs font-semibold">Ваш Standoff 2 ID: {currentPlayer.so2Id}</p>
            </div>

            <p className="text-sm text-gray-300 leading-relaxed max-w-sm mx-auto">
              Привет, <span className="text-white font-black">{currentPlayer.nickname}</span>! Ваш аккаунт успешно зарегистрирован на платформе, но в данный момент ожидает подтверждения Менеджером.
            </p>

            <div className="bg-[#151a22] border border-[#1f2833] rounded-lg p-4 text-xs text-gray-400 text-left space-y-2 leading-relaxed">
              <div className="flex items-center gap-1.5 font-bold text-white uppercase text-[10px] tracking-wider mb-1">
                <CheckCircle className="w-3.5 h-3.5 text-amber-500" /> Как получить доступ?
              </div>
              <p>&bull; Свяжитесь с Менеджером напрямую и назовите ваш ID.</p>
              <p>&bull; Как только вас верифицируют, страница обновится автоматически, открыв тренировки и рейтинг.</p>
              <p>&bull; Вы также можете зайти в демо-режимы по кнопкам ниже.</p>
            </div>

            <div className={`grid ${isAdminUnlocked ? 'grid-cols-2' : 'grid-cols-1'} gap-3 pt-2`}>
              {isAdminUnlocked && (
                <button
                  id="btn-pending-bypass-admin"
                  onClick={() => handleBypassDemoAccess('admin')}
                  className="py-2 bg-red-650 hover:bg-red-600 text-white font-bold text-xs uppercase rounded transition-colors cursor-pointer"
                >
                  Войти как Админ
                </button>
              )}
              <button
                id="btn-pending-bypass-player"
                onClick={() => handleBypassDemoAccess('player')}
                className="py-2 bg-[#1f2833] hover:bg-gray-800 text-gray-200 font-bold text-xs uppercase rounded border border-gray-700 transition-colors cursor-pointer"
              >
                Дать Себе Допуск (Тест)
              </button>
            </div>

            <div className="pt-4 border-t border-[#1f2833]/30">
              <button
                onClick={handleLogout}
                className="text-xs text-gray-500 hover:text-red-400 font-bold transition-colors cursor-pointer"
              >
                Выйти / Сменить игровой ID &larr;
              </button>
            </div>
          </div>
        ) : currentPlayer.status === 'blocked' ? (
          
          /* WALL FOR BLOCKED PLAYERS: Banned by Manager */
          <div id="blocked-wall-container" className="max-w-md mx-auto bg-[#0b0c10]/95 border-2 border-red-500 rounded-2xl p-8 text-center space-y-6 shadow-2xl relative my-12">
            <div className="w-16 h-16 rounded-full bg-red-500/10 flex items-center justify-center text-red-500 mx-auto">
              <UserX className="w-10 h-10" />
            </div>

            <div className="space-y-2">
              <h3 className="text-2xl font-bold text-white tracking-wide uppercase text-red-500">УЧЕТНАЯ ЗАПИСЬ ЗАБЛОКИРОВАНА</h3>
              <p className="text-gray-400 font-mono text-xs">Ваш ID: {currentPlayer.so2Id}</p>
            </div>

            <p className="text-sm text-gray-300 leading-relaxed">
              К сожалению, менеджер заблокировал ваш доступ к этой киберспортивной платформе Standoff 2 за нарушение правил сообщества.
            </p>

            <div className="flex flex-col gap-2 pt-2">
              {isAdminUnlocked && (
                <button
                  onClick={() => handleBypassDemoAccess('admin')}
                  className="py-2 bg-red-650 hover:bg-red-600 text-white font-bold text-xs uppercase rounded transition-colors cursor-pointer"
                >
                  Войти как Админ и Разбанить
                </button>
              )}
              
              <button
                onClick={handleLogout}
                className="py-2 bg-[#1f2833] hover:bg-gray-800 text-gray-200 font-bold text-xs uppercase rounded border border-gray-700 transition-all cursor-pointer"
              >
                Выйти &larr;
              </button>
            </div>
          </div>
        ) : (
          
          /* WHOLE APPLICATION SHELL: For Whitelisted/Verified Players */
          <div id="authenticated-app-framework" className="space-y-6">
            
            {/* GAMER STYLE TABS SWITCHER */}
            <div className="flex flex-wrap border-b border-[#1f2833]/70 gap-2">
              <button
                id="tab-lobbies"
                onClick={() => { setActiveTab('lobbies'); playSound('click'); }}
                className={`py-3 px-5 text-sm font-bold uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer ${
                  activeTab === 'lobbies' 
                    ? 'border-b-2 border-[#ffb300] text-white bg-gradient-to-t from-[#ffb300]/5 to-transparent' 
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                <Gamepad2 className="w-4 h-4 text-[#ffb300]" /> Лобби Сборы
              </button>

              <button
                id="tab-aim"
                onClick={() => { setActiveTab('aim'); playSound('click'); }}
                className={`py-3 px-5 text-sm font-bold uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer ${
                  activeTab === 'aim' 
                    ? 'border-b-2 border-[#ffb300] text-white bg-gradient-to-t from-[#ffb300]/5 to-transparent' 
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                <Flame className="w-4 h-4 text-red-500 animate-pulse" /> Cybershock Trainer
              </button>

              <button
                id="tab-leaderboard"
                onClick={() => { setActiveTab('leaderboard'); playSound('click'); }}
                className={`py-3 px-5 text-sm font-bold uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer ${
                  activeTab === 'leaderboard' 
                    ? 'border-b-2 border-[#ffb300] text-white bg-gradient-to-t from-[#ffb300]/5 to-transparent' 
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                <Award className="w-4 h-4 text-emerald-400" /> Таблица Лидеров
              </button>

              <button
                id="tab-rules"
                onClick={() => { setActiveTab('rules'); playSound('click'); }}
                className={`py-3 px-5 text-sm font-bold uppercase tracking-wider transition-all flex items-center gap-2 cursor-pointer ${
                  activeTab === 'rules' 
                    ? 'border-b-2 border-[#ffb300] text-white bg-gradient-to-t from-[#ffb300]/5 to-transparent' 
                    : 'text-gray-400 hover:text-white'
                }`}
              >
                <BookOpen className="w-4 h-4 text-blue-400" /> Как Играть?
              </button>

              {/* Only show admin tab if secret is activated */}
              {isAdminUnlocked && (
                <button
                  id="tab-admin"
                  onClick={() => { setActiveTab('admin'); playSound('click'); }}
                  className={`py-3 px-5 text-sm font-bold uppercase tracking-wider transition-all ml-auto flex items-center gap-2 cursor-pointer ${
                    activeTab === 'admin' 
                      ? 'border-b-2 border-red-500 text-white bg-gradient-to-t from-red-500/5 to-transparent' 
                      : 'text-gray-450 hover:text-white hover:bg-red-500/5'
                  }`}
                >
                  <ShieldAlert className="w-4 h-4 text-red-500" /> Панель Менеджера
                </button>
              )}
            </div>

            {/* TAB CONTENT PANEL SECTIONS */}
            <div className="py-4">
              
              {/* SECTION: LOBBY MATCHMAKING HUB */}
              {activeTab === 'lobbies' && (
                <LobbyHUB 
                  players={players}
                  lobbies={lobbies}
                  currentPlayer={currentPlayer}
                  onCreateLobby={handleCreateLobby}
                  onJoinLobby={handleJoinLobby}
                  onLeaveLobby={handleLeaveLobby}
                  onToggleReady={handleToggleReady}
                  onStartMatch={handleStartMatch}
                  onFinishMatch={handleFinishMatch}
                  onAddChatMessage={handleAddChatMessage}
                  lobbyMessages={chatMessages}
                />
              )}

              {/* SECTION: CYBERSHOCK AIM TRAINER GIZMO */}
              {activeTab === 'aim' && (
                <AimTrainer 
                  currentPlayer={currentPlayer}
                  onUpdateHighScore={handleUpdateHighScore}
                />
              )}

              {/* SECTION: LEADERBOARD / ACTIVE COMMUNITY PLAYERS */}
              {activeTab === 'leaderboard' && (
                <div id="leaderboard-tab" className="bg-[#0b0c10] border border-[#1f2833]/60 rounded-xl p-6 shadow-xl space-y-6">
                  
                  {/* Stats and filter */}
                  <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4">
                    <div>
                      <h3 className="text-xl font-bold text-white flex items-center gap-2">
                        <Award className="w-5 h-5 text-[#ffb300]" /> Рейтинг Киберспортсменов Standoff 2
                      </h3>
                      <p className="text-xs text-gray-400 mt-1">
                        Таблица строится на основе MMR очков (матчи лобби), рекордов зажима Аима и реакций.
                      </p>
                    </div>

                    <div className="flex items-center gap-2 bg-[#151a22] border border-[#1f2833] rounded-lg px-3 py-1.5 text-xs font-mono">
                      <span className="text-gray-400">Всего участников сети:</span>
                      <span className="text-white font-bold">{players.length} игроков</span>
                    </div>
                  </div>

                  <div className="overflow-x-auto">
                    <table className="w-full text-left border-collapse">
                      <thead>
                        <tr className="border-b border-[#1f2833] text-gray-400 text-[10px] font-mono uppercase">
                          <th className="py-3 px-4"># Ранг</th>
                          <th className="py-3 px-4">Игрок (Standoff 2 ID)</th>
                          <th className="py-3 px-4">Игровой Ранг</th>
                          <th className="py-3 px-4 text-center">Рекорд Аима</th>
                          <th className="py-3 px-4 text-center">Реакция (Reflex)</th>
                          <th className="py-3 px-4 text-center">Статистика</th>
                          <th className="py-3 px-4 text-center text-[#ffb300]">MMR Очки</th>
                        </tr>
                      </thead>
                      <tbody className="divide-y divide-[#1f2833]/40 text-xs">
                        {players
                          .filter(p => p.status === 'verified')
                          .sort((a, b) => b.rating - a.rating)
                          .map((player, idx) => {
                            const isTop3 = idx < 3;
                            const placementColors = idx === 0 ? 'text-[#ffb300]' : idx === 1 ? 'text-gray-300' : idx === 2 ? 'text-amber-600' : 'text-gray-500';
                            
                            return (
                              <tr key={player.so2Id} className="hover:bg-[#151a22]/20 transition-all">
                                <td className="py-3.5 px-4 font-mono font-black text-sm">
                                  <span className={placementColors}>
                                    {isTop3 ? `★ ${idx + 1}` : `${idx + 1}`}
                                  </span>
                                </td>
                                
                                <td className="py-3.5 px-4">
                                  <div className="font-bold text-white flex items-center gap-1.5">
                                    {player.nickname}
                                    {player.so2Id === "77777777" && (
                                      <span className="px-1.5 py-0.5 text-[8px] bg-red-650 text-white rounded font-mono uppercase tracking-widest">
                                        ADMIN
                                      </span>
                                    )}
                                  </div>
                                  <div className="text-[10px] text-gray-450 font-mono mt-0.5">ID: {player.so2Id}</div>
                                </td>

                                <td className="py-3.5 px-4 text-gray-300 font-mono">
                                  {player.rank}
                                </td>

                                <td className="py-3.5 px-4 text-center font-mono">
                                  {player.aimHighScore > 0 ? (
                                    <span className="text-white font-semibold">{player.aimHighScore} очк</span>
                                  ) : (
                                    <span className="text-gray-500 font-normal">Нет рекорда</span>
                                  )}
                                </td>

                                <td className="py-3.5 px-4 text-center font-mono">
                                  {player.reactionBest === 9999 ? (
                                    <span className="text-gray-500 font-normal">&mdash;</span>
                                  ) : (
                                    <span className="text-emerald-400 font-semibold">{player.reactionBest} мс</span>
                                  )}
                                </td>

                                <td className="py-3.5 px-4 text-center font-mono text-gray-450 text-[11px]">
                                  {player.wins} Поб / {player.losses} Пор ({(player.matchesPlayed)} игр)
                                </td>

                                <td className="py-3.5 px-4 text-center font-mono text-base font-black text-[#ffb300]">
                                  {player.rating}
                                </td>
                              </tr>
                            );
                          })}
                      </tbody>
                    </table>
                  </div>

                  <div className="p-3.5 bg-[#151a22]/30 border border-[#1f2833]/40 rounded-lg justify-between items-center flex flex-col sm:flex-row gap-2.5 text-[11px] text-gray-400">
                    <span className="flex items-center gap-1.5">
                      <HelpCircle className="w-3.5 h-3.5 text-[#ffb300]" />
                      Хотите подняться выше в рейтинге? Забивайте дуэли во вкладке &ldquo;Лобби Сборы&rdquo; или устанавливайте новые личные рекорды в Cybershock Trainer.
                    </span>
                  </div>

                </div>
              )}

              {/* RULES & HOW-TO GUIDE */}
              {activeTab === 'rules' && (
                <div id="rules-tab" className="bg-[#0b0c10] border border-[#1f2833]/60 rounded-xl p-6 shadow-xl space-y-6">
                  <div>
                    <h3 className="text-xl font-bold text-white flex items-center gap-2">
                      <BookOpen className="w-5 h-5 text-blue-400" /> Инструкция: Как играть через Лобби Сборы?
                    </h3>
                    <p className="text-xs text-gray-400 mt-1">
                      Разбираемся, как устроена платформа и как запустить тренировку, если в Standoff 2 нет серверов сообщества.
                    </p>
                  </div>

                  <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                    
                    {/* card step 1 */}
                    <div className="bg-[#151a22]/50 border border-[#1f2833]/60 rounded-lg p-5 space-y-3">
                      <div className="w-8 h-8 rounded-full bg-[#ffb300]/10 flex items-center justify-center text-[#ffb300] font-black pointer-events-none font-mono">
                        1
                      </div>
                      <h4 className="text-sm font-bold text-white">Создание внутриигрового Лобби</h4>
                      <p className="text-xs text-gray-400 leading-relaxed">
                        Запустите игру Standoff 2 на своем телефоне/эмуляторе. Создайте Лобби (закрытое). Скопируйте цифровой ID код этого лобби.
                      </p>
                    </div>

                    {/* card step 2 */}
                    <div className="bg-[#151a22]/50 border border-[#1f2833]/60 rounded-lg p-5 space-y-3">
                      <div className="w-8 h-8 rounded-full bg-[#ffb300]/10 flex items-center justify-center text-[#ffb300] font-black pointer-events-none font-mono">
                        2
                      </div>
                      <h4 className="text-sm font-bold text-white">Организация Сбора на Платформе</h4>
                      <p className="text-xs text-gray-400 leading-relaxed">
                        Нажмите &ldquo;Создать лобби&rdquo; здесь на платформе. Укажите режим (1х1, 2х2 ретейк, 5х5), карту (Rust, Sandstone) и вставьте код лобби Standoff 2. Нажмите опубликовать.
                      </p>
                    </div>

                    {/* card step 3 */}
                    <div className="bg-[#151a22]/50 border border-[#1f2833]/60 rounded-lg p-5 space-y-3">
                      <div className="w-8 h-8 rounded-full bg-[#ffb300]/10 flex items-center justify-center text-[#ffb300] font-black pointer-events-none font-mono">
                        3
                      </div>
                      <h4 className="text-sm font-bold text-white">Подключение по ID и Игра!</h4>
                      <p className="text-xs text-gray-400 leading-relaxed">
                        Другие верифицированные игроки увидят ваш сбор, нажмут Поключиться, увидят код, скопируют его и найдут ваше лобби в самой игре Standoff 2! После игры хост заносит счет для начисления рейтинга.
                      </p>
                    </div>

                  </div>

                  {/* FAQ block */}
                  <div className="border-t border-[#1f2833]/50 pt-6">
                    <h4 className="text-sm font-bold text-white uppercase tracking-wider mb-4 flex items-center gap-1">
                      <HelpCircle className="w-4 h-4 text-[#ffb300]" /> Часто Задаваемые Вопросы (FAQ)
                    </h4>

                    <div className="space-y-4">
                      <div>
                        <h5 className="text-xs font-bold text-gray-300">Какая роль у Белого Списка / Whitelist?</h5>
                        <p className="text-xs text-gray-450 mt-1 leading-relaxed">
                          Чтобы соревнование и тренировки были честными и без читеров, Менеджер вручную фильтрует заявки. Игрок без верифицированного ID не видит чужие коды лобби и не может наносить урон в турнирах.
                        </p>
                      </div>

                      <div className="border-t border-[#1f2833]/10 pt-3">
                        <h5 className="text-xs font-bold text-gray-300">Как обновляются очки рейтинга (MMR)?</h5>
                        <p className="text-xs text-gray-450 mt-1 leading-relaxed">
                          Очки рейтинга повышаются координируемыми победами в лобби, зафиксированными организатором матча, а также побитыми рекордами на Cybershock Aim Trainer. За поражение очки слегка снижаются.
                        </p>
                      </div>
                    </div>
                  </div>

                </div>
              )}

              {/* MANAGER'S COMPLETE ADMIN ACCESS CONTROLS */}
              {activeTab === 'admin' && isAdminUnlocked && (
                <AdminPanel 
                  players={players}
                  logs={logs}
                  platformNotice={platformNotice}
                  onUpdatePlayerStatus={handleUpdatePlayerStatus}
                  onToggleLobbyPermission={handleToggleLobbyPermission}
                  onAddPlayer={handleAddPlayerManually}
                  onDeletePlayer={handleDeletePlayer}
                  onUpdateNotice={handleUpdateNotice}
                  onResetDatabase={handleResetDatabase}
                />
              )}

            </div>

          </div>
        )}

      </main>

      {/* 4. FOOTER CREDITS */}
      <footer className="border-t border-[#1f2833]/30 bg-[#07080c] py-6 text-xs text-gray-500">
        <div className="max-w-7xl mx-auto px-4 flex flex-col sm:flex-row justify-between items-center gap-4 text-center sm:text-left">
          
          <div className="space-y-1">
            <div className="text-[11px] font-mono text-gray-400 font-semibold uppercase">
              STANDOFF 2 MATCHMAKING HUB &copy; {new Date().getFullYear()}
            </div>
            <p className="text-[10px] text-gray-500 leading-tight">
              Свободная платформа киберспортивной практики для лобби и индивидуальных тренировок.
            </p>
          </div>

          <div className="text-xs font-mono">
            Автоматизировано на <span className="text-[#ffb300]">React</span> / Разработано под руководством Менеджера
          </div>

        </div>
      </footer>

    </div>
  );
}
