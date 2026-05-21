import React, { useState } from 'react';
import { 
  Users, Check, X, ShieldAlert, Search, UserPlus, 
  Settings, Save, Activity, Trash2, Award, LogOut 
} from 'lucide-react';
import { PlayerProfile, PlayerStatus, SystemLog } from '../types';
import { RANKS, playSound } from '../utils';

interface AdminPanelProps {
  players: PlayerProfile[];
  logs: SystemLog[];
  platformNotice: string;
  onUpdatePlayerStatus: (so2Id: string, status: PlayerStatus) => void;
  onToggleLobbyPermission?: (so2Id: string) => void;
  onAddPlayer: (player: Omit<PlayerProfile, 'aimHighScore' | 'reactionBest' | 'joinedAt' | 'rating' | 'matchesPlayed' | 'wins' | 'losses'>) => void;
  onDeletePlayer: (so2Id: string) => void;
  onUpdateNotice: (notice: string) => void;
  onResetDatabase: () => void;
}

export default function AdminPanel({
  players,
  logs,
  platformNotice,
  onUpdatePlayerStatus,
  onToggleLobbyPermission,
  onAddPlayer,
  onDeletePlayer,
  onUpdateNotice,
  onResetDatabase
}: AdminPanelProps) {
  const [isAdminAuthenticated, setIsAdminAuthenticated] = useState<boolean>(false);
  const [adminPassword, setAdminPassword] = useState<string>('');
  const [passwordError, setPasswordError] = useState<string>('');

  // Forms values
  const [searchQuery, setSearchQuery] = useState<string>('');
  const [filterStatus, setFilterStatus] = useState<PlayerStatus | 'all'>('all');
  const [newId, setNewId] = useState<string>('');
  const [newNickname, setNewNickname] = useState<string>('');
  const [newRank, setNewRank] = useState<string>(RANKS[4]); // default Gold I
  const [customNotice, setCustomNotice] = useState<string>(platformNotice);
  const [noticeSaved, setNoticeSaved] = useState<boolean>(false);
  
  // Quick password check
  const handleAdminLogin = (e: React.FormEvent) => {
    e.preventDefault();
    if (adminPassword === '1369') {
      setIsAdminAuthenticated(true);
      setPasswordError('');
      playSound('levelUp');
    } else {
      setPasswordError('Неверный пароль администратора.');
      playSound('miss');
    }
  };

  const handleAddPlayerSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newId || !newNickname) return;
    
    // Check if player ID is valid 6-10 digits
    if (!/^\d{5,10}$/.test(newId)) {
      alert("ID Standoff 2 должен состоять только из 5-10 цифр!");
      return;
    }

    // Check if ID already exists
    if (players.some(p => p.so2Id === newId)) {
      alert("Игрок с таким ID уже зарегистрирован!");
      return;
    }

    onAddPlayer({
      so2Id: newId,
      nickname: newNickname,
      rank: newRank,
      status: 'verified' // default whitelisted immediately when admin adds them
    });

    setNewId('');
    setNewNickname('');
    playSound('hit');
  };

  const handleSaveNotice = () => {
    onUpdateNotice(customNotice);
    setNoticeSaved(true);
    playSound('hit');
    setTimeout(() => setNoticeSaved(false), 3000);
  };

  // Filter and search players
  const filteredPlayers = players.filter(player => {
    const matchesSearch = player.nickname.toLowerCase().includes(searchQuery.toLowerCase()) || 
                          player.so2Id.includes(searchQuery);
    const matchesFilter = filterStatus === 'all' ? true : player.status === filterStatus;
    return matchesSearch && matchesFilter;
  });

  const pendingCount = players.filter(p => p.status === 'pending').length;
  const verifiedCount = players.filter(p => p.status === 'verified').length;
  const blockedCount = players.filter(p => p.status === 'blocked').length;

  if (!isAdminAuthenticated) {
    return (
      <div id="admin-auth-container" className="max-w-md mx-auto bg-[#0b0c10] border-2 border-red-500/30 rounded-xl p-8 text-center shadow-xl my-10 relative">
        <div className="absolute top-0 left-1/2 -translate-x-1/2 -translate-y-1/2 w-12 h-12 rounded-full bg-red-600 flex items-center justify-center text-white shadow-lg">
          <ShieldAlert className="w-6 h-6 animate-pulse" />
        </div>
        
        <h3 className="text-xl font-bold font-sans text-white mt-4 mb-2">Вход в Админ-Панель Менеджера</h3>
        <p className="text-xs text-gray-400 mb-6">
          Введите секретный код доступа для регулирования игроков, системных лобби и редактирования новостей.
        </p>

        <form onSubmit={handleAdminLogin} className="space-y-4">
          <div>
            <label className="text-left block text-xs font-mono text-gray-400 mb-1.5 uppercase">Пароль Администратора</label>
            <input 
              id="admin-pass-field"
              type="password"
              placeholder="••••••••"
              value={adminPassword}
              onChange={(e) => setAdminPassword(e.target.value)}
              className="w-full bg-[#151a22] border border-[#1f2833]/80 rounded-lg px-4 py-2.5 text-white text-sm focus:outline-none focus:border-red-500 transition-colors block"
            />
            {passwordError && (
              <span className="text-red-500 text-xs mt-1.5 text-left block font-mono">{passwordError}</span>
            )}
          </div>

          <button
            id="admin-login-btn"
            type="submit"
            className="w-full py-2.5 bg-red-600 hover:bg-red-500 cursor-pointer text-white font-semibold text-sm rounded-lg transition-colors flex items-center justify-center gap-2 shadow-[0_4px_10px_rgba(220,38,38,0.25)]"
          >
            <ShieldAlert className="w-4 h-4" /> Авторизоваться
          </button>
        </form>
      </div>
    );
  }

  return (
    <div id="admin-control-hub" className="space-y-6">
      
      {/* Top Banner stats */}
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4">
        <div className="bg-[#151a22]/80 border border-[#1f2833]/70 rounded-xl p-4 flex items-center justify-between">
          <div>
            <div className="text-[10px] font-mono uppercase tracking-wider text-gray-400">На проверке доступов</div>
            <div className="text-3xl font-black font-mono text-amber-500 mt-1">{pendingCount}</div>
          </div>
          <div className="w-10 h-10 rounded-full bg-amber-500/10 flex items-center justify-center text-amber-400">
            <Activity className="w-5 h-5 animate-pulse" />
          </div>
        </div>

        <div className="bg-[#151a22]/80 border border-[#1f2833]/70 rounded-xl p-4 flex items-center justify-between">
          <div>
            <div className="text-[10px] font-mono uppercase tracking-wider text-gray-400">Белый Список (Допущено)</div>
            <div className="text-3xl font-black font-mono text-emerald-400 mt-1">{verifiedCount}</div>
          </div>
          <div className="w-10 h-10 rounded-full bg-emerald-500/10 flex items-center justify-center text-emerald-400">
            <Users className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-[#151a22]/80 border border-[#1f2833]/70 rounded-xl p-4 flex items-center justify-between">
          <div>
            <div className="text-[10px] font-mono uppercase tracking-wider text-gray-400">Заблокировано игроков</div>
            <div className="text-3xl font-black font-mono text-red-500 mt-1">{blockedCount}</div>
          </div>
          <div className="w-10 h-10 rounded-full bg-red-500/10 flex items-center justify-center text-red-500">
            <ShieldAlert className="w-5 h-5" />
          </div>
        </div>

        <div className="bg-[#151a22]/80 border border-red-500/20 rounded-xl p-4 flex items-center justify-between">
          <div>
            <div className="text-[10px] font-mono uppercase tracking-wider text-gray-400">Панель Управления</div>
            <button
              onClick={() => setIsAdminAuthenticated(false)}
              className="mt-1 flex items-center gap-1.5 text-xs text-red-400 hover:text-red-300 font-bold transition-colors cursor-pointer"
            >
              <LogOut className="w-3.5 h-3.5" /> Выйти из сессии
            </button>
          </div>
          <div className="w-10 h-10 rounded-full bg-red-600/10 flex items-center justify-center text-red-400">
            <Settings className="w-5 h-5" />
          </div>
        </div>
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        
        {/* Left column: Add Player and Notice banner config */}
        <div className="lg:col-span-1 space-y-6">
          
          {/* Add player manually form */}
          <div className="bg-[#0b0c10] border border-[#1f2833]/60 rounded-xl p-5 shadow-lg">
            <h4 className="text-sm font-bold text-white mb-3 uppercase tracking-wider flex items-center gap-2 border-b border-[#1f2833] pb-2">
              <UserPlus className="w-4 h-4 text-[#ffb300]" /> Добавить в Белый список
            </h4>

            <form onSubmit={handleAddPlayerSubmit} className="space-y-4">
              <div>
                <label className="block text-[11px] font-mono text-gray-400 mb-1">ID Standoff 2</label>
                <input 
                  type="text" 
                  placeholder="Например: 10283948" 
                  value={newId}
                  onChange={(e) => setNewId(e.target.value.replace(/\D/g, ''))} // only accept digits
                  maxLength={10}
                  className="w-full bg-[#151a22] border border-[#1f2833]/80 rounded px-3 py-2 text-xs text-white uppercase focus:outline-none focus:border-[#ffb300] tracking-wider font-mono block"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono text-gray-400 mb-1">Никнейм игрока</label>
                <input 
                  type="text" 
                  placeholder="Никнейм в Standoff 2" 
                  value={newNickname}
                  onChange={(e) => setNewNickname(e.target.value)}
                  className="w-full bg-[#151a22] border border-[#1f2833]/80 rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-[#ffb300] block"
                  required
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono text-gray-400 mb-1">Ранг в игре</label>
                <select 
                  value={newRank}
                  onChange={(e) => setNewRank(e.target.value)}
                  className="w-full bg-[#151a22] border border-[#1f2833]/80 rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-[#ffb300] block cursor-pointer"
                >
                  {RANKS.map((rk) => (
                    <option key={rk} value={rk}>{rk}</option>
                  ))}
                </select>
              </div>

              <button
                type="submit"
                className="w-full py-2 bg-[#ffb300] hover:bg-[#e6a100] text-black font-bold text-xs uppercase rounded transition-colors tracking-wider cursor-pointer"
              >
                Добавить & Одобрить
              </button>
            </form>
          </div>

          {/* Edit Alert message */}
          <div className="bg-[#0b0c10] border border-[#1f2833]/60 rounded-xl p-5 shadow-lg">
            <h4 className="text-sm font-bold text-white mb-3 uppercase tracking-wider flex items-center gap-2 border-b border-[#1f2833] pb-2">
              <Save className="w-4 h-4 text-[#ffb300]" /> Объявление Платформы
            </h4>
            <p className="text-[11px] text-gray-400 mb-3">
              Это сообщение увидят все игроки на главной странице в яркой бегущей ленте / баннере.
            </p>

            <textarea 
              rows={3}
              value={customNotice}
              onChange={(e) => setCustomNotice(e.target.value)}
              placeholder="Введите объявление для игроков..."
              className="w-full bg-[#151a22] border border-[#1f2833]/80 rounded px-3 py-2 text-xs text-white focus:outline-none focus:border-[#ffb300] resize-none mb-3 block"
            />

            <button
              onClick={handleSaveNotice}
              className="w-full py-2 bg-emerald-600 hover:bg-emerald-500 text-white font-semibold text-xs rounded transition-colors flex items-center justify-center gap-1 cursor-pointer"
            >
              <Save className="w-3.5 h-3.5" /> {noticeSaved ? "Объявление Сохранено!" : "Сохранить и Синхронизировать"}
            </button>
          </div>

          {/* Developer Control */}
          <div className="bg-[#0b0c10] border border-red-500/20 rounded-xl p-5 shadow-lg">
            <h4 className="text-xs font-bold text-red-400 mb-2 uppercase tracking-widest flex items-center gap-1.5">
              <Trash2 className="w-3.5 h-3.5" /> Сброс Окружения
            </h4>
            <p className="text-[10px] text-gray-450 mb-3">
              Удалить все локальные изменения и восстановить начальных киберспортсменов (Nickel, Gentont, SaiRex).
            </p>
            <button
              onClick={() => {
                if(window.confirm("Вы уверены, что хотите сбросить игроков к исходной базе данных? Это сотрет новые регистрации.")) {
                  onResetDatabase();
                  playSound('levelUp');
                }
              }}
              className="w-full py-2 bg-transparent hover:bg-red-950/40 border border-red-500/40 hover:border-red-500 text-red-500 hover:text-white font-medium text-xs rounded transition-all cursor-pointer"
            >
              Сбросить к исходным
            </button>
          </div>

        </div>

        {/* Right column: Main Whitelist search & list management */}
        <div className="lg:col-span-2 space-y-4">
          
          <div className="bg-[#0b0c10] border border-[#1f2833]/60 rounded-xl p-5 shadow-lg">
            
            {/* Filtering toolbar */}
            <div className="flex flex-col sm:flex-row gap-3 justify-between items-center mb-5 pb-4 border-b border-[#1f2833]/50">
              <h3 className="text-sm font-bold text-white uppercase tracking-wider">
                Управление доступом игроков ({filteredPlayers.length})
              </h3>
              
              <div className="flex flex-wrap gap-2 w-full sm:w-auto">
                <button 
                  onClick={() => setFilterStatus('all')}
                  className={`px-2.5 py-1 text-xs font-semibold rounded cursor-pointer ${filterStatus === 'all' ? 'bg-[#ffb300] text-black' : 'bg-[#151a22] text-gray-400 hover:text-white'}`}
                >
                  Все
                </button>
                <button 
                  onClick={() => setFilterStatus('pending')}
                  className={`px-2.5 py-1 text-xs font-semibold rounded relative cursor-pointer ${filterStatus === 'pending' ? 'bg-amber-500 text-black' : 'bg-[#151a22] text-gray-400 hover:text-white'}`}
                >
                  Ожидают ({pendingCount})
                </button>
                <button 
                  onClick={() => setFilterStatus('verified')}
                  className={`px-2.5 py-1 text-xs font-semibold rounded cursor-pointer ${filterStatus === 'verified' ? 'bg-emerald-600 text-white' : 'bg-[#151a22] text-gray-400 hover:text-white'}`}
                >
                  Белый лист ({verifiedCount})
                </button>
                <button 
                  onClick={() => setFilterStatus('blocked')}
                  className={`px-2.5 py-1 text-xs font-semibold rounded cursor-pointer ${filterStatus === 'blocked' ? 'bg-red-650 text-white' : 'bg-[#151a22] text-gray-400 hover:text-white'}`}
                >
                  Бан ({blockedCount})
                </button>
              </div>
            </div>

            {/* Live Search bar */}
            <div className="relative mb-4">
              <Search className="w-4 h-4 text-gray-450 absolute left-3.5 top-1/2 -translate-y-1/2" />
              <input
                type="text"
                placeholder="Поиск по никнейму или Standoff 2 ID..."
                value={searchQuery}
                onChange={(e) => setSearchQuery(e.target.value)}
                className="w-full bg-[#151a22] border border-[#1f2833]/80 rounded-lg pl-10 pr-4 py-2 text-xs text-white focus:outline-none focus:border-[#ffb300] block"
              />
            </div>

            {/* Players Table list */}
            {filteredPlayers.length === 0 ? (
              <div className="text-center py-10 border border-[#1f2833]/40 border-dashed rounded-lg">
                <Users className="w-10 h-10 text-gray-600 mx-auto mb-2" />
                <p className="text-gray-400 text-sm">Игроки не найдены по заданным критериям.</p>
              </div>
            ) : (
              <div className="overflow-x-auto">
                <table className="w-full text-left border-collapse">
                  <thead>
                    <tr className="border-b border-[#1f2833]/60 text-gray-400 text-[10px] font-mono uppercase">
                      <th className="py-2.5 px-3">Код ID</th>
                      <th className="py-2.5 px-3">Игрок / Ранг</th>
                      <th className="py-2.5 px-3">Рекорд Аима</th>
                      <th className="py-2.5 px-3">Результаты</th>
                      <th className="py-2.5 px-3">Статус</th>
                      <th className="py-2.5 px-3">Допуск Лобби</th>
                      <th className="py-2.5 px-3 text-right">Разрешить доступ?</th>
                    </tr>
                  </thead>
                  <tbody className="divide-y divide-[#1f2833]/30 text-xs">
                    {filteredPlayers.map((player) => (
                      <tr key={player.so2Id} className="hover:bg-[#151a22]/35 transition-colors">
                        <td className="py-3 px-3 font-mono font-bold text-[#ffb300] tracking-wider select-all">
                          {player.so2Id}
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          <div className="font-semibold text-white">{player.nickname}</div>
                          <div className="text-[10px] text-gray-450 font-mono mt-0.5">{player.rank}</div>
                        </td>
                        <td className="py-3 px-3 font-mono">
                          {player.aimHighScore > 0 ? (
                            <span className="text-white flex items-center gap-1 text-[11px]">
                              <Award className="w-3.5 h-3.5 text-amber-500" /> {player.aimHighScore} очков
                            </span>
                          ) : (
                            <span className="text-gray-500 font-normal">Нет рекорда</span>
                          )}
                        </td>
                        <td className="py-3 px-3 font-mono text-[11px] text-gray-400 whitespace-nowrap">
                          {player.wins}W - {player.losses}L ({player.matchesPlayed} игр)
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          {player.status === 'verified' && (
                            <span className="px-1.5 py-0.5 text-[9px] font-mono tracking-wider uppercase bg-emerald-500/10 text-emerald-400 border border-emerald-500/20 rounded">
                              Разрешен
                            </span>
                          )}
                          {player.status === 'pending' && (
                            <span className="px-1.5 py-0.5 text-[9px] font-mono tracking-wider uppercase bg-amber-500/10 text-amber-400 border border-amber-500/20 rounded">
                              Проверяется
                            </span>
                          )}
                          {player.status === 'blocked' && (
                            <span className="px-1.5 py-0.5 text-[9px] font-mono tracking-wider uppercase bg-red-500/10 text-red-400 border border-red-500/20 rounded">
                              Бан
                            </span>
                          )}
                        </td>
                        <td className="py-3 px-3 whitespace-nowrap">
                          {player.canCreateLobby ? (
                            <button
                              onClick={() => onToggleLobbyPermission?.(player.so2Id)}
                              className="px-2.5 py-1 text-[10px] font-mono font-bold tracking-wider uppercase bg-emerald-500/15 text-emerald-400 border border-emerald-500/35 rounded hover:bg-red-500/10 hover:text-red-450 hover:border-red-500/30 transition-all cursor-pointer"
                              title="Отозвать допуск на создание лобби"
                            >
                              Да (Одобрен)
                            </button>
                          ) : (
                            <button
                              onClick={() => onToggleLobbyPermission?.(player.so2Id)}
                              className="px-2.5 py-1 text-[10px] font-mono font-semibold tracking-wider uppercase bg-[#1f2833]/40 text-gray-400 border border-[#1f2833]/60 rounded hover:bg-emerald-500/15 hover:text-emerald-400 hover:border-emerald-500/35 transition-all cursor-pointer"
                              title="Выдать допуск на создание лобби"
                            >
                              Нет (Обычный)
                            </button>
                          )}
                        </td>
                        <td className="py-3 px-3 text-right">
                          <div className="flex gap-1.5 justify-end">
                            {player.status !== 'verified' && (
                              <button
                                onClick={() => {
                                  onUpdatePlayerStatus(player.so2Id, 'verified');
                                  playSound('hit');
                                }}
                                title="Дать доступ (Одобрить)"
                                className="p-1 rounded bg-emerald-600/20 hover:bg-emerald-600 text-emerald-400 hover:text-white transition-all cursor-pointer"
                              >
                                <Check className="w-3.5 h-3.5" />
                              </button>
                            )}
                            
                            {player.status !== 'blocked' && (
                              <button
                                onClick={() => {
                                  onUpdatePlayerStatus(player.so2Id, 'blocked');
                                  playSound('miss');
                                }}
                                title="Заблокировать"
                                className="p-1 rounded bg-red-600/20 hover:bg-red-650 text-red-450 hover:text-white transition-all cursor-pointer"
                              >
                                <X className="w-3.5 h-3.5" />
                              </button>
                            )}

                            <button
                              onClick={() => {
                                if(window.confirm(`Удалить игрока ${player.nickname} (${player.so2Id})?`)) {
                                  onDeletePlayer(player.so2Id);
                                  playSound('miss');
                                }
                              }}
                              title="Удалить"
                              className="p-1 rounded bg-gray-800 hover:bg-gray-700 text-gray-400 hover:text-white transition-all cursor-pointer animate-none"
                            >
                              <Trash2 className="w-3.5 h-3.5" />
                            </button>
                          </div>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* System logs section */}
          <div className="bg-[#0b0c10] border border-[#1f2833]/60 rounded-xl p-5 shadow-lg">
            <h4 className="text-xs font-bold text-white mb-3 uppercase tracking-wider flex items-center justify-between">
              <span>Лог действий Менеджера</span>
              <span className="text-[10px] font-mono text-gray-500 lowercase">live audit</span>
            </h4>

            <div className="space-y-1.5 max-h-[160px] overflow-y-auto pr-2 font-mono text-[10px] divide-y divide-[#1f2833]/20">
              {logs.map((log) => (
                <div key={log.id} className="pt-1.5 first:pt-0 flex items-start justify-between text-gray-400 gap-2">
                  <div className="flex items-center gap-1.5">
                    <span className={`w-1.5 h-1.5 rounded-full ${
                      log.type === 'success' ? 'bg-emerald-500' :
                      log.type === 'warning' ? 'bg-red-500' : 'bg-[#ffb300]'
                    }`} />
                    <span>{log.action}</span>
                  </div>
                  <span className="text-gray-500 shrink-0">
                    {new Date(log.timestamp).toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit', second: '2-digit' })}
                  </span>
                </div>
              ))}
              {logs.length === 0 && (
                <div className="text-center py-4 text-gray-500">Лобовые активность пуста.</div>
              )}
            </div>
          </div>

        </div>

      </div>

    </div>
  );
}
