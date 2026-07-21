/**
 * Blockchain Service Layer
 * All blockchain interactions go through this layer.
 * Currently returns mock data. Replace with real smart contract calls later.
 */

import {
  type Token,
  type Transaction,
  type PortfolioHolding,
  type FeeRecord,
  type Activity,
  type MarketStats,
  generateTokens,
  generateMarketStats,
  generateTransactions,
  generatePortfolioHoldings,
  generateFeeRecords,
  generateActivities,
  generatePriceData,
  generateBondingCurveData,
  generateRevenueData,
  generateLeaderboard,
  generateSparklineData,
} from "@/lib/mockData";

// Simulate network delay
function delay(ms: number = 300): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}

// ============================================================
// Token Operations
// ============================================================

export async function getTokens(): Promise<Token[]> {
  await delay();
  return generateTokens();
}

export async function getToken(id: string): Promise<Token | null> {
  await delay();
  const tokens = generateTokens();
  return tokens.find((t) => t.id === id) || null;
}

export async function launchToken(params: {
  name: string;
  symbol: string;
  description: string;
  initialSupply: number;
  image?: string;
}): Promise<{ success: boolean; token: Token; txHash: string }> {
  await delay(500);
  const color = ["#FF6B35", "#00C805", "#7B2FF7", "#FF1493"][Math.floor(Math.random() * 4)];
  const logo = `data:image/svg+xml,%3Csvg xmlns='http://www.w3.org/2000/svg' viewBox='0 0 100 100'%3E%3Ccircle cx='50' cy='50' r='45' fill='${encodeURIComponent(color)}'/%3E%3Ctext x='50' y='65' text-anchor='middle' font-size='30' fill='white' font-weight='bold'%3E${params.symbol.charAt(0)}%3C/text%3E%3C/svg%3E`;

  const token: Token = {
    id: String(Math.floor(Math.random() * 10000)),
    name: params.name,
    symbol: params.symbol,
    logo,
    description: params.description,
    price: 0.0001,
    marketCap: params.initialSupply * 0.0001,
    volume24h: 0,
    volume7d: 0,
    holders: 1,
    creator: "0x7a23...f8e1",
    createdAt: Date.now(),
    bondingCurveProgress: 0,
    change24h: 0,
  };

  return {
    success: true,
    token,
    txHash: `0x${Math.random().toString(16).slice(2, 66)}`,
  };
}

// ============================================================
// Trading Operations
// ============================================================

export async function buyToken(params: {
  tokenId: string;
  amount: number;
  maxPrice: number;
}): Promise<{ success: boolean; amount: number; price: number; txHash: string }> {
  await delay(400);
  const price = Math.random() * 0.001 + 0.0001;
  return {
    success: true,
    amount: params.amount,
    price,
    txHash: `0x${Math.random().toString(16).slice(2, 66)}`,
  };
}

export async function sellToken(params: {
  tokenId: string;
  amount: number;
  minPrice: number;
}): Promise<{ success: boolean; amount: number; price: number; txHash: string }> {
  await delay(400);
  const price = Math.random() * 0.001 + 0.0001;
  return {
    success: true,
    amount: params.amount,
    price,
    txHash: `0x${Math.random().toString(16).slice(2, 66)}`,
  };
}

// ============================================================
// Fee Operations
// ============================================================

export async function getFees(): Promise<FeeRecord[]> {
  await delay();
  return generateFeeRecords();
}

export async function getClaimableFees(): Promise<number> {
  await delay();
  const fees = generateFeeRecords();
  return fees.filter((f) => f.status === "pending").reduce((sum, f) => sum + f.amount, 0);
}

export async function claimFees(): Promise<{ success: boolean; amount: number; txHash: string }> {
  await delay(600);
  const amount = Math.random() * 50 + 5;
  return {
    success: true,
    amount,
    txHash: `0x${Math.random().toString(16).slice(2, 66)}`,
  };
}

// ============================================================
// Wallet Operations
// ============================================================

export async function getWallet(): Promise<{
  address: string;
  balance: number;
  portfolioValue: number;
}> {
  await delay();
  return {
    address: "0x7a23b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1",
    balance: Math.random() * 10000 + 1000,
    portfolioValue: Math.random() * 50000 + 5000,
  };
}

export async function getPortfolio(): Promise<PortfolioHolding[]> {
  await delay();
  return generatePortfolioHoldings();
}

// ============================================================
// Transaction Operations
// ============================================================

export async function getTransactions(): Promise<Transaction[]> {
  await delay();
  return generateTransactions();
}

export async function getTransactionsByToken(tokenId: string): Promise<Transaction[]> {
  await delay();
  const txs = generateTransactions();
  return txs.slice(0, 10);
}

// ============================================================
// Market Data
// ============================================================

export async function getMarketStats(): Promise<MarketStats> {
  await delay();
  return generateMarketStats();
}

export async function getActivities(): Promise<Activity[]> {
  await delay();
  return generateActivities();
}

export async function getLeaderboard(): Promise<any[]> {
  await delay();
  return generateLeaderboard();
}

export async function getPriceHistory(tokenId: string): Promise<any[]> {
  await delay();
  const tokens = generateTokens();
  const token = tokens.find((t) => t.id === tokenId);
  return generatePriceData(token?.price || 0.001, 30);
}

export async function getBondingCurveData(): Promise<any[]> {
  await delay();
  return generateBondingCurveData();
}

export async function getRevenueData(): Promise<any[]> {
  await delay();
  return generateRevenueData();
}

export async function getSparklineData(tokenId: string): Promise<any[]> {
  await delay(100);
  return generateSparklineData(20);
}

export async function getSearchResults(query: string): Promise<Token[]> {
  await delay(200);
  const tokens = generateTokens();
  const q = query.toLowerCase();
  return tokens.filter(
    (t) =>
      t.name.toLowerCase().includes(q) ||
      t.symbol.toLowerCase().includes(q)
  );
}
