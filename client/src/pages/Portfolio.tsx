import { useState, useEffect } from "react";
import { Link } from "wouter";
import { motion } from "framer-motion";
import {
  TrendingUp,
  TrendingDown,
  DollarSign,
  PieChart,
  ArrowUpRight,
  ArrowDownRight,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Skeleton } from "@/components/ui/skeleton";
import {
  AreaChart,
  Area,
  ResponsiveContainer,
  Tooltip,
  XAxis,
} from "recharts";
import {
  getPortfolio,
  getSparklineData,
} from "@/services/blockchain";
import type { PortfolioHolding as PH } from "@/lib/mockData";

function SparklineChart({ positive }: { positive: boolean }) {
  const data = Array.from({ length: 20 }, (_, i) => ({
    i,
    v: Math.random() * 50 + (positive ? i * 1.5 : -i * 0.5) + 20,
  }));
  const color = positive ? "#00C805" : "#ef4444";

  return (
    <div className="w-24 h-10">
      <ResponsiveContainer width="100%" height="100%">
        <AreaChart data={data}>
          <defs>
            <linearGradient id={positive ? "sparkUp" : "sparkDown"} x1="0" y1="0" x2="0" y2="1">
              <stop offset="5%" stopColor={color} stopOpacity={0.3} />
              <stop offset="95%" stopColor={color} stopOpacity={0} />
            </linearGradient>
          </defs>
          <Area
            type="monotone"
            dataKey="v"
            stroke={color}
            strokeWidth={1.5}
            fill={`url(#${positive ? "sparkUp" : "sparkDown"})`}
          />
        </AreaChart>
      </ResponsiveContainer>
    </div>
  );
}

export default function Portfolio() {
  const [holdings, setHoldings] = useState<PH[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    async function loadData() {
      try {
        const data = await getPortfolio();
        setHoldings(data);
      } catch (err) {
        console.error("Failed to load portfolio:", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const totalValue = holdings.reduce((sum, h) => sum + h.value, 0);
  const totalPnl = holdings.reduce((sum, h) => sum + h.pnl, 0);
  const totalPnlPercent = holdings.length > 0
    ? holdings.reduce((sum, h) => sum + h.pnlPercent, 0) / holdings.length
    : 0;

  return (
    <div className="space-y-6">
      {/* Portfolio Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <PieChart className="w-5 h-5 text-primary" />
          </div>
          Portfolio
        </h1>
        <p className="text-muted-foreground mt-2">Track your token holdings and performance</p>
      </motion.div>

      {/* Portfolio Stats */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="bg-card/50 border-border/50">
            <CardHeader className="pb-2">
              <span className="text-xs text-muted-foreground font-medium">Total Value</span>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">${totalValue.toFixed(2)}</p>
              <p className="text-xs text-muted-foreground mt-1">{holdings.length} tokens</p>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card className="bg-card/50 border-border/50">
            <CardHeader className="pb-2">
              <span className="text-xs text-muted-foreground font-medium">Total P&L</span>
            </CardHeader>
            <CardContent>
              <p className={`text-3xl font-bold ${totalPnl >= 0 ? "text-green-500" : "text-red-500"}`}>
                {totalPnl >= 0 ? "+" : ""}${totalPnl.toFixed(2)}
              </p>
              <div className="flex items-center gap-1 mt-1">
                {totalPnl >= 0 ? (
                  <ArrowUpRight className="w-3 h-3 text-green-500" />
                ) : (
                  <ArrowDownRight className="w-3 h-3 text-red-500" />
                )}
                <span className={`text-xs ${totalPnl >= 0 ? "text-green-500" : "text-red-500"}`}>
                  {totalPnlPercent.toFixed(1)}% avg
                </span>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <Card className="bg-card/50 border-border/50">
            <CardHeader className="pb-2">
              <span className="text-xs text-muted-foreground font-medium">Best Performer</span>
            </CardHeader>
            <CardContent>
              {loading ? (
                <Skeleton className="h-8 w-24" />
              ) : (
                <>
                  <p className="text-lg font-bold">
                    {holdings.length > 0
                      ? [...holdings].sort((a, b) => b.pnlPercent - a.pnlPercent)[0]?.token.symbol
                      : "-"}
                  </p>
                  <p className={`text-xs ${totalPnl >= 0 ? "text-green-500" : "text-red-500"}`}>
                    {holdings.length > 0 ? `${([...holdings].sort((a, b) => b.pnlPercent - a.pnlPercent)[0]?.pnlPercent || 0).toFixed(1)}%` : "0%"}
                  </p>
                </>
              )}
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Holdings Table */}
      <Card className="bg-card/50 border-border/50">
        <CardHeader>
          <CardTitle className="text-base">Holdings</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-4">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center gap-4">
                  <Skeleton className="h-10 w-10 rounded-full" />
                  <div className="flex-1 space-y-2">
                    <Skeleton className="h-4 w-24" />
                    <Skeleton className="h-3 w-16" />
                  </div>
                  <Skeleton className="h-6 w-16" />
                  <Skeleton className="h-4 w-20" />
                </div>
              ))}
            </div>
          ) : holdings.length === 0 ? (
            <div className="text-center py-12 text-muted-foreground">
              <PieChart className="w-12 h-12 mx-auto mb-4 opacity-30" />
              <p>No holdings yet</p>
              <p className="text-sm mt-1">Buy tokens to start building your portfolio</p>
            </div>
          ) : (
            <div className="space-y-3">
              {holdings.map((holding, i) => (
                <motion.div
                  key={holding.token.id}
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: i * 0.05 }}
                >
                  <Link href={`/token/${holding.token.id}`}>
                    <div className="flex items-center gap-4 p-3 rounded-lg hover:bg-muted/30 transition-colors cursor-pointer group">
                      <img
                        src={holding.token.logo}
                        alt={holding.token.symbol}
                        className="w-10 h-10 rounded-full"
                      />
                      <div className="flex-1 min-w-0">
                        <div className="flex items-center gap-2">
                          <p className="font-semibold text-sm">{holding.token.name}</p>
                          <Badge variant="secondary" className="text-[10px]">{holding.token.symbol}</Badge>
                        </div>
                        <p className="text-xs text-muted-foreground">
                          {holding.amount.toLocaleString(undefined, { maximumFractionDigits: 0 })} tokens
                        </p>
                      </div>
                      <SparklineChart positive={holding.pnl >= 0} />
                      <div className="text-right min-w-[100px]">
                        <p className="text-sm font-medium">${holding.value.toFixed(2)}</p>
                        <p className={`text-xs ${holding.pnl >= 0 ? "text-green-500" : "text-red-500"}`}>
                          {holding.pnl >= 0 ? "+" : ""}${holding.pnl.toFixed(2)} ({holding.pnlPercent.toFixed(1)}%)
                        </p>
                      </div>
                    </div>
                  </Link>
                </motion.div>
              ))}
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
