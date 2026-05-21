import { PlayerProfile, Lobby } from './types';

// Web Audio synthesizer for gaming sound effects without external files (disabled as per request)
export const playSound = (type: 'shoot' | 'hit' | 'miss' | 'levelUp' | 'click' | 'countdown') => {
  // Sound is fully disabled
};

export const INITIAL_PLAYERS: PlayerProfile[] = [
  {
    so2Id: "77777777", // Simple ID for admin testing or master profile
    nickname: "Admin_Manager",
    rank: "Legend",
    status: "verified",
    rating: 2850,
    matchesPlayed: 142,
    wins: 98,
    losses: 44,
    aimHighScore: 840,
    reactionBest: 168,
    joinedAt: "2026-05-18T12:00:00Z",
    canCreateLobby: true,
    pin: "1111"
  },
  {
    so2Id: "10283948",
    nickname: "SaiRex_Standoff",
    rank: "Legend",
    status: "verified",
    rating: 2920,
    matchesPlayed: 180,
    wins: 125,
    losses: 55,
    aimHighScore: 920,
    reactionBest: 155,
    joinedAt: "2026-05-19T08:30:00Z",
    canCreateLobby: true,
    pin: "1111"
  },
  {
    so2Id: "38495018",
    nickname: "Gentont_Kill",
    rank: "Ranger",
    status: "verified",
    rating: 2310,
    matchesPlayed: 94,
    wins: 62,
    losses: 32,
    aimHighScore: 710,
    reactionBest: 185,
    joinedAt: "2026-05-19T14:20:00Z",
    pin: "1111"
  },
  {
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
    joinedAt: "2026-05-20T01:10:00Z",
    pin: "1111"
  },
  {
    so2Id: "93740182",
    nickname: "sh4dow_play",
    rank: "Champion",
    status: "verified",
    rating: 2540,
    matchesPlayed: 110,
    wins: 76,
    losses: 34,
    aimHighScore: 790,
    reactionBest: 172,
    joinedAt: "2026-05-20T03:45:00Z",
    pin: "1111"
  },
  {
    so2Id: "48201938",
    nickname: "Kitsune_Slayer",
    rank: "Gold IV",
    status: "verified",
    rating: 1450,
    matchesPlayed: 12,
    wins: 7,
    losses: 5,
    aimHighScore: 420,
    reactionBest: 245,
    joinedAt: "2026-05-20T09:15:00Z",
    pin: "1111"
  },
  {
    so2Id: "59382019",
    nickname: "Desand_Aim",
    rank: "Silver IV",
    status: "blocked",
    rating: 980,
    matchesPlayed: 25,
    wins: 8,
    losses: 17,
    aimHighScore: 310,
    reactionBest: 290,
    joinedAt: "2026-05-18T15:22:00Z",
    pin: "1111"
  },
  {
    so2Id: "28491038",
    nickname: "ZmeY_SO2",
    rank: "Gold III",
    status: "verified",
    rating: 1380,
    matchesPlayed: 8,
    wins: 4,
    losses: 4,
    aimHighScore: 490,
    reactionBest: 210,
    joinedAt: "2026-05-20T11:42:00Z",
    pin: "1111"
  }
];

export const INITIAL_LOBBIES: Lobby[] = [
  {
    id: "lob_1",
    so2LobbyCode: "748590",
    hostId: "10283948",
    hostNickname: "SaiRex_Standoff",
    mode: "1v1 Dual",
    map: "Rust",
    minRank: "Phoenix",
    status: "waiting",
    joinedPlayers: [
      { so2Id: "10283948", nickname: "SaiRex_Standoff", ready: true }
    ],
    maxPlayers: 2,
    description: "1v1 Only Deagle/M40 headshots, fast lobbies",
    createdAt: "2026-05-20T21:00:00Z"
  },
  {
    id: "lob_2",
    so2LobbyCode: "928374",
    hostId: "93740182",
    hostNickname: "sh4dow_play",
    mode: "2v2 Retake",
    map: "Province",
    minRank: "Gold III",
    status: "waiting",
    joinedPlayers: [
      { so2Id: "93740182", nickname: "sh4dow_play", ready: true },
      { so2Id: "38495018", nickname: "Gentont_Kill", ready: true }
    ],
    maxPlayers: 4,
    description: "Province Retake B site. Enter Discord link in Standoff chat.",
    createdAt: "2026-05-20T21:10:00Z"
  },
  {
    id: "lob_3",
    so2LobbyCode: "384920",
    hostId: "84729103",
    hostNickname: "NekitSO2",
    mode: "5v5 Match",
    map: "Sandstone",
    minRank: "Any",
    status: "progress",
    joinedPlayers: [
      { so2Id: "84729103", nickname: "NekitSO2", ready: true },
      { so2Id: "10283948", nickname: "SaiRex_Standoff", ready: true }
    ],
    maxPlayers: 10,
    description: "Training clan-war style, full matchmaking simulation.",
    createdAt: "2026-05-20T20:45:00Z"
  }
];

export const RANKS = [
  "Silver I",
  "Silver II",
  "Silver III",
  "Silver IV",
  "Gold I",
  "Gold II",
  "Gold III",
  "Gold IV",
  "Phoenix",
  "Ranger",
  "Champion",
  "Legend"
];

export const MAPS = ["Rust", "Province", "Sandstone", "Sakura", "Zone 9", "Calypso", "Lakeside"] as const;

export const MODES = [
  "1v1 Dual",
  "2v2 Retake",
  "5v5 Match",
  "Clutch Practice",
  "Arms Race"
] as const;

// Helper to format timestamps
export const formatTime = (isoString: string) => {
  try {
    const d = new Date(isoString);
    return d.toLocaleTimeString('ru-RU', { hour: '2-digit', minute: '2-digit' });
  } catch {
    return "??:??";
  }
};
