import { useState, useEffect } from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import {
  ArrowUpRight,
  ArrowDownRight,
  Rocket,
  TrendingUp,
  Users,
  DollarSign,
  Zap,
  Activity as ActivityIcon,
  Copy,
  Check,
  Search,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Skeleton } from "@/components/ui/skeleton";
import { useAuth } from "@/_core/hooks/useAuth";
import { startLogin } from "@/const";
import {
  getTokens,
  getMarketStats,
  getActivities,
  getLeaderboard,
} from "@/services/blockchain";
import type { Token, MarketStats } from "@/lib/mockData";
import { toast } from "sonner";

function StatCard({ icon: Icon, label, value, change, delay }: {
  icon: any;
  label: string;
  value: string;
  change?: string;
  delay: number;
}) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.4, delay }}
    >
      <Card className="bg-card/50 backdrop-blur border-border/50">
        <CardHeader className="pb-2">
          <div className="flex items-center gap-2">
            <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center">
              <Icon className="w-4 h-4 text-primary" />
            </div>
            <span className="text-xs text-muted-foreground font-medium">{label}</span>
          </div>
        </CardHeader>
        <CardContent>
          <div className="text-2xl font-bold tracking-tight">{value}</div>
          {change && (
            <div className="flex items-center gap-1 mt-1">
              <ArrowUpRight className="w-3 h-3 text-green-500" />
              <span className="text-xs text-green-500 font-medium">{change}</span>
            </div>
          )}
        </CardContent>
      </Card>
    </motion.div>
  );
}

function TokenCard({ token, index }: { token: Token; index: number }) {
  return (
    <motion.div
      initial={{ opacity: 0, y: 20 }}
      animate={{ opacity: 1, y: 0 }}
      transition={{ duration: 0.3, delay: index * 0.05 }}
    >
      <Link href={`/token/${token.id}`}>
        <Card className="bg-card/50 backdrop-blur border-border/50 hover:border-primary/30 transition-all cursor-pointer group">
          <CardHeader className="pb-2">
            <div className="flex items-center gap-3">
              <img src={token.logo} alt={token.symbol} className="w-10 h-10 rounded-full" />
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2">
                  <CardTitle className="text-sm font-semibold truncate">{token.name}</CardTitle>
                  <Badge variant="secondary" className="text-[10px]">{token.symbol}</Badge>
                </div>
                <p className="text-xs text-muted-foreground mt-0.5">
                  by {token.creator}
                </p>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex items-end justify-between">
              <div>
                <p className="text-lg font-bold">${token.price.toFixed(5)}</p>
                <div className="flex items-center gap-1 mt-1">
                  {token.change24h >= 0 ? (
                    <>
                      <ArrowUpRight className="w-3 h-3 text-green-500" />
                      <span className="text-xs text-green-500 font-medium">+{token.change24h}%</span>
                    </>
                  ) : (
                    <>
                      <ArrowDownRight className="w-3 h-3 text-red-500" />
                      <span className="text-xs text-red-500 font-medium">{token.change24h}%</span>
                    </>
                  )}
                </div>
              </div>
              <div className="text-right">
                <p className="text-xs text-muted-foreground">MCap</p>
                <p className="text-sm font-medium">${(token.marketCap / 1000).toFixed(0)}K</p>
                <div className="mt-1.5">
                  <div className="w-20 h-1.5 bg-muted rounded-full overflow-hidden">
                    <div
                      className="h-full bg-primary rounded-full transition-all"
                      style={{ width: `${token.bondingCurveProgress}%` }}
                    />
                  </div>
                  <p className="text-[10px] text-muted-foreground mt-0.5">{token.bondingCurveProgress}%</p>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </Link>
    </motion.div>
  );
}

