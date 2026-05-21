export type PlayerStatus = 'pending' | 'verified' | 'blocked';

export interface PlayerProfile {
  so2Id: string; // Standoff 2 ID (e.g. "10482938")
  nickname: string;
  rank: string; // Silver, Gold, Phoenix, Ranger, Champion, Legend
  status: PlayerStatus;
  rating: number; // Elo rating
  matchesPlayed: number;
  wins: number;
  losses: number;
  aimHighScore: number;
  reactionBest: number; // in milliseconds
  joinedAt: string;
  canCreateLobby?: boolean; // Granted by manager to create lobbies
  pin?: string; // Secure 4-digit PIN for access protection
}

export interface Lobby {
  id: string; // Platform lobby ID
  so2LobbyCode: string; // Actual Standoff 2 Lobby Code/ID to join in game (e.g. "829381")
  hostId: string;
  hostNickname: string;
  mode: '1v1 Dual' | '2v2 Retake' | '5v5 Match' | 'Clutch Practice' | 'Arms Race';
  map: 'Rust' | 'Province' | 'Sandstone' | 'Sakura' | 'Zone 9' | 'Calypso' | 'Lakeside';
  minRank: string; // Minimum rank allowed or "Any"
  status: 'waiting' | 'progress' | 'completed';
  joinedPlayers: Array<{ so2Id: string; nickname: string; ready: boolean }>;
  maxPlayers: number;
  teamAScore?: number;
  teamBScore?: number;
  description?: string;
  createdAt: string;
}

export interface ChatMessage {
  id: string;
  lobbyId: string;
  senderNickname: string;
  senderId: string;
  text: string;
  timestamp: string;
  isAdmin?: boolean;
}

export interface SystemLog {
  id: string;
  action: string;
  timestamp: string;
  type: 'info' | 'success' | 'warning';
}
