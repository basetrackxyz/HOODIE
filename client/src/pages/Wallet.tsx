import { useState, useEffect } from "react";
import { motion } from "framer-motion";
import {
  Wallet as WalletIcon,
  ArrowUpRight,
  ArrowDownLeft,
  Copy,
  Check,
  ExternalLink,
  Shield,
  QrCode,
  Send,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Table, TableHeader, TableBody, TableRow, TableHead, TableCell } from "@/components/ui/table";
import { Skeleton } from "@/components/ui/skeleton";
import { toast } from "sonner";
import {
  getWallet,
  getTransactions,
} from "@/services/blockchain";
import type { Transaction } from "@/lib/mockData";

export default function Wallet() {
  const [walletData, setWalletData] = useState<any>(null);
  const [transactions, setTransactions] = useState<Transaction[]>([]);
  const [loading, setLoading] = useState(true);
  const [copied, setCopied] = useState(false);
  const [showSend, setShowSend] = useState(false);
  const [sendAddress, setSendAddress] = useState("");
  const [sendAmount, setSendAmount] = useState("");

  useEffect(() => {
    async function loadData() {
      try {
        const [wData, txData] = await Promise.all([
          getWallet(),
          getTransactions(),
        ]);
        setWalletData(wData);
        setTransactions(txData);
      } catch (err) {
        console.error("Failed to load wallet:", err);
      } finally {
        setLoading(false);
      }
    }
    loadData();
  }, []);

  const address = walletData?.address || "0x7a23b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1";
  const shortAddress = `${address.slice(0, 6)}...${address.slice(-4)}`;

  const copyAddress = () => {
    navigator.clipboard.writeText(address);
    setCopied(true);
    toast.success("Address copied!");
    setTimeout(() => setCopied(false), 2000);
  };

  const handleSend = () => {
    if (!sendAddress || !sendAmount) {
      toast.error("Please fill in all fields");
      return;
    }
    toast.success(`Sent ${sendAmount} tokens to ${sendAddress.slice(0, 8)}...`);
    setSendAddress("");
    setSendAmount("");
    setShowSend(false);
  };

  return (
    <div className="space-y-6">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <WalletIcon className="w-5 h-5 text-primary" />
          </div>
          Wallet
        </h1>
        <p className="text-muted-foreground mt-2">Manage your wallet and view transactions</p>
      </motion.div>

      {/* Wallet Card */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <Card className="bg-gradient-to-br from-primary/10 via-card/50 to-card/50 border-primary/20">
          <CardContent className="p-6 md:p-8">
            <div className="flex flex-col md:flex-row md:items-start justify-between gap-6">
              <div>
                <div className="flex items-center gap-2 mb-4">
                  <Shield className="w-4 h-4 text-green-500" />
                  <Badge variant="secondary" className="text-xs">Robinhood Chain</Badge>
                </div>
                <p className="text-sm text-muted-foreground mb-1">Balance</p>
                {loading ? (
                  <Skeleton className="h-10 w-48" />
                ) : (
                  <p className="text-4xl font-bold">${walletData?.balance.toFixed(2) || "0.00"}</p>
                )}
                <p className="text-sm text-muted-foreground mt-2">Portfolio Value: ${walletData?.portfolioValue.toFixed(2) || "0.00"}</p>
              </div>
              <div className="md:text-right">
                <p className="text-sm text-muted-foreground mb-2">Your Address</p>
                <div className="flex items-center gap-2 md:justify-end">
                  <code className="text-sm font-mono bg-muted/50 px-3 py-1.5 rounded-lg">{shortAddress}</code>
                  <Button
                    variant="outline"
                    size="icon"
                    className="h-8 w-8"
                    onClick={copyAddress}
                  >
                    {copied ? <Check className="w-4 h-4 text-green-500" /> : <Copy className="w-4 h-4" />}
                  </Button>
                </div>
                <div className="flex gap-2 mt-4">
                  <Button size="sm" onClick={() => setShowSend(!showSend)}>
                    <Send className="w-3.5 h-3.5 mr-1" />
                    Send
                  </Button>
                  <Button size="sm" variant="outline">
                    <ArrowDownLeft className="w-3.5 h-3.5 mr-1" />
                    Receive
                  </Button>
                </div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Send Form */}
      {showSend && (
        <motion.div
          initial={{ opacity: 0, height: 0 }}
          animate={{ opacity: 1, height: "auto" }}
          exit={{ opacity: 0, height: 0 }}
        >
          <Card className="bg-card/50 border-border/50">
            <CardHeader>
              <CardTitle className="text-base">Send Tokens</CardTitle>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="space-y-2">
                <Label>Recipient Address</Label>
                <Input
                  placeholder="0x..."
                  value={sendAddress}
                  onChange={(e) => setSendAddress(e.target.value)}
                />
              </div>
              <div className="space-y-2">
                <Label>Amount</Label>
                <Input
                  type="number"
                  placeholder="0.0"
                  value={sendAmount}
                  onChange={(e) => setSendAmount(e.target.value)}
                />
              </div>
              <div className="flex gap-2 justify-end">
                <Button variant="outline" onClick={() => setShowSend(false)}>Cancel</Button>
                <Button onClick={handleSend}>
                  <Send className="w-4 h-4 mr-2" />
                  Send
                </Button>
              </div>
            </CardContent>
          </Card>
        </motion.div>
      )}

      {/* Quick Stats */}
      <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
        <Card className="bg-card/50 border-border/50">
          <CardContent className="p-4 text-center">
            <p className="text-xs text-muted-foreground mb-1">Transactions</p>
            <p className="text-xl font-bold">{loading ? "-" : transactions.length}</p>
          </CardContent>
        </Card>
        <Card className="bg-card/50 border-border/50">
          <CardContent className="p-4 text-center">
            <p className="text-xs text-muted-foreground mb-1">Buys</p>
            <p className="text-xl font-bold text-green-500">
              {loading ? "-" : transactions.filter((t) => t.type === "buy").length}
            </p>
          </CardContent>
        </Card>
        <Card className="bg-card/50 border-border/50">
          <CardContent className="p-4 text-center">
            <p className="text-xs text-muted-foreground mb-1">Sells</p>
            <p className="text-xl font-bold text-red-500">
              {loading ? "-" : transactions.filter((t) => t.type === "sell").length}
            </p>
          </CardContent>
        </Card>
        <Card className="bg-card/50 border-border/50">
          <CardContent className="p-4 text-center">
            <p className="text-xs text-muted-foreground mb-1">Network</p>
            <p className="text-xl font-bold text-primary">RHC</p>
          </CardContent>
        </Card>
      </div>

      {/* Transaction History */}
      <Card className="bg-card/50 border-border/50">
        <CardHeader>
          <CardTitle className="text-base">Transaction History</CardTitle>
        </CardHeader>
        <CardContent>
          {loading ? (
            <div className="space-y-3">
              {Array.from({ length: 5 }).map((_, i) => (
                <div key={i} className="flex items-center gap-4">
                  <Skeleton className="h-5 w-5 rounded" />
                  <Skeleton className="h-5 w-20" />
                  <Skeleton className="h-5 w-24 ml-auto" />
                </div>
              ))}
            </div>
          ) : (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Type</TableHead>
                  <TableHead>Token</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>From / To</TableHead>
                  <TableHead>Date</TableHead>
                  <TableHead>Tx Hash</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {transactions.slice(0, 10).map((tx) => (
                  <TableRow key={tx.id}>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        {tx.type === "buy" ? (
                          <ArrowDownLeft className="w-4 h-4 text-green-500" />
                        ) : tx.type === "sell" ? (
                          <ArrowUpRight className="w-4 h-4 text-red-500" />
                        ) : (
                          <ExternalLink className="w-4 h-4 text-primary" />
                        )}
                        <span className="capitalize text-sm font-medium">{tx.type}</span>
                      </div>
                    </TableCell>
                    <TableCell className="font-medium">{tx.tokenSymbol}</TableCell>
                    <TableCell className="font-mono text-sm">
                      <span className={tx.type === "buy" ? "text-green-500" : tx.type === "sell" ? "text-red-500" : ""}>
                        {tx.type === "buy" ? "+" : "-"}{tx.amount.toFixed(0)}
                      </span>
                    </TableCell>
                    <TableCell className="font-mono text-xs">{tx.type === "buy" ? tx.from : tx.to}</TableCell>
                    <TableCell className="text-muted-foreground text-sm">
                      {new Date(tx.timestamp).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <a
                        href={`https://robinhoodchain.io/tx/${tx.txHash}`}
                        target="_blank"
                        rel="noopener noreferrer"
                        className="text-primary hover:underline text-xs font-mono"
                      >
                        {tx.txHash.slice(0, 10)}...
                      </a>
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
