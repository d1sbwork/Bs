import React, { useState, useEffect } from 'react';
import { 
  Plus, Users, MapPin, Gamepad2, Layers, AlertCircle, 
  Check, Play, ArrowRight, MessageSquare, Copy, LogOut, Award, Star
} from 'lucide-react';
import { Lobby, PlayerProfile, ChatMessage } from '../types';
import { MAPS, MODES, RANKS, playSound } from '../utils';

interface LobbyHUBProps {
  players: PlayerProfile[];
  lobbies: Lobby[];
  currentPlayer: PlayerProfile;
  onCreateLobby: (lobbyData: Omit<Lobby, 'id' | 'hostId' | 'hostNickname' | 'joinedPlayers' | 'status' | 'createdAt'>) => void;
  onJoinLobby: (lobbyId: string) => void;
  onLeaveLobby: (lobbyId: string) => void;
  onToggleReady: (lobbyId: string) => void;
  onStartMatch: (lobbyId: string) => void;
  onFinishMatch: (lobbyId: string, teamAScore: number, teamBScore: number) => void;
  onAddChatMessage: (lobbyId: string, messageText: string) => void;
  lobbyMessages: ChatMessage[];
}

export default function LobbyHUB({
  players,
  lobbies,
  currentPlayer,
  onCreateLobby,
  onJoinLobby,
  onLeaveLobby,
  onToggleReady,
  onStartMatch,
  onFinishMatch,
  onAddChatMessage,
  lobbyMessages
}: LobbyHUBProps) {
  const [showCreateForm, setShowCreateForm] = useState<boolean>(false);
  const [activeTab, setActiveTab] = useState<'all' | 'my'>('all');
  
  // Create Lobby Form States
  const [lobbyCode, setLobbyCode] = useState<string>('');
  const [selectedMap, setSelectedMap] = useState<typeof MAPS[number]>('Rust');
  const [selectedMode, setSelectedMode] = useState<typeof MODES[number]>('1v1 Dual');
  const [minRank, setMinRank] = useState<string>('Any');
  const [maxPlayers, setMaxPlayers] = useState<number>(2);
  const [description, setDescription] = useState<string>('');

  // Score reporting form
  const [teamAScore, setTeamAScore] = useState<number>(0);
  const [teamBScore, setTeamBScore] = useState<number>(0);
  const [showScoreForm, setShowScoreForm] = useState<boolean>(false);

  // Chat message typing
  const [typedMessage, setTypedMessage] = useState<string>('');

  // Copy success feedback state
  const [copiedLobbyId, setCopiedLobbyId] = useState<string | null>(null);

  // Determine if current player is in a lobby right now
  const activeLobby = lobbies.find(l => 
    l.joinedPlayers.some(p => p.so2Id === currentPlayer.so2Id)
  );

  const handleCopyCode = (code: string) => {
    navigator.clipboard.writeText(code);
    setCopiedLobbyId(code);
    playSound('click');
    setTimeout(() => setCopiedLobbyId(null), 2500);
  };

  const handleCreateLobbySubmit = (e: React.FormEvent) => {
    e.preventDefault();

    if (!currentPlayer.canCreateLobby) {
      alert("Ошибка доступа: Вы не можете создавать лобби. Разрешено только тем, кому Администратор одобрил права!");
      return;
    }

    const trimmedCode = lobbyCode.trim();
    if (!trimmedCode) {
      alert("Пожалуйста, введите код или ссылку на лобби!");
      return;
    }

    onCreateLobby({
      so2LobbyCode: trimmedCode,
      map: selectedMap,
      mode: selectedMode,
      minRank: minRank,
      maxPlayers: selectedMode === '1v1 Dual' ? 2 : selectedMode === '2v2 Retake' ? 4 : 10,
      description: description
    });

    // Reset Form
    setLobbyCode('');
    setDescription('');
    setShowCreateForm(false);
    playSound('levelUp');
  };

  const handleSendMessage = (e: React.FormEvent) => {
    e.preventDefault();
    if (!typedMessage.trim() || !activeLobby) return;

    onAddChatMessage(activeLobby.id, typedMessage.trim());
    setTypedMessage('');
    playSound('click');
  };

  const mapThumbnails: Record<string, string> = {
    Rust: "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&q=80&w=400",
    Province: "https://images.unsplash.com/photo-1511512578047-dfb367046420?auto=format&fit=crop&q=80&w=400",
    Sandstone: "https://images.unsplash.com/photo-1538481199705-c710c4e965fc?auto=format&fit=crop&q=80&w=400",
    Sakura: "https://images.unsplash.com/photo-1522069169874-c58ec4b76be5?auto=format&fit=crop&q=80&w=400",
    "Zone 9": "https://images.unsplash.com/photo-1628157582853-a796fa650a6a?auto=format&fit=crop&q=80&w=400"
  };

  const currentLobbyMessages = activeLobby 
    ? lobbyMessages.filter(m => m.lobbyId === activeLobby.id) 
    : [];

  return (
    <div id="lobby-hub-boundary" className="space-y-6">
      
      {/* Active lobby layout: If inside a lobby */}
      {activeLobby ? (
        <div id="current-lobby-details" className="bg-[#0b0c10] border-2 border-[#ffb300]/45 rounded-xl overflow-hidden shadow-2xl grid grid-cols-1 lg:grid-cols-3">
          
          {/* LOBBY LEFT PANEL: Info & Map card */}
          <div className="lg:col-span-1 bg-[#151a22]/70 border-r border-[#1f2833]/60 p-6 flex flex-col justify-between">
            <div>
              <div className="flex justify-between items-start mb-4">
                <span className="px-2.5 py-0.5 text-[9px] font-mono tracking-widest bg-[#ffb300]/10 text-[#ffb300] border border-[#ffb300]/20 rounded-md uppercase">
                  Лобби #{activeLobby.id}
                </span>
                <span className={`px-2 py-0.5 rounded text-[10px] font-mono font-bold tracking-wider uppercase ${
                  activeLobby.status === 'waiting' ? 'bg-amber-500/10 text-amber-400 border border-amber-500/20' :
                  activeLobby.status === 'progress' ? 'bg-blue-500/10 text-blue-400 border border-blue-500/20 animate-pulse' :
                  'bg-emerald-500/10 text-emerald-400 border border-emerald-500/20'
                }`}>
                  {activeLobby.status === 'waiting' && 'Ожидание игроков'}
                  {activeLobby.status === 'progress' && 'В игре (Standoff 2)'}
                  {activeLobby.status === 'completed' && 'Завершено'}
                </span>
              </div>

              {/* Map visualizer */}
              <div className="relative w-full h-40 rounded-lg overflow-hidden border border-[#1f2833] bg-[#0c0f13] mb-4">
                <div className="absolute inset-0 bg-gradient-to-t from-black via-transparent to-black/50 z-10" />
                <img 
                  src={mapThumbnails[activeLobby.map] || "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&q=80&w=400"} 
                  alt={activeLobby.map} 
                  className="w-full h-full object-cover opacity-60 scale-105 hover:scale-110 transition-transform duration-700"
                />
                
                <div className="absolute bottom-3 left-3 z-20">
                  <span className="text-[10px] uppercase font-semibold text-[#ffb300] flex items-center gap-1">
                    <Star className="w-3.5 h-3.5" /> Карта Standoff 2
                  </span>
                  <h4 className="text-xl font-black font-sans text-white">{activeLobby.map}</h4>
                </div>
              </div>

              {/* Details specs */}
              <div className="space-y-3 font-sans text-xs">
                <div className="flex justify-between border-b border-[#1f2833]/40 pb-2">
                  <span className="text-gray-400">Режим:</span>
                  <span className="text-white font-bold">{activeLobby.mode}</span>
                </div>
                <div className="flex justify-between border-b border-[#1f2833]/40 pb-2">
                  <span className="text-gray-400">Минимальный ранг:</span>
                  <span className="text-[#ffb300] font-bold font-mono">{activeLobby.minRank}</span>
                </div>
                <div className="flex justify-between border-b border-[#1f2833]/40 pb-2">
                  <span className="text-gray-400">Хост лобби:</span>
                  <span className="text-white font-semibold font-mono">{activeLobby.hostNickname}</span>
                </div>
                {activeLobby.description && (
                  <div className="p-3 bg-black/40 border border-[#1f2833]/50 rounded text-gray-450 italic mt-3">
                    &ldquo;{activeLobby.description}&rdquo;
                  </div>
                )}
              </div>
            </div>

            {/* EXIT/LEAVE LOBBY BUTTON */}
            <div className="mt-6">
              <button
                id="btn-leave-lobby"
                onClick={() => {
                  onLeaveLobby(activeLobby.id);
                  playSound('miss');
                }}
                className="w-full py-2 bg-transparent hover:bg-red-950/20 text-red-400 hover:text-red-300 border border-red-500/20 hover:border-red-500 rounded font-semibold text-xs transition-all flex items-center justify-center gap-1 cursor-pointer"
              >
                <LogOut className="w-3.5 h-3.5" /> Покинуть Сбор в Игру
              </button>
            </div>
          </div>

          {/* LOBBY CENTER PANEL: Players and Standoff 2 connection */}
          <div className="lg:col-span-1 p-6 flex flex-col justify-between border-r border-[#1f2833]/60">
            <div>
              <div className="text-center bg-[#ffb300]/5 border border-[#ffb300]/20 rounded-xl p-4 mb-6 relative">
                {(activeLobby.so2LobbyCode.startsWith('http') || activeLobby.so2LobbyCode.startsWith('standoff2://') || activeLobby.so2LobbyCode.includes('/') || activeLobby.so2LobbyCode.includes('.com')) ? (
                  <>
                    <div className="text-[10px] font-mono text-[#ffb300] uppercase tracking-widest">
                      ССЫЛКА НА ЛОББИ STANDOFF 2
                    </div>
                    <div className="text-xs font-mono text-white p-2.5 bg-black/45 rounded-lg border border-[#1f2833] my-2 select-all break-all leading-relaxed">
                      {activeLobby.so2LobbyCode}
                    </div>
                    <p className="text-[10px] text-gray-400 leading-relaxed mb-4">
                      Используйте кнопку ниже для быстрого перехода в игру со своего смартфона или эмулятора!
                    </p>

                    <div className="flex flex-col sm:flex-row gap-2 justify-center">
                      <a
                        href={activeLobby.so2LobbyCode}
                        target="_blank"
                        rel="noopener noreferrer"
                        onClick={() => playSound('levelUp')}
                        className="px-4 py-2 bg-gradient-to-r from-red-650 to-orange-500 hover:from-red-600 hover:to-orange-600 text-white font-black text-[11px] uppercase tracking-wider rounded-lg flex items-center justify-center gap-1.5 transition-all shadow-[0_4px_15px_rgba(179,16,16,0.3)] active:scale-95"
                      >
                        <Play className="w-3.5 h-3.5 fill-current" /> ВОЙТИ В ЛОББИ (ИГРАТЬ)
                      </a>
                      
                      <button
                        onClick={() => handleCopyCode(activeLobby.so2LobbyCode)}
                        className="px-4 py-2 bg-[#1f2833] hover:bg-[#2e3b4d] text-gray-200 hover:text-white font-bold text-[11px] uppercase tracking-wider rounded-lg flex items-center justify-center gap-1.5 transition-all cursor-pointer border border-[#1f2833]"
                      >
                        <Copy className="w-3.5 h-3.5" /> {copiedLobbyId === activeLobby.so2LobbyCode ? "Скопировано!" : "Копировать"}
                      </button>
                    </div>
                  </>
                ) : (
                  <>
                    <div className="text-[10px] font-mono text-gray-400 uppercase tracking-widest">
                      СТАНДОФФ 2 КОД ЛОББИ ДЛЯ ПОДКЛЮЧЕНИЯ
                    </div>
                    <div className="text-4xl font-black font-mono text-white tracking-widest my-2 select-all relative">
                      {activeLobby.so2LobbyCode}
                    </div>
                    <p className="text-[10px] text-gray-455 leading-relaxed">
                      Зайдите в игру Standoff 2, НАЖМИТЕ &ldquo;Лобби&rdquo; &rarr; Найти по ID & узнать игроков!
                    </p>

                    <button
                      id="btn-copy-lobby"
                      onClick={() => handleCopyCode(activeLobby.so2LobbyCode)}
                      className="mt-3 mx-auto px-4 py-1.5 bg-[#ffb300] hover:bg-amber-400 text-black font-bold text-xs uppercase tracking-wider rounded flex items-center justify-center gap-1.5 transition-all cursor-pointer"
                    >
                      <Copy className="w-3.5 h-3.5" /> {copiedLobbyId === activeLobby.so2LobbyCode ? "Скопировано!" : "Скопировать Код"}
                    </button>
                  </>
                )}
              </div>

              {/* Player list */}
              <h4 className="text-xs font-mono uppercase text-gray-400 mb-3 tracking-widest flex items-center justify-between">
                <span>Список Игроков Лобби ({activeLobby.joinedPlayers.length}/{activeLobby.maxPlayers})</span>
              </h4>

              <div className="space-y-2.5">
                {activeLobby.joinedPlayers.map((p) => {
                  const playerProfile = players.find(x => x.so2Id === p.so2Id);
                  const isHost = p.so2Id === activeLobby.hostId;
                  
                  return (
                    <div 
                      key={p.so2Id} 
                      className={`flex justify-between items-center bg-[#151a22] border rounded px-3 py-2 ${
                        p.ready ? 'border-emerald-500/20' : 'border-[#1f2833]/50'
                      }`}
                    >
                      <div className="flex items-center gap-2">
                        <div className={`w-2 h-2 rounded-full ${p.ready ? 'bg-emerald-500' : 'bg-red-500'}`} />
                        <div>
                          <div className="text-xs font-bold text-white flex items-center gap-1">
                            {p.nickname}
                            {isHost && <span className="text-[9px] bg-red-650 text-white font-mono px-1 rounded">HOST</span>}
                          </div>
                          <div className="text-[10px] text-gray-450 font-mono">
                            ID: {p.so2Id} | {playerProfile?.rank || "Gold I"}
                          </div>
                        </div>
                      </div>

                      <div>
                        {p.ready ? (
                          <span className="text-[10px] text-emerald-400 font-mono font-semibold uppercase tracking-wider flex items-center gap-1">
                            ГОТОВ <Check className="w-3 h-3" />
                          </span>
                        ) : (
                          <span className="text-[10px] text-red-400 font-mono font-semibold uppercase tracking-wider">
                            ЖДУ
                          </span>
                        )}
                      </div>
                    </div>
                  );
                })}

                {/* Fill empty slots */}
                {Array.from({ length: Math.max(0, activeLobby.maxPlayers - activeLobby.joinedPlayers.length) }).map((_, idx) => (
                  <div key={idx} className="border-2 border-dashed border-[#1f2833]/50 border-spacing-1.5 rounded-lg py-3 text-center text-gray-655 text-xs text-mono select-none">
                    Свободный слот (Ожидаем игроков)
                  </div>
                ))}
              </div>
            </div>

            {/* ACTION TRIGGERS IN LOBBY */}
            <div className="mt-6 pt-4 border-t border-[#1f2833]/40 space-y-3">
              {/* Ready toggle */}
              <button
                id="btn-lobby-ready"
                onClick={() => {
                  onToggleReady(activeLobby.id);
                  playSound('click');
                }}
                className={`w-full py-2.5 rounded font-black text-xs uppercase tracking-widest transition-all cursor-pointer ${
                  activeLobby.joinedPlayers.find(p => p.so2Id === currentPlayer.so2Id)?.ready
                    ? 'bg-transparent border border-gray-600 hover:border-gray-500 text-gray-400 hover:text-white'
                    : 'bg-emerald-600 hover:bg-emerald-500 text-white shadow-[0_4px_12px_rgba(16,185,129,0.25)]'
                }`}
              >
                {activeLobby.joinedPlayers.find(p => p.so2Id === currentPlayer.so2Id)?.ready ? 'Отменить ГОТОВНОСТЬ' : 'ПОДТВЕРДИТЬ ГОТОВНОСТЬ'}
              </button>

              {/* Host actions */}
              {activeLobby.hostId === currentPlayer.so2Id && (
                <div className="space-y-2">
                  {activeLobby.status === 'waiting' && (
                    <button
                      onClick={() => {
                        onStartMatch(activeLobby.id);
                        playSound('levelUp');
                      }}
                      disabled={!activeLobby.joinedPlayers.every(p => p.ready)}
                      className={`w-full py-2 rounded font-black text-xs uppercase text-black tracking-wider flex items-center justify-center gap-1.5 transition-all cursor-pointer ${
                        activeLobby.joinedPlayers.every(p => p.ready)
                          ? 'bg-[#ffb300] hover:bg-amber-400'
                          : 'bg-gray-700 text-gray-400 cursor-not-allowed opacity-50'
                      }`}
                    >
                      <Play className="w-3.5 h-3.5 fill-black" /> НАЧАТЬ ИГРУ (КОД ВЫДАН)
                    </button>
                  )}

                  {activeLobby.status === 'progress' && (
                    <>
                      {showScoreForm ? (
                        <div className="bg-black/50 border border-[#1f2833] rounded px-3 py-2 space-y-2">
                          <div className="text-[10px] font-semibold text-gray-450 uppercase mb-1">Счет Стандофф 2</div>
                          <div className="flex items-center gap-3 justify-center">
                            <div className="text-center">
                              <span className="text-[9px] block text-gray-400">Вабиши</span>
                              <input 
                                type="number" 
                                min={0} 
                                value={teamAScore} 
                                onChange={(e) => setTeamAScore(parseInt(e.target.value) || 0)}
                                className="w-12 bg-[#151a22] border border-[#1f2833] text-center font-mono text-white text-sm font-bold rounded py-1"
                              />
                            </div>
                            <div className="text-gray-500 font-bold">:</div>
                            <div className="text-center">
                              <span className="text-[9px] block text-gray-400">Гости</span>
                              <input 
                                type="number" 
                                min={0} 
                                value={teamBScore} 
                                onChange={(e) => setTeamBScore(parseInt(e.target.value) || 0)}
                                className="w-12 bg-[#151a22] border border-[#1f2833] text-center font-mono text-white text-sm font-bold rounded py-1"
                              />
                            </div>
                          </div>
                          
                          <div className="flex gap-1.5 mt-2">
                            <button
                              onClick={() => {
                                onFinishMatch(activeLobby.id, teamAScore, teamBScore);
                                setShowScoreForm(false);
                                playSound('levelUp');
                              }}
                              className="flex-1 py-1 bg-emerald-600 text-white text-[11px] font-bold rounded hover:bg-emerald-500 transition-colors cursor-pointer"
                            >
                              Подтвердить
                            </button>
                            <button
                              onClick={() => setShowScoreForm(false)}
                              className="px-2 py-1 bg-[#1a222e] text-gray-400 text-[11px] rounded hover:text-white cursor-pointer"
                            >
                              Отмена
                            </button>
                          </div>
                        </div>
                      ) : (
                        <button
                          onClick={() => {
                            setShowScoreForm(true);
                            playSound('click');
                          }}
                          className="w-full py-2 bg-gradient-to-r from-red-650 to-orange-600 hover:from-red-500 hover:to-orange-500 text-white font-black text-xs uppercase tracking-wider rounded cursor-pointer transition-all"
                        >
                          Ввести Результаты Матча
                        </button>
                      )}
                    </>
                  )}
                </div>
              )}
            </div>
          </div>

          {/* LOBBY RIGHT PANEL: Instant Coordination Mini Chat */}
          <div className="lg:col-span-1 p-6 flex flex-col justify-between bg-[#0e1117]">
            <div>
              <h4 className="text-xs font-mono uppercase text-[#ffb300] tracking-widest flex items-center gap-1.5 mb-3">
                <MessageSquare className="w-4 h-4 text-[#ffb300]" /> Чат Координации Лобби
              </h4>

              <div id="lobby-messages-scroller" className="space-y-2 h-[260px] overflow-y-auto pr-2 font-sans text-xs">
                {currentLobbyMessages.map((msg) => {
                  const isCurrent = msg.senderId === currentPlayer.so2Id;
                  
                  return (
                    <div 
                      key={msg.id} 
                      className={`max-w-[85%] rounded px-3 py-1.5 text-xs ${
                        isCurrent 
                          ? 'ml-auto bg-[#ffb300]/10 border border-[#ffb300]/20 text-white' 
                          : 'bg-[#151a22] border border-[#1f2833] text-gray-200'
                      }`}
                    >
                      <div className="font-mono text-[9px] text-gray-450 font-semibold mb-0.5 flex justify-between items-center gap-3">
                        <span>{msg.senderNickname}</span>
                        <span>{msg.timestamp}</span>
                      </div>
                      <p className="leading-relaxed whitespace-pre-wrap">{msg.text}</p>
                    </div>
                  );
                })}

                {currentLobbyMessages.length === 0 && (
                  <div className="text-center py-10 text-gray-500 font-mono text-[11px] italic">
                    Напишите в чат, чтобы договориться о карте или тактике!
                  </div>
                )}
              </div>
            </div>

            {/* SEND INPUT */}
            <form onSubmit={handleSendMessage} className="mt-4 flex gap-1.5">
              <input
                id="lobby-chat-input"
                type="text"
                placeholder="Обсудить матч или тактику..."
                value={typedMessage}
                onChange={(e) => setTypedMessage(e.target.value)}
                className="flex-1 bg-[#151a22] border border-[#1f2833]/80 rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-[#ffb300] block"
              />
              <button
                id="btn-send-chat"
                type="submit"
                className="px-4 py-2 bg-[#ffb300] hover:bg-amber-400 text-black font-bold text-xs uppercase tracking-wider rounded transition-all cursor-pointer"
              >
                Отпр.
              </button>
            </form>
          </div>

        </div>
      ) : (
        /* Otherwise show Lobbies Feed and Lobby Creation selector */
        <div id="lobbies-feed-list" className="space-y-6">
          
          {/* Main header menu tab & filters */}
          <div className="flex flex-col sm:flex-row justify-between items-start sm:items-center gap-4 bg-[#0b0c10] border border-[#1f2833]/40 p-4 rounded-xl">
            <div className="flex gap-2">
              <button
                onClick={() => setActiveTab('all')}
                className={`px-4 py-1.5 text-xs font-semibold rounded cursor-pointer ${
                  activeTab === 'all' ? 'bg-[#ffb300] text-black' : 'bg-[#151a22] text-gray-400 hover:text-white'
                }`}
              >
                Все Сборы ({lobbies.length})
              </button>
              <button
                onClick={() => setActiveTab('my')}
                className={`px-4 py-1.5 text-xs font-semibold rounded cursor-pointer ${
                  activeTab === 'my' ? 'bg-[#ffb300] text-black' : 'bg-[#151a22] text-gray-400 hover:text-white'
                }`}
              >
                Активные Игры ({lobbies.filter(l => l.status === 'progress').length})
              </button>
            </div>

            {/* CREATE RECRUITMENT BUTTON */}
            <button
              id="btn-toggle-create-lobby"
              onClick={() => {
                setShowCreateForm(!showCreateForm);
                playSound('click');
              }}
              className="px-4 py-1.5 bg-[#ffb300] hover:bg-amber-400 text-black font-black text-xs uppercase tracking-wider rounded-lg flex items-center gap-1 cursor-pointer transition-all shadow-[0_4px_10px_rgba(255,179,0,0.15)]"
            >
              <Plus className="w-4 h-4 text-black" /> Создать Лобби Сбора
            </button>
          </div>

          {/* CREATE LOBBY COLLAPSIBLE FORM */}
          {showCreateForm && (
            currentPlayer.canCreateLobby ? (
              <div id="create-lobby-form-container" className="bg-[#0b0c10] border-2 border-[#1f2833] rounded-xl p-6 relative">
                <h3 className="text-base font-bold text-white mb-4 uppercase tracking-wider">
                  Настройки Сбора Лобби Standoff 2
                </h3>

                <form onSubmit={handleCreateLobbySubmit} className="grid grid-cols-1 md:grid-cols-4 gap-4">
                  
                  {/* ID Code */}
                  <div className="md:col-span-1">
                    <label className="block text-xs font-mono text-gray-400 mb-1">Ссылка или код лобби</label>
                    <input 
                      type="text" 
                      placeholder="Пример: https://standoff2.com/lobby/..."
                      value={lobbyCode}
                      onChange={(e) => setLobbyCode(e.target.value)}
                      className="w-full bg-[#151a22] border border-[#1f2833] rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-[#ffb300] block"
                      required
                    />
                    <span className="text-[9px] text-gray-450 mt-1 block">Вставьте полную ссылку-приглашение из Standoff 2!</span>
                  </div>

                  {/* Game mode */}
                  <div className="md:col-span-1">
                    <label className="block text-xs font-mono text-gray-400 mb-1">Режим</label>
                    <select 
                      value={selectedMode}
                      onChange={(e) => {
                        const mode = e.target.value as typeof MODES[number];
                        setSelectedMode(mode);
                        setMaxPlayers(mode === '1v1 Dual' ? 2 : mode === '2v2 Retake' ? 4 : 10);
                      }}
                      className="w-full bg-[#151a22] border border-[#1f2833] rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-[#ffb300] block cursor-pointer"
                    >
                      {MODES.map((m) => (
                        <option key={m} value={m}>{m}</option>
                      ))}
                    </select>
                  </div>

                  {/* Map */}
                  <div className="md:col-span-1">
                    <label className="block text-xs font-mono text-gray-400 mb-1">Карта</label>
                    <select 
                      value={selectedMap}
                      onChange={(e) => setSelectedMap(e.target.value as typeof MAPS[number])}
                      className="w-full bg-[#151a22] border border-[#1f2833] rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-[#ffb300] block cursor-pointer"
                    >
                      {MAPS.map((map) => (
                        <option key={map} value={map}>{map}</option>
                      ))}
                    </select>
                  </div>

                  {/* Rank requirement */}
                  <div className="md:col-span-1">
                    <label className="block text-xs font-mono text-gray-400 mb-1">Мин. ранг допуска</label>
                    <select 
                      value={minRank}
                      onChange={(e) => setMinRank(e.target.value)}
                      className="w-full bg-[#151a22] border border-[#1f2833] rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-[#ffb300] block cursor-pointer"
                    >
                      <option value="Any">Без ограничений</option>
                      {RANKS.map((rk) => (
                        <option key={rk} value={rk}>{rk}</option>
                      ))}
                    </select>
                  </div>

                  {/* Description and Action Submit */}
                  <div className="md:col-span-3">
                    <label className="block text-xs font-mono text-gray-400 mb-1">Описание сбора (необязательно)</label>
                    <input 
                      type="text" 
                      placeholder="Например: AWP Only, ретейк точки А, связь в дискорд..."
                      value={description}
                      onChange={(e) => setDescription(e.target.value)}
                      className="w-full bg-[#151a22] border border-[#1f2833] rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-[#ffb300] block"
                    />
                  </div>

                  <div className="md:col-span-1 flex items-end">
                    <button
                      id="btn-submit-lobby"
                      type="submit"
                      className="w-full py-2 bg-[#ffb300] hover:bg-amber-400 text-black font-black text-xs uppercase rounded transition-all cursor-pointer"
                    >
                      Опубликовать
                    </button>
                  </div>

                </form>
              </div>
            ) : (
              <div id="create-lobby-restricted-notice" className="bg-[#0b0c10] border-2 border-amber-500/20 rounded-xl p-5 relative shadow-[inset_0_0_15px_rgba(245,158,11,0.02)]">
                <div className="flex items-start gap-4">
                  <div className="p-3 bg-amber-500/10 rounded-lg text-amber-500 border border-amber-500/15 shrink-0">
                    <AlertCircle className="w-6 h-6" />
                  </div>
                  <div className="space-y-1 my-auto">
                    <h4 className="text-sm font-bold text-white uppercase tracking-wider flex items-center gap-2">
                      <span className="text-amber-500">Допуск ограничен:</span> Вы обычный игрок
                    </h4>
                    <p className="text-xs text-gray-300 leading-relaxed text-left">
                      Обычные люди не могут создавать сборы лобби. Для получения такой возможности вам нужен специальный допуск, который выдает <span className="text-[#ffb300] font-bold">Менеджер (Администратор)</span> через Панель Управления.
                    </p>
                    <p className="text-[11px] text-gray-450 leading-relaxed font-mono text-left">
                      Если вы хотите организовать тренировочные или клановые матчи, пожалуйста, обратитесь к Администратору за разрешением на создание лобби.
                    </p>
                  </div>
                </div>
                
                <div className="mt-4 pt-3 border-t border-[#1f2833]/30 flex justify-end">
                  <button
                    onClick={() => setShowCreateForm(false)}
                    className="px-4 py-1.5 bg-amber-500 hover:bg-amber-400 text-black font-black text-[10px] uppercase tracking-wider rounded font-mono transition-colors cursor-pointer"
                  >
                    Закрыть уведомление
                  </button>
                </div>
              </div>
            )
          )}

          {/* ACTIVE LOBBIES DISPLAY FEED */}
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {lobbies
              .filter(l => activeTab === 'all' ? true : l.status === 'progress')
              .map((lobby) => {
                const isFull = lobby.joinedPlayers.length >= lobby.maxPlayers;
                
                return (
                  <div 
                    key={lobby.id} 
                    className="bg-[#0b0c10] border border-[#1f2833]/60 relative rounded-xl overflow-hidden shadow-lg hover:border-[#ffb300]/30 hover:shadow-2xl hover:shadow-[#ffb300]/5 transition-all flex flex-col justify-between"
                  >
                    <div>
                      {/* Top banner visual map */}
                      <div className="relative h-28 bg-[#0c0f13] overflow-hidden border-b border-[#1f2833]/50">
                        <div className="absolute inset-0 bg-gradient-to-t from-[#0b0c10] to-black/40 z-10" />
                        <img 
                          src={mapThumbnails[lobby.map] || "https://images.unsplash.com/photo-1542751371-adc38448a05e?auto=format&fit=crop&q=80&w=400"} 
                          alt={lobby.map} 
                          className="w-full h-full object-cover opacity-50 scale-100 hover:scale-105 transition-transform duration-500"
                        />
                        
                        <div className="absolute top-2.5 right-2.5 z-20">
                          <span className={`px-2 py-0.5 rounded text-[9px] font-mono font-bold tracking-wider uppercase border ${
                            lobby.status === 'waiting' 
                              ? 'bg-amber-500/10 text-amber-400 border-amber-500/20' 
                              : lobby.status === 'progress'
                              ? 'bg-blue-500/10 text-blue-400 border-blue-500/20 animate-pulse'
                              : 'bg-emerald-500/10 text-emerald-400 border-emerald-500/20'
                          }`}>
                            {lobby.status === 'waiting' && 'Ожидание'}
                            {lobby.status === 'progress' && 'В игре'}
                            {lobby.status === 'completed' && 'Матч Окончен'}
                          </span>
                        </div>

                        <div className="absolute bottom-2.5 left-3.5 z-20">
                          <div className="text-[10px] uppercase font-mono text-[#ffb300] tracking-widest flex items-center gap-1">
                            <Gamepad2 className="w-3.5 h-3.5" /> {lobby.mode}
                          </div>
                          <h4 className="text-lg font-black font-sans text-white mt-0.5">{lobby.map}</h4>
                        </div>
                      </div>

                      {/* Info layout */}
                      <div className="p-4 space-y-2.5 text-xs text-gray-300">
                        <div className="flex justify-between border-b border-[#1f2833]/30 pb-2">
                          <span className="text-gray-400">Организатор:</span>
                          <span className="font-mono font-bold text-white flex items-center gap-1">
                            <Star className="w-3 h-3 text-[#ffb300] fill-[#ffb300]" /> {lobby.hostNickname}
                          </span>
                        </div>
                        
                        <div className="flex justify-between border-b border-[#1f2833]/30 pb-2">
                          <span className="text-gray-400">Участники лобби:</span>
                          <span className="font-semibold text-white flex items-center gap-1.5">
                            <Users className="w-3.5 h-3.5 text-gray-400" />
                            {lobby.joinedPlayers.length} / {lobby.maxPlayers}
                          </span>
                        </div>

                        <div className="flex justify-between border-b border-[#1f2833]/30 pb-2">
                          <span className="text-gray-400">Мин. допуск:</span>
                          <span className="font-mono text-[#ffb300] font-black">{lobby.minRank}</span>
                        </div>

                        {lobby.description && (
                          <p className="text-[11px] text-gray-400 leading-relaxed italic bg-black/30 p-2 border border-[#1f2833]/40 rounded line-clamp-2">
                            &ldquo;{lobby.description}&rdquo;
                          </p>
                        )}
                      </div>
                    </div>

                    {/* JOIN LOBBY ACTION OR MATCH SCORE */}
                    <div className="p-4 pt-0">
                      {lobby.status === 'completed' ? (
                        <div className="bg-emerald-950/20 border border-emerald-500/20 text-center rounded py-2 text-xs font-mono font-semibold text-emerald-400">
                          Результат: {lobby.teamAScore} : {lobby.teamBScore}
                        </div>
                      ) : (
                        <button
                          onClick={() => {
                            if (isFull) {
                              alert("Лобби заполнено!");
                              return;
                            }
                            onJoinLobby(lobby.id);
                            playSound('levelUp');
                          }}
                          disabled={isFull && lobby.status === 'waiting'}
                          className={`w-full py-2.5 rounded font-black text-xs uppercase tracking-widest transition-all cursor-pointer flex items-center justify-center gap-1.5 ${
                            isFull 
                              ? 'bg-gray-800 text-gray-500 cursor-not-allowed'
                              : 'bg-transparent border border-[#ffb300] text-[#ffb300] hover:bg-[#ffb300] hover:text-black shadow-[0_4px_12px_rgba(255,179,0,0.05)]'
                          }`}
                        >
                          {isFull ? "Лобби заполнено" : "Подключиться к Сбору"} <ArrowRight className="w-4 h-4" />
                        </button>
                      )}
                    </div>
                  </div>
                );
              })}

            {lobbies.length === 0 && (
              <div className="col-span-full text-center py-16 border-2 border-dashed border-[#1f2833]/50 rounded-xl">
                <Users className="w-12 h-12 text-gray-600 mx-auto mb-3 animate-pulse" />
                <h4 className="text-base text-white font-bold mb-1">Активных сборов нет</h4>
                <p className="text-xs text-gray-400 max-w-sm mx-auto">
                  Сборы лобби Standoff 2 временно отсутствуют. Нажмите кнопку выше и создайте первый тренировочный матч!
                </p>
              </div>
            )}
          </div>

        </div>
      )}

    </div>
  );
}
