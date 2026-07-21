import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  DollarSign,
  TrendingUp,
  Clock,
  Download,
  ArrowUpRight,
  BarChart3,
  PieChart,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Progress } from "@/components/ui/progress";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import {
  getFees,
  getClaimableFees,
  claimFees,
  getRevenueData,
} from "@/services/blockchain";
import type { FeeRecord } from "@/lib/mockData";
import {
  BarChart,
  Bar,
  XAxis,
  YAxis,
  Tooltip,
  ResponsiveContainer,
  PieChart as RePieChart,
  Pie,
  Cell,
} from "recharts";

const COLORS = ["#00C805", "#FF6B35", "#7B2FF7"];

export default function Fees() {
  const [fees, setFees] = useState<FeeRecord[]>([]);
  const [claimable, setClaimable] = useState(0);
  const [revenueData, setRevenueData] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [claiming, setClaiming] = useState(false);

  useEffect(() => {
    async function loadData() {
      try {
        const [feeData, claimData, revData] = await Promise.all([
          getFees(),
          getClaimableFees(),
          getRevenueData(),
        ]);
        setFees(feeData);
        setClaimable(claimData);
        setRevenueData(revData);
      } catch (err) {
        console.error("Failed to load fees:", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const handleClaim = async () => {
    setClaiming(true);
    try {
      const result = await claimFees();
      toast.success(`Claimed $${result.amount.toFixed(2)} in fees`);
      setClaimable(0);
      const newFees = fees.map((f) =>
        f.status === "pending" ? { ...f, status: "claimed" as const } : f
      );
      setFees(newFees);
    } catch (err) {
      toast.error("Failed to claim fees");
    } finally {
      setClaiming(false);
    }
  };

  // Fee breakdown by token
  const feeByToken = fees.reduce((acc, fee) => {
    const key = fee.tokenSymbol;
    if (!acc[key]) acc[key] = 0;
    acc[key] += fee.amount;
    return acc;
  }, {} as Record<string, number>);

  const feeBreakdownData = Object.entries(feeByToken).map(([name, value]) => ({
    name,
    value: Math.round(value * 100) / 100,
  }));

  const totalEarned = fees.reduce((sum, f) => sum + f.amount, 0);
  const totalClaimed = fees.filter((f) => f.status === "claimed").reduce((sum, f) => sum + f.amount, 0);

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <DollarSign className="w-5 h-5 text-primary" />
          </div>
          Fees & Revenue
        </h1>
        <p className="text-muted-foreground mt-2">Track your earned fees and revenue</p>
      </motion.div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
          <Card className="bg-card/50 border-border/50">
            <CardHeader className="pb-2">
              <span className="text-xs text-muted-foreground font-medium">Total Earned</span>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">${totalEarned.toFixed(2)}</p>
              <div className="flex items-center gap-1 mt-1">
                <TrendingUp className="w-3 h-3 text-green-500" />
                <span className="text-xs text-green-500">+12.5% this month</span>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
          <Card className="bg-card/50 border-border/50">
            <CardHeader className="pb-2">
              <span className="text-xs text-muted-foreground font-medium">Claimable</span>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold text-primary">${claimable.toFixed(2)}</p>
              <Button
                size="sm"
                className="mt-2"
                onClick={handleClaim}
                disabled={claiming || claimable === 0}
              >
                {claiming ? (
                  <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin mr-2" />
                ) : (
                  <Download className="w-3.5 h-3.5 mr-1" />
                )}
                {claiming ? "Claiming..." : "Claim All"}
              </Button>
            </CardContent>
          </Card>
        </motion.div>

        <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
          <Card className="bg-card/50 border-border/50">
            <CardHeader className="pb-2">
              <span className="text-xs text-muted-foreground font-medium">Claimed</span>
            </CardHeader>
            <CardContent>
              <p className="text-3xl font-bold">${totalClaimed.toFixed(2)}</p>
              <p className="text-xs text-muted-foreground mt-1">
                {fees.filter((f) => f.status === "claimed").length} transactions
              </p>
            </CardContent>
          </Card>
        </motion.div>
      </div>

      {/* Charts */}
      <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
        <Card className="bg-card/50 border-border/50">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <BarChart3 className="w-4 h-4 text-primary" />
              Monthly Revenue
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={revenueData}>
                  <XAxis
                    dataKey="month"
                    tick={{ fill: "oklch(0.6 0.01 260)", fontSize: 11 }}
                    tickLine={false}
                    axisLine={false}
                  />
                  <YAxis
                    tick={{ fill: "oklch(0.6 0.01 260)", fontSize: 11 }}
                    tickLine={false}
                    axisLine={false}
                    tickFormatter={(v: number) => `$${v}`}
                  />
                  <Tooltip
                    contentStyle={{
                      backgroundColor: "oklch(0.21 0.01 260)",
                      border: "1px solid oklch(0.28 0.01 260)",
                      borderRadius: "8px",
                      color: "oklch(0.92 0.005 260)",
                    }}
                    formatter={(value: number) => [`$${value.toFixed(2)}`, "Revenue"]}
                  />
                  <Bar dataKey="revenue" fill="#00C805" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card/50 border-border/50">
          <CardHeader>
            <CardTitle className="text-base flex items-center gap-2">
              <PieChart className="w-4 h-4 text-primary" />
              Fee Breakdown by Token
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="h-64 flex items-center">
              {feeBreakdownData.length > 0 ? (
                <ResponsiveContainer width="100%" height="100%">
                  <RePieChart>
                    <Pie
                      data={feeBreakdownData}
                      cx="50%"
                      cy="50%"
                      innerRadius={50}
                      outerRadius={80}
                      paddingAngle={3}
                      dataKey="value"
                    >
                      {feeBreakdownData.map((_, index) => (
                        <Cell key={`cell-${index}`} fill={COLORS[index % COLORS.length]} />
                      ))}
                    </Pie>
                    <Tooltip
                      contentStyle={{
                        backgroundColor: "oklch(0.21 0.01 260)",
                        border: "1px solid oklch(0.28 0.01 260)",
                        borderRadius: "8px",
                        color: "oklch(0.92 0.005 260)",
                      }}
                      formatter={(value: number) => [`$${value.toFixed(2)}`, ""]}
                    />
                  </RePieChart>
                </ResponsiveContainer>
              ) : (
                <p className="text-muted-foreground text-sm w-full text-center">No fee data yet</p>
              )}
            </div>
            <div className="flex flex-wrap gap-4 justify-center mt-2">
              {feeBreakdownData.map((item, i) => (
                <div key={item.name} className="flex items-center gap-1.5 text-xs">
                  <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: COLORS[i % COLORS.length] }} />
                  <span className="text-muted-foreground">{item.name}</span>
                  <span className="font-medium">${item.value.toFixed(1)}</span>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Fee History Table */}
      <Card className="bg-card/50 border-border/50">
        <CardHeader>
          <CardTitle className="text-base flex items-center gap-2">
            <Clock className="w-4 h-4 text-primary" />
            Fee History
          </CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center gap-4">
                  <Skeleton className="h-5 w-16" />
                  <Skeleton className="h-5 w-20" />
                  <Skeleton className="h-5 w-16 ml-auto" />
                </div>
              ))}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Token</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Status</TableHead>
                  <TableHead>Date</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {fees.map((fee) => (
                  <TableRow key={fee.id}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <span className="font-medium">{fee.tokenName}</span>
                        <Badge variant="secondary" className="text-[10px]">{fee.tokenSymbol}</Badge>
                      </div>
                    </TableCell>
                    <TableCell>
                      <span className="text-sm capitalize">
                        {fee.type.replace("_", " ")}
                      </span>
                    </TableCell>
                    <TableCell className="font-mono font-medium">
                      ${fee.amount.toFixed(2)}
                    </TableCell>
                    <TableCell>
                      <Badge
                        variant={fee.status === "pending" ? "default" : "secondary"}
                        className={`text-[10px] ${fee.status === "pending" ? "bg-primary/20 text-primary" : ""}`}
                      >
                        {fee.status}
                      </Badge>
                    </TableCell>
                    <TableCell className="text-muted-foreground text-sm">
                      {new Date(fee.timestamp).toLocaleDateString()}
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
