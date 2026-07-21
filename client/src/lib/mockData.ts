// ============================================================
// MOCK DATA - HOODIE Launcher
// All data is mocked for now. Replace with real blockchain calls later.
// ============================================================

export interface Token {
  id: string;
  name: string;
  symbol: string;
  logo: string;
  description: string;
  price: number;
  marketCap: number;
  volume24h: number;
  volume7d: number;
  holders: number;
  creator: string;
  createdAt: number;
  bondingCurveProgress: number;
  change24h: number;
  website?: string;
  twitter?: string;
  telegram?: string;
}

export interface Transaction {
  id: string;
  type: "buy" | "sell" | "launch";
  tokenName: string;
  tokenSymbol: string;
  amount: number;
  price: number;
  total: number;
  from: string;
  to: string;
  timestamp: number;
  txHash: string;
}

export interface PortfolioHolding {
  token: Token;
  amount: number;
  avgBuyPrice: number;
  currentPrice: number;
  pnl: number;
  pnlPercent: number;
  value: number;
}

export interface FeeRecord {
  id: string;
  tokenName: string;
  tokenSymbol: string;
  amount: number;
  type: "launch_fee" | "trading_fee" | "royalty";
  status: "pending" | "claimed";
  timestamp: number;
}

export interface Activity {
  id: string;
  type: "launch" | "buy" | "sell" | "transfer";
  user: string;
  tokenName: string;
  tokenSymbol: string;
  amount: number;
  timestamp: number;
}

export interface MarketStats {
  totalTokens: number;
  totalVolume24h: number;
  totalVolume30d: number;
  totalMarketCap: number;
  totalLaunchers: number;
  totalUsers: number;
  feesGenerated: number;
}

// Mock token logos (emoji-based placeholders)
const tokenLogos: Record<string, string> = {
  HOODIE: "data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Ccircle cx='50' cy='50' r='45' fill='%2300C805'/%3E%3Ctext x='50' y='65' text-anchor='middle' font-size='30' fill='white' font-weight='bold'%3EH%3C/text%3E%3C/svg%3E",
};

function randomLogo(color: string, letter: string): string {
  return `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Ccircle cx='50' cy='50' r='45' fill='${encodeURIComponent(color)}'/%3E%3Ctext x='50' y='65' text-anchor='middle' font-size='35' fill='white' font-weight='bold'%3E${letter}%3C/text%3E%3C/svg%3E`;
}

const logoColors = ["#FF6B35", "#00C805", "#7B2FF7", "#FF1493", "#00BFFF", "#FFD700", "#FF4500", "#00CED1", "#9400D3", "#32CD32", "#DC143C", "#4169E1"];

