import { COOKIE_NAME } from "@shared/const";
import { getSessionCookieOptions } from "./_core/cookies";
import { systemRouter } from "./_core/systemRouter";
import { publicProcedure, protectedProcedure, router } from "./_core/trpc";
import { z } from "zod";

// Mock data for server-side APIs
const MOCK_TOKENS = [
  { id: "1", name: "HOODIE Token", symbol: "HOODIE", price: 0.00234, marketCap: 2340000, volume24h: 456000, holders: 12450, change24h: 12.5, bondingCurveProgress: 78 },
  { id: "2", name: "Moon Rocket", symbol: "MOON", price: 0.00089, marketCap: 890000, volume24h: 123000, holders: 5670, change24h: -3.2, bondingCurveProgress: 56 },
  { id: "3", name: "Diamond Hands", symbol: "DIAM", price: 0.00156, marketCap: 1560000, volume24h: 234000, holders: 8900, change24h: 8.7, bondingCurveProgress: 65 },
  { id: "4", name: "Giga Chad", symbol: "GIGA", price: 0.00067, marketCap: 670000, volume24h: 89000, holders: 3450, change24h: 24.1, bondingCurveProgress: 34 },
  { id: "5", name: "Pepe Robinhood", symbol: "PEPH", price: 0.00045, marketCap: 450000, volume24h: 67000, holders: 2340, change24h: -7.8, bondingCurveProgress: 28 },
  { id: "6", name: "Green Candle", symbol: "GRND", price: 0.00198, marketCap: 1980000, volume24h: 312000, holders: 7800, change24h: 5.4, bondingCurveProgress: 72 },
];

const MOCK_MARKET_STATS = {
  totalTokens: 2847,
  totalVolume24h: 12450000,
  totalMarketCap: 89000000,
  totalUsers: 45670,
  feesGenerated: 345000,
};

export const appRouter = router({
  system: systemRouter,
  auth: router({
    me: publicProcedure.query(opts => opts.ctx.user),
    logout: publicProcedure.mutation(({ ctx }) => {
      const cookieOptions = getSessionCookieOptions(ctx.req);
      ctx.res.clearCookie(COOKIE_NAME, { ...cookieOptions, maxAge: -1 });
      return { success: true } as const;
    }),
  }),

  // Public endpoints
  tokens: router({
    list: publicProcedure.query(() => {
      return MOCK_TOKENS;
    }),
    get: publicProcedure
      .input(z.object({ id: z.string() }))
      .query(({ input }) => {
        const token = MOCK_TOKENS.find(t => t.id === input.id);
        return token || null;
      }),
    stats: publicProcedure.query(() => {
      return MOCK_MARKET_STATS;
    }),
  }),

  // Protected endpoints
  portfolio: router({
    holdings: protectedProcedure.query(({ ctx }) => {
      // Return mock portfolio data
      return MOCK_TOKENS.slice(0, 3).map(token => ({
        token,
        amount: Math.floor(Math.random() * 100000) + 10000,
        avgBuyPrice: token.price * 0.9,
        currentPrice: token.price,
        pnl: (token.price - token.price * 0.9) * 50000,
        pnlPercent: 10,
        value: token.price * 50000,
      }));
    }),
  }),

  fees: router({
    list: protectedProcedure.query(() => {
      return Array.from({ length: 8 }, (_, i) => ({
        id: `fee-${i}`,
        tokenName: MOCK_TOKENS[i % MOCK_TOKENS.length].name,
        tokenSymbol: MOCK_TOKENS[i % MOCK_TOKENS.length].symbol,
        amount: Math.random() * 50 + 1,
        type: (["launch_fee", "trading_fee", "royalty"] as const)[i % 3],
        status: i % 2 === 0 ? "pending" : "claimed",
        timestamp: Date.now() - i * 24 * 60 * 60 * 1000,
      }));
    }),
    claimable: protectedProcedure.query(() => {
      return { amount: 42.50 };
    }),
  }),

  wallet: router({
    info: protectedProcedure.query(() => {
      return {
        address: "0x7a23b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1",
        balance: 5432.10,
        portfolioValue: 12345.67,
      };
    }),
  }),

  launch: router({
    create: protectedProcedure
      .input(z.object({
        name: z.string().min(1),
        symbol: z.string().min(1),
        description: z.string(),
        initialSupply: z.number().min(1000),
      }))
      .mutation(({ input }) => {
        return {
          success: true,
          tokenId: String(Math.floor(Math.random() * 10000)),
          txHash: `0x${Math.random().toString(16).slice(2, 66)}`,
          message: `Token "${input.name}" created successfully`,
        };
      }),
  }),
});

export type AppRouter = typeof appRouter;