export default function Home() {
  const { user, isAuthenticated } = useAuth();
  const [tokens, setTokens] = useState<Token[]>([]);
  const [stats, setStats] = useState<MarketStats | null>(null);
  const [activities, setActivities] = useState<any[]>([]);
  const [leaderboard, setLeaderboard] = useState<any[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const [tokenData, statsData, activityData, lbData] = await Promise.all([
          getTokens(),
          getMarketStats(),
          getActivities(),
          getLeaderboard(),
        ]);
        setTokens(tokenData);
        setStats(statsData);
        setActivities(activityData);
        setLeaderboard(lbData);
      } catch (err) {
        console.error("Failed to load data:", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const filteredTokens = searchQuery
    ? tokens.filter(
        (t) =>
          t.name.toLowerCase().includes(searchQuery.toLowerCase()) ||
          t.symbol.toLowerCase().includes(searchQuery.toLowerCase())
      )
    : tokens;

  const trendingTokens = [...tokens].sort((a, b) => b.change24h - a.change24h).slice(0, 6);
  const newTokens = [...tokens].sort((a, b) => b.createdAt - a.createdAt).slice(0, 6);

  return (
    <div className="space-y-8">
      {/* Hero Section */}
      <motion.section
        initial={{ opacity: 0 }}
        animate={{ opacity: 1 }}
        transition={{ duration: 0.6 }}
        className="relative overflow-hidden rounded-2xl bg-gradient-to-br from-primary/5 via-background to-primary/10 border border-border/50 p-8 md:p-12"
      >
        <div className="absolute top-0 right-0 w-96 h-96 bg-primary/5 rounded-full blur-3xl -translate-y-1/2 translate-x-1/2" />
        <div className="relative">
          <div className="flex items-center gap-2 mb-4">
            <Zap className="w-5 h-5 text-primary" />
            <span className="text-sm font-medium text-primary">Live on Robinhood Chain</span>
          </div>
          <h1 className="text-3xl md:text-5xl font-bold tracking-tight mb-4">
            Launch Tokens.<br />
            <span className="gradient-text">Build Communities.</span><br />
            Earn Rewards.
          </h1>
          <p className="text-muted-foreground text-lg max-w-xl mb-6">
            The fastest way to create, trade, and manage tokens on Robinhood Chain.
            Bonding curves, instant liquidity, and community-owned launches.
          </p>
          <div className="flex flex-wrap gap-3">
            <Link href="/launch">
              <Button size="lg" className="h-11 px-6 glow-green">
                <Rocket className="w-4 h-4 mr-2" />
                Launch Token
              </Button>
            </Link>
            {!isAuthenticated && (
              <Button size="lg" variant="outline" className="h-11 px-6" onClick={() => startLogin()}>
                <Users className="w-4 h-4 mr-2" />
                Connect Wallet
              </Button>
            )}
          </div>
        </div>
      </motion.section>

      {/* Market Stats */}
      {loading ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          {Array.from({ length: 4 }).map((_, i) => (
            <Card key={i} className="bg-card/50">
              <CardHeader className="pb-2"><Skeleton className="h-4 w-20" /></CardHeader>
              <CardContent><Skeleton className="h-8 w-24" /></CardContent>
            </Card>
          ))}
        </div>
      ) : stats ? (
        <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
          <StatCard icon={Zap} label="Total Tokens" value={stats.totalTokens.toLocaleString()} change="+12% this week" delay={0.1} />
          <StatCard icon={DollarSign} label="24h Volume" value={`$${(stats.totalVolume24h / 1000000).toFixed(2)}M`} change="+8.5%" delay={0.2} />
          <StatCard icon={TrendingUp} label="Market Cap" value={`$${(stats.totalMarketCap / 1000000).toFixed(1)}M`} change="+15.2%" delay={0.3} />
          <StatCard icon={Users} label="Total Users" value={stats.totalUsers.toLocaleString()} change="+23% this month" delay={0.4} />
        </div>
      ) : null}

      {/* Main Content Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Trending Tokens */}
        <div className="lg:col-span-2 space-y-4">
          <div className="flex items-center justify-between">
            <h2 className="text-xl font-bold flex items-center gap-2">
              <TrendingUp className="w-5 h-5 text-primary" />
              Trending Tokens
            </h2>
            <div className="flex items-center gap-2">
              <div className="relative">
                <Search className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  placeholder="Search tokens..."
                  value={searchQuery}
                  onChange={(e) => setSearchQuery(e.target.value)}
                  className="w-48 pl-9 h-8 text-sm"
                />
              </div>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            {(searchQuery ? filteredTokens : trendingTokens).map((token, i) => (
              <TokenCard key={token.id} token={token} index={i} />
            ))}
          </div>

          {/* New Launches */}
          <div className="mt-8">
            <h2 className="text-xl font-bold flex items-center gap-2 mb-4">
              <Rocket className="w-5 h-5 text-primary" />
              New Launches
            </h2>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {newTokens.map((token, i) => (
                <TokenCard key={`new-${token.id}`} token={token} index={i} />
              ))}
            </div>
          </div>
        </div>

        {/* Right Column */}
        <div className="space-y-6">
          {/* Leaderboard */}
          <Card className="bg-card/50 backdrop-blur border-border/50">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <ActivityIcon className="w-4 h-4 text-primary" />
                Top Traders
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <Skeleton className="h-4 w-4" />
                    <Skeleton className="h-4 w-20" />
                    <Skeleton className="h-4 w-16 ml-auto" />
                  </div>
                ))
              ) : leaderboard.slice(0, 8).map((entry) => (
                <div key={entry.rank} className="flex items-center gap-3 py-1">
                  <span className="text-xs font-bold text-muted-foreground w-5">{entry.rank}</span>
                  <div className="w-7 h-7 rounded-full bg-primary/10 flex items-center justify-center">
                    <span className="text-[10px] font-bold text-primary">{entry.name.charAt(0)}</span>
                  </div>
                  <div className="flex-1 min-w-0">
                    <p className="text-sm font-medium truncate">{entry.name}</p>
                    <p className="text-[10px] text-muted-foreground font-mono">{entry.address}</p>
                  </div>
                  <div className="text-right">
                    <p className="text-sm font-medium">${(entry.volume / 1000).toFixed(0)}K</p>
                    <p className={`text-[10px] ${entry.pnl >= 0 ? "text-green-500" : "text-red-500"}`}>
                      {entry.pnl >= 0 ? "+" : ""}{(entry.pnl / 1000).toFixed(1)}K
                    </p>
                  </div>
                </div>
              ))}
            </CardContent>
          </Card>

          {/* Recent Activity */}
          <Card className="bg-card/50 backdrop-blur border-border/50">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <ActivityIcon className="w-4 h-4 text-primary" />
                Live Activity
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              {loading ? (
                Array.from({ length: 5 }).map((_, i) => (
                  <div key={i} className="flex items-center gap-3">
                    <Skeleton className="h-8 w-8 rounded-full" />
                    <Skeleton className="h-4 w-24" />
                  </div>
                ))
              ) : activities.slice(0, 8).map((act) => (
                <div key={act.id} className="flex items-center gap-3 py-1">
                  <div className={`w-2 h-2 rounded-full ${
                    act.type === "buy" ? "bg-green-500" :
                    act.type === "sell" ? "bg-red-500" :
                    act.type === "launch" ? "bg-primary" :
                    "bg-blue-500"
                  }`} />
                  <div className="flex-1 min-w-0">
                    <p className="text-xs">
                      <span className="font-mono text-muted-foreground">{act.user}</span>
                      {" "}
                      <span className="capitalize font-medium">{act.type}</span>
                      {" "}
                      <span className="text-primary font-medium">{act.tokenSymbol}</span>
                    </p>
                  </div>
                  <span className="text-xs text-muted-foreground">
                    {new Date(act.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
              ))}
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