// Generate mock tokens
export function generateTokens(): Token[] {
  const tokens: Token[] = [
    {
      id: "1",
      name: "HOODIE Token",
      symbol: "HOODIE",
      logo: tokenLogos.HOODIE,
      description: "The native token of the HOODIE Launcher ecosystem on Robinhood Chain",
      price: 0.00234,
      marketCap: 2340000,
      volume24h: 456000,
      volume7d: 2100000,
      holders: 12450,
      creator: "0x7a23...f8e1",
      createdAt: Date.now() - 30 * 24 * 60 * 60 * 1000,
      bondingCurveProgress: 78,
      change24h: 12.5,
      website: "https://hoodie.xyz",
      twitter: "@hoodiexyz",
    },
    {
      id: "2",
      name: "Moon Rocket",
      symbol: "MOON",
      logo: randomLogo(logoColors[0], "M"),
      description: "To the moon and beyond",
      price: 0.00089,
      marketCap: 890000,
      volume24h: 123000,
      volume7d: 560000,
      holders: 5670,
      creator: "0x8b34...a2c3",
      createdAt: Date.now() - 15 * 24 * 60 * 60 * 1000,
      bondingCurveProgress: 56,
      change24h: -3.2,
      twitter: "@moonrocket",
    },
    {
      id: "3",
      name: "Diamond Hands",
      symbol: "DIAM",
      logo: randomLogo(logoColors[1], "D"),
      description: "HODL forever, sell never",
      price: 0.00156,
      marketCap: 1560000,
      volume24h: 234000,
      volume7d: 980000,
      holders: 8900,
      creator: "0x9c45...b3d4",
      createdAt: Date.now() - 20 * 24 * 60 * 60 * 1000,
      bondingCurveProgress: 65,
      change24h: 8.7,
      twitter: "@diamondhands",
      telegram: "t.me/diamondhands",
    },
    {
      id: "4",
      name: "Giga Chad",
      symbol: "GIGA",
      logo: randomLogo(logoColors[2], "G"),
      description: "The ultimate sigma token",
      price: 0.00067,
      marketCap: 670000,
      volume24h: 89000,
      volume7d: 340000,
      holders: 3450,
      creator: "0xa556...c4e5",
      createdAt: Date.now() - 7 * 24 * 60 * 60 * 1000,
      bondingCurveProgress: 34,
      change24h: 24.1,
      twitter: "@gigachad",
      telegram: "t.me/gigachad",
    },
    {
      id: "5",
      name: "Pepe Robinhood",
      symbol: "PEPH",
      logo: randomLogo(logoColors[3], "P"),
      description: "When Pepe meets Robinhood",
      price: 0.00045,
      marketCap: 450000,
      volume24h: 67000,
      volume7d: 290000,
      holders: 2340,
      creator: "0xb667...d5f6",
      createdAt: Date.now() - 5 * 24 * 60 * 60 * 1000,
      bondingCurveProgress: 28,
      change24h: -7.8,
      twitter: "@peph",
    },
    {
      id: "6",
      name: "Green Candle",
      symbol: "GRND",
      logo: randomLogo(logoColors[4], "G"),
      description: "Only green candles allowed",
      price: 0.00198,
      marketCap: 1980000,
      volume24h: 312000,
      volume7d: 1200000,
      holders: 7800,
      creator: "0xc778...e6g7",
      createdAt: Date.now() - 25 * 24 * 60 * 60 * 1000,
      bondingCurveProgress: 72,
      change24h: 5.4,
    },
    {
      id: "7",
      name: "Ape In",
      symbol: "APEI",
      logo: randomLogo(logoColors[5], "A"),
      description: "When in doubt, ape in",
      price: 0.00032,
      marketCap: 320000,
      volume24h: 45000,
      volume7d: 180000,
      holders: 1890,
      creator: "0xd889...f7h8",
      createdAt: Date.now() - 3 * 24 * 60 * 60 * 1000,
      bondingCurveProgress: 18,
      change24h: -12.3,
    },
    {
      id: "8",
      name: "Robin Chain",
      symbol: "ROBO",
      logo: randomLogo(logoColors[6], "R"),
      description: "The backbone of Robinhood Chain",
      price: 0.00312,
      marketCap: 3120000,
      volume24h: 567000,
      volume7d: 2400000,
      holders: 15600,
      creator: "0xe99a...g8i9",
      createdAt: Date.now() - 45 * 24 * 60 * 60 * 1000,
      bondingCurveProgress: 92,
      change24h: 3.1,
    },
  ];
  return tokens;
}

export function generateMarketStats(): MarketStats {
  return {
    totalTokens: 2847,
    totalVolume24h: 12450000,
    totalVolume30d: 156780000,
    totalMarketCap: 89000000,
    totalLaunchers: 1234,
    totalUsers: 45670,
    feesGenerated: 345000,
  };
}

export function generateTransactions(): Transaction[] {
  const types: Array<"buy" | "sell" | "launch"> = ["buy", "sell", "buy", "buy", "sell"];
  return Array.from({ length: 20 }, (_, i) => ({
    id: `tx-${i}`,
    type: types[i % 5],
    tokenName: ["HOODIE", "MOON", "DIAM", "GIGA", "PEPH", "GRND"][i % 6],
    tokenSymbol: ["HOODIE", "MOON", "DIAM", "GIGA", "PEPH", "GRND"][i % 6],
    amount: Math.random() * 100000 + 1000,
    price: Math.random() * 0.003 + 0.0001,
    total: Math.random() * 500 + 10,
    from: `0x${Math.random().toString(16).slice(2, 6)}...${Math.random().toString(16).slice(2, 6)}`,
    to: `0x${Math.random().toString(16).slice(2, 6)}...${Math.random().toString(16).slice(2, 6)}`,
    timestamp: Date.now() - Math.random() * 7 * 24 * 60 * 60 * 1000,
    txHash: `0x${Math.random().toString(16).slice(2, 66)}`,
  }));
}

