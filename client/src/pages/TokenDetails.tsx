import { useState, useEffect } from "react";
import { useParams, useLocation } from "wouter";
import { motion } from "framer-motion";
import {
  ArrowLeft,
  ArrowUpRight,
  ArrowDownRight,
  ExternalLink,
  Copy,
  Users,
  TrendingUp,
  BarChart3,
  Globe,
  Twitter,
  Send,
  MessageCircle,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Progress } from "@/components/ui/progress";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import {
  getToken,
  getTransactionsByToken,
  getPriceHistory,
  buyToken,
  sellToken,
} from "@/services/blockchain";
import type { Token } from "@/lib/mockData";
import {
  AreaChart,
  Area,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  CartesianGrid,
} from "recharts";

export default function TokenDetails() {
  const { id } = useParams<{ id: string }>();
  const [, setLocation] = useLocation();
  const [token, setToken] = useState<Token | null>(null);
  const [priceData, setPriceData] = useState<any[]>([]);
  const [transactions, setTransactions] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [buyAmount, setBuyAmount] = useState("");
  const [sellAmount, setSellAmount] = useState("");
  const [tradeLoading, setTradeLoading] = useState(false);

  useEffect(() => {
    async function loadData() {
      try {
        const [tokenData, priceHistory, txData] = await Promise.all([
          getToken(id || "1"),
          getPriceHistory(id || "1"),
          getTransactionsByToken(id || "1"),
        ]);
        setToken(tokenData);
        setPriceData(priceHistory);
        setTransactions(txData);
      } catch (err) {
        console.error("Failed to load token data:", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, [id]);

  const handleBuy = async () => {
    if (!buyAmount || !id) return;
    setTradeLoading(true);
    try {
      const result = await buyToken({ tokenId: id, amount: parseFloat(buyAmount), maxPrice: 0 });
      toast.success(`Bought ${buyAmount} ${token?.symbol || ""} tokens`);
      setBuyAmount("");
    } catch (err) {
      toast.error("Transaction failed");
    } finally {
      setTradeLoading(false);
    }
  };

  const handleSell = async () => {
    if (!sellAmount || !id) return;
    setTradeLoading(true);
    try {
      await sellToken({ tokenId: id, amount: parseFloat(sellAmount), minPrice: 0 });
      toast.success(`Sold ${sellAmount} ${token?.symbol || ""} tokens`);
      setSellAmount("");
    } catch (err) {
      toast.error("Transaction failed");
    } finally {
      setTradeLoading(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <Skeleton className="h-10 w-48" />
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          <div className="lg:col-span-2 space-y-4">
            <Skeleton className="h-8 w-64" />
            <Skeleton className="h-80 w-full" />
          </div>
          <Skeleton className="h-96 w-full" />
        </div>
      </div>
    );
  }

  if (!token) {
    return (
      <div className="text-center py-20">
        <h2 className="text-xl font-bold">Token not found</h2>
        <p className="text-muted-foreground mt-2">This token may not exist or has been delisted.</p>
        <Button className="mt-4" onClick={() => setLocation("/")}>Back to Home</Button>
      </div>
    );
  }

  return (
    <div className="space-y-6">
      {/* Back Button */}
      <motion.div initial={{ opacity: 0 }} animate={{ opacity: 1 }}>
        <Button variant="ghost" size="sm" onClick={() => setLocation("/")} className="mb-2">
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>
      </motion.div>

      {/* Token Header */}
      <div className="flex flex-col md:flex-row md:items-center gap-6">
        <img src={token.logo} alt={token.name} className="w-16 h-16 rounded-full" />
        <div className="flex-1">
          <div className="flex items-center gap-3 flex-wrap">
            <h1 className="text-2xl font-bold">{token.name}</h1>
            <Badge variant="secondary">{token.symbol}</Badge>
          </div>
          <p className="text-muted-foreground mt-1">{token.description}</p>
          <div className="flex items-center gap-4 mt-3 text-sm">
            <span className="flex items-center gap-1 text-muted-foreground">
              <Users className="w-3.5 h-3.5" />
              {token.holders.toLocaleString()} holders
            </span>
            <span className="flex items-center gap-1 text-muted-foreground font-mono text-xs">
              by {token.creator}
            </span>
          </div>
          <div className="flex items-center gap-2 mt-3">
            {token.website && (
              <a href={token.website} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary transition-colors">
                <Globe className="w-4 h-4" />
              </a>
            )}
            {token.twitter && (
              <a href={`https://twitter.com/${token.twitter.replace("@", "")}`} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary transition-colors">
                <Twitter className="w-4 h-4" />
              </a>
            )}
            {token.telegram && (
              <a href={`https://${token.telegram}`} target="_blank" rel="noopener noreferrer" className="text-muted-foreground hover:text-primary transition-colors">
                <Send className="w-4 h-4" />
              </a>
            )}
          </div>
        </div>
        <div className="text-right">
          <p className="text-3xl font-bold">${token.price.toFixed(5)}</p>
          <div className={`flex items-center justify-end gap-1 mt-1 ${token.change24h >= 0 ? "text-green-500" : "text-red-500"}`}>
            {token.change24h >= 0 ? <ArrowUpRight className="w-4 h-4" /> : <ArrowDownRight className="w-4 h-4" />}
            <span className="font-medium">{token.change24h >= 0 ? "+" : ""}{token.change24h}%</span>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="bg-card/50 border-border/50">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground mb-1">Market Cap</p>
            <p className="text-lg font-bold">${(token.marketCap / 1000).toFixed(0)}K</p>
          </CardContent>
        </Card>
        <Card className="bg-card/50 border-border/50">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground mb-1">24h Volume</p>
            <p className="text-lg font-bold">${(token.volume24h / 1000).toFixed(0)}K</p>
          </CardContent>
        </Card>
        <Card className="bg-card/50 border-border/50">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground mb-1">Holders</p>
            <p className="text-lg font-bold">{token.holders.toLocaleString()}</p>
          </CardContent>
        </Card>
        <Card className="bg-card/50 border-border/50">
          <CardContent className="p-4">
            <p className="text-xs text-muted-foreground mb-1">Bonding Curve</p>
            <p className="text-lg font-bold text-primary">{token.bondingCurveProgress}%</p>
          </CardContent>
        </Card>
      </div>

      {/* Main Grid */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Chart & Trading */}
        <div className="lg:col-span-2 space-y-4">
          <Card className="bg-card/50 border-border/50">
            <CardHeader>
              <div className="flex items-center justify-between">
                <CardTitle className="text-base flex items-center gap-2">
                  <BarChart3 className="w-4 h-4 text-primary" />
                  Price Chart
                </CardTitle>
                <div className="flex gap-1">
                  {["1H", "1D", "1W", "1M"].map((tf) => (
                    <Button key={tf} variant="ghost" size="sm" className="h-7 px-2 text-xs">
                      {tf}
                    </Button>
                  ))}
                </div>
              </div>
            </CardHeader>
            <CardContent>
              <div className="h-72">
                <ResponsiveContainer width="100%" height="100%">
                  <AreaChart data={priceData}>
                    <defs>
                      <linearGradient id="priceGrad" x1="0" y1="0" x2="0" y2="1">
                        <stop offset="5%" stopColor="#00C805" stopOpacity={0.3} />
                        <stop offset="95%" stopColor="#00C805" stopOpacity={0} />
                      </linearGradient>
                    </defs>
                    <CartesianGrid strokeDasharray="3 3" stroke="oklch(0.28 0.01 260)" />
                    <XAxis
                      dataKey="time"
                      tick={{ fill: "oklch(0.6 0.01 260)", fontSize: 11 }}
                      tickLine={false}
                      axisLine={false}
                    />
                    <YAxis
                      tick={{ fill: "oklch(0.6 0.01 260)", fontSize: 11 }}
                      tickLine={false}
                      axisLine={false}
                      tickFormatter={(v: number) => `$${v.toFixed(4)}`}
                      width={60}
                    />
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "oklch(0.21 0.01 260)",
                        border: "1px solid oklch(0.28 0.01 260)",
                        borderRadius: "8px",
                        color: "oklch(0.92 0.005 260)",
                      }}
                      formatter={(value: number) => [`$${value.toFixed(5)}`, "Price"]}
                    />
                    <Area
                      type="monotone"
                      dataKey="price"
                      stroke="#00C805"
                      strokeWidth={2}
                      fill="url(#priceGrad)"
                    />
                  </AreaChart>
                </ResponsiveContainer>
              </div>
            </CardContent>
          </Card>

          {/* Transactions */}
          <Card className="bg-card/50 border-border/50">
            <CardHeader>
              <CardTitle className="text-base">Transactions</CardTitle>
            </CardHeader>
            <CardContent>
              <Table>
                <TableHeader>
                  <TableRow>
                    <TableHead>Type</TableHead>
                    <TableHead>Amount</TableHead>
                    <TableHead>Price</TableHead>
                    <TableHead>From</TableHead>
                    <TableHead>Time</TableHead>
                  </TableRow>
                </TableHeader>
                <TableBody>
                  {transactions.slice(0, 8).map((tx) => (
                    <TableRow key={tx.id}>
                      <TableCell>
                        <Badge variant={tx.type === "buy" ? "default" : "destructive"} className="text-[10px]">
                          {tx.type === "buy" ? "BUY" : "SELL"}
                        </Badge>
                      </TableCell>
                      <TableCell className="font-mono text-sm">{tx.amount.toFixed(0)}</TableCell>
                      <TableCell className="font-mono text-sm">${tx.price.toFixed(5)}</TableCell>
                      <TableCell className="font-mono text-xs">{tx.from}</TableCell>
                      <TableCell className="text-muted-foreground text-xs">
                        {new Date(tx.timestamp).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                      </TableCell>
                    </TableRow>
                  ))}
                </TableBody>
              </Table>
            </CardContent>
          </Card>
        </div>

        {/* Trading Panel */}
        <div className="space-y-4">
          <Card className="bg-card/50 border-border/50 sticky top-20">
            <CardHeader>
              <CardTitle className="text-base">Trade {token.symbol}</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <Tabs defaultValue="buy">
                <TabsList className="w-full">
                  <TabsTrigger value="buy" className="flex-1">Buy</TabsTrigger>
                  <TabsTrigger value="sell" className="flex-1">Sell</TabsTrigger>
                </TabsList>
                <TabsContent value="buy" className="mt-4 space-y-3">
                  <div className="space-y-2">
                    <Label className="text-xs text-muted-foreground">Amount</Label>
                    <Input
                      placeholder="0.0"
                      type="number"
                      value={buyAmount}
                      onChange={(e) => setBuyAmount(e.target.value)}
                      className="h-11"
                    />
                  </div>
                  <div className="flex gap-2">
                    {[25, 50, 75, 100].map((pct) => (
                      <Button key={pct} variant="outline" size="sm" className="flex-1 h-8 text-xs">
                        {pct}%
                      </Button>
                    ))}
                  </div>
                  <div className="bg-muted/30 rounded-lg p-3 space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">You receive</span>
                      <span className="font-medium">~{(parseFloat(buyAmount || "0") / (token.price || 1)).toFixed(0)} {token.symbol}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">Price impact</span>
                      <span className="text-primary">0.1%</span>
                    </div>
                  </div>
                  <Button
                    className="w-full"
                    onClick={handleBuy}
                    disabled={!buyAmount || tradeLoading}
                  >
                    {tradeLoading ? (
                      <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin mr-2" />
                    ) : null}
                    Buy {token.symbol}
                  </Button>
                </TabsContent>
                <TabsContent value="sell" className="mt-4 space-y-3">
                  <div className="space-y-2">
                    <Label className="text-xs text-muted-foreground">Amount</Label>
                    <Input
                      placeholder="0.0"
                      type="number"
                      value={sellAmount}
                      onChange={(e) => setSellAmount(e.target.value)}
                      className="h-11"
                    />
                  </div>
                  <div className="flex gap-2">
                    {[25, 50, 75, 100].map((pct) => (
                      <Button key={pct} variant="outline" size="sm" className="flex-1 h-8 text-xs">
                        {pct}%
                      </Button>
                    ))}
                  </div>
                  <div className="bg-muted/30 rounded-lg p-3 space-y-1">
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">You receive</span>
                      <span className="font-medium">~${(parseFloat(sellAmount || "0") * (token.price || 1)).toFixed(4)}</span>
                    </div>
                    <div className="flex justify-between text-xs">
                      <span className="text-muted-foreground">Price impact</span>
                      <span className="text-primary">0.1%</span>
                    </div>
                  </div>
                  <Button
                    className="w-full"
                    variant="destructive"
                    onClick={handleSell}
                    disabled={!sellAmount || tradeLoading}
                  >
                    {tradeLoading ? (
                      <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin mr-2" />
                    ) : null}
                    Sell {token.symbol}
                  </Button>
                </TabsContent>
              </Tabs>
            </CardContent>
          </Card>

          {/* Bonding Curve Progress */}
          <Card className="bg-card/50 border-border/50">
            <CardHeader>
              <CardTitle className="text-base flex items-center gap-2">
                <TrendingUp className="w-4 h-4 text-primary" />
                Bonding Curve
              </CardTitle>
            </CardHeader>
            <CardContent className="space-y-3">
              <div className="flex justify-between text-sm">
                <span className="text-muted-foreground">Progress</span>
                <span className="font-medium text-primary">{token.bondingCurveProgress}%</span>
              </div>
              <Progress value={token.bondingCurveProgress} className="h-2" />
              <p className="text-xs text-muted-foreground">
                At {100 - token.bondingCurveProgress}% remaining, liquidity will be seeded to DEX.
              </p>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}