export function generatePortfolioHoldings(): PortfolioHolding[] {
  const tokens = generateTokens();
  return tokens.slice(0, 5).map((token) => {
    const amount = Math.random() * 500000 + 10000;
    const avgBuyPrice = token.price * (0.8 + Math.random() * 0.4);
    const pnl = (token.price - avgBuyPrice) * amount;
    const pnlPercent = ((token.price - avgBuyPrice) / avgBuyPrice) * 100;
    return {
      token,
      amount,
      avgBuyPrice,
      currentPrice: token.price,
      pnl,
      pnlPercent,
      value: token.price * amount,
    };
  });
}

export function generateFeeRecords(): FeeRecord[] {
  return Array.from({ length: 15 }, (_, i) => ({
    id: `fee-${i}`,
    tokenName: ["HOODIE", "MOON", "DIAM", "GIGA", "PEPH", "GRND"][i % 6],
    tokenSymbol: ["HOODIE", "MOON", "DIAM", "GIGA", "PEPH", "GRND"][i % 6],
    amount: Math.random() * 50 + 1,
    type: (["launch_fee", "trading_fee", "royalty"] as const)[i % 3],
    status: Math.random() > 0.4 ? "pending" : "claimed",
    timestamp: Date.now() - Math.random() * 30 * 24 * 60 * 60 * 1000,
  }));
}

export function generateActivities(): Activity[] {
  const types: Activity["type"][] = ["launch", "buy", "sell", "transfer", "buy"];
  const names = ["HOODIE", "MOON", "DIAM", "GIGA", "PEPH", "GRND", "APEI", "ROBO"];
  return Array.from({ length: 15 }, (_, i) => ({
    id: `act-${i}`,
    type: types[i % 5],
    user: `0x${Math.random().toString(16).slice(2, 6)}...${Math.random().toString(16).slice(2, 6)}`,
    tokenName: names[i % names.length],
    tokenSymbol: names[i % names.length],
    amount: Math.random() * 100000 + 1000,
    timestamp: Date.now() - Math.random() * 24 * 60 * 60 * 1000,
  }));
}

// Generate price chart data
export function generatePriceData(basePrice: number, days: number = 30) {
  const data = [];
  let price = basePrice;
  for (let i = days; i >= 0; i--) {
    const change = (Math.random() - 0.45) * 0.1;
    price = price * (1 + change);
    if (price < 0.00001) price = 0.00001;
    data.push({
      time: new Date(Date.now() - i * 24 * 60 * 60 * 1000).toISOString().split("T")[0],
      price: Number(price.toFixed(6)),
      volume: Math.random() * 100000 + 5000,
    });
  }
  return data;
}

// Generate bonding curve data
export function generateBondingCurveData() {
  const data = [];
  for (let i = 0; i <= 100; i += 2) {
    const supply = (i / 100) * 1000000;
    const price = 0.0001 + (supply / 1000000) * 0.005 * (1 + (i / 100) * 0.5);
    data.push({
      supply: Math.round(supply),
      price: Number(price.toFixed(6)),
      progress: i,
    });
  }
  return data;
}

// Generate revenue data for fees page
export function generateRevenueData() {
  const months = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];
  return months.map((month) => ({
    month,
    revenue: Math.random() * 5000 + 500,
    claims: Math.floor(Math.random() * 20),
  }));
}

// Generate leaderboard data
export function generateLeaderboard() {
  return Array.from({ length: 10 }, (_, i) => ({
    rank: i + 1,
    name: `Trader ${i + 1}`,
    address: `0x${Math.random().toString(16).slice(2, 6)}...${Math.random().toString(16).slice(2, 6)}`,
    volume: Math.floor(Math.random() * 500000 + 50000),
    trades: Math.floor(Math.random() * 200 + 20),
    pnl: (Math.random() - 0.3) * 100000,
  }));
}

// Generate sparkline data for portfolio cards
export function generateSparklineData(points: number = 20) {
  return Array.from({ length: points }, (_, i) => ({
    index: i,
    value: Math.random() * 100 + 50,
  }));
}
