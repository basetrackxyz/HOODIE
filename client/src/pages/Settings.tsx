import { useState } from "react";
import { motion } from "framer-motion";
import {
  Settings as SettingsIcon,
  User,
  Bell,
  Shield,
  Globe,
  Palette,
  Key,
  LogOut,
  ChevronRight,
  Mail,
  ExternalLink,
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Separator } from "@/components/ui/separator";
import { Badge } from "@/components/ui/badge";
import { useAuth } from "@/_core/hooks/useAuth";
import { startLogin } from "@/const";
import { toast } from "sonner";

export default function Settings() {
  const { user, isAuthenticated, logout } = useAuth();
  const [notifications, setNotifications] = useState({
    priceAlerts: true,
    tradeConfirmations: true,
    weeklyReport: false,
    newLaunches: true,
  });
  const [privacy, setPrivacy] = useState({
    publicProfile: false,
    showHoldings: false,
    allowMessages: true,
  });

  const handleSave = (section: string) => {
    toast.success(`${section} settings updated`);
  };

  return (
    <div className="space-y-6 max-w-3xl">
      {/* Header */}
      <motion.div initial={{ opacity: 0, y: -10 }} animate={{ opacity: 1, y: 0 }}>
        <h1 className="text-2xl font-bold flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <SettingsIcon className="w-5 h-5 text-primary" />
          </div>
          Settings
        </h1>
        <p className="text-muted-foreground mt-2">Manage your account and preferences</p>
      </motion.div>

      {/* Profile Section */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.1 }}>
        <Card className="bg-card/50 border-border/50">
          <CardHeader>
            <div className="flex items-center gap-2">
              <User className="w-4 h-4 text-primary" />
              <CardTitle className="text-base">Profile</CardTitle>
            </div>
            <CardDescription>Manage your account information</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {isAuthenticated ? (
              <>
                <div className="flex items-center gap-4 pb-4">
                  <div className="w-16 h-16 rounded-full bg-primary/10 flex items-center justify-center">
                    <span className="text-2xl font-bold text-primary">
                      {user?.name?.charAt(0).toUpperCase() || "U"}
                    </span>
                  </div>
                  <div>
                    <p className="font-semibold">{user?.name || "User"}</p>
                    <p className="text-sm text-muted-foreground">{user?.email}</p>
                    <Badge variant="secondary" className="mt-1 text-[10px]">{user?.role || "user"}</Badge>
                  </div>
                </div>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Name</Label>
                    <Input defaultValue={user?.name || ""} />
                  </div>
                  <div className="space-y-2">
                    <Label>Email</Label>
                    <Input defaultValue={user?.email || ""} disabled />
                  </div>
                </div>
                <div className="flex justify-end">
                  <Button size="sm" onClick={() => handleSave("Profile")}>Save Changes</Button>
                </div>
              </>
            ) : (
              <div className="text-center py-8">
                <User className="w-12 h-12 mx-auto mb-4 text-muted-foreground opacity-30" />
                <p className="text-muted-foreground mb-4">Sign in to manage your profile</p>
                <Button onClick={() => startLogin()}>Sign In</Button>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* Notifications */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.2 }}>
        <Card className="bg-card/50 border-border/50">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Bell className="w-4 h-4 text-primary" />
              <CardTitle className="text-base">Notifications</CardTitle>
            </div>
            <CardDescription>Choose what notifications you receive</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {[
              { key: "priceAlerts", label: "Price Alerts", desc: "Get notified when tokens hit target prices" },
              { key: "tradeConfirmations", label: "Trade Confirmations", desc: "Confirmations for buy/sell transactions" },
              { key: "weeklyReport", label: "Weekly Report", desc: "Summary of your portfolio performance" },
              { key: "newLaunches", label: "New Launches", desc: "Notifications about new token launches" },
            ].map((item) => (
              <div key={item.key} className="flex items-center justify-between py-2">
                <div>
                  <p className="text-sm font-medium">{item.label}</p>
                  <p className="text-xs text-muted-foreground">{item.desc}</p>
                </div>
                <Switch
                  checked={notifications[item.key as keyof typeof notifications]}
                  onCheckedChange={(checked) =>
                    setNotifications((prev) => ({ ...prev, [item.key]: checked }))
                  }
                />
              </div>
            ))}
            <div className="flex justify-end pt-2">
              <Button size="sm" variant="outline" onClick={() => handleSave("Notifications")}>
                Save
              </Button>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* Privacy */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.3 }}>
        <Card className="bg-card/50 border-border/50">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Shield className="w-4 h-4 text-primary" />
              <CardTitle className="text-base">Privacy</CardTitle>
            </div>
            <CardDescription>Control your privacy settings</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {[
              { key: "publicProfile", label: "Public Profile", desc: "Allow others to view your profile" },
              { key: "showHoldings", label: "Show Holdings", desc: "Display your token holdings publicly" },
              { key: "allowMessages", label: "Allow Messages", desc: "Receive messages from other users" },
            ].map((item) => (
              <div key={item.key} className="flex items-center justify-between py-2">
                <div>
                  <p className="text-sm font-medium">{item.label}</p>
                  <p className="text-xs text-muted-foreground">{item.desc}</p>
                </div>
                <Switch
                  checked={privacy[item.key as keyof typeof privacy]}
                  onCheckedChange={(checked) =>
                    setPrivacy((prev) => ({ ...prev, [item.key]: checked }))
                  }
                />
              </div>
            ))}
          </CardContent>
        </Card>
      </motion.div>

      {/* Network */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.4 }}>
        <Card className="bg-card/50 border-border/50">
          <CardHeader>
            <div className="flex items-center gap-2">
              <Globe className="w-4 h-4 text-primary" />
              <CardTitle className="text-base">Network</CardTitle>
            </div>
            <CardDescription>Blockchain network settings</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="flex items-center justify-between p-3 bg-muted/30 rounded-lg">
              <div className="flex items-center gap-3">
                <div className="w-8 h-8 rounded-full bg-primary/10 flex items-center justify-center">
                  <Globe className="w-4 h-4 text-primary" />
                </div>
                <div>
                  <p className="text-sm font-medium">Robinhood Chain</p>
                  <p className="text-xs text-muted-foreground">Chain ID: 9999</p>
                </div>
              </div>
              <Badge className="bg-green-500/20 text-green-500 border-green-500/30">Connected</Badge>
            </div>
            <div className="grid grid-cols-2 gap-4 text-sm">
              <div className="bg-muted/20 rounded-lg p-3">
                <p className="text-muted-foreground text-xs">RPC URL</p>
                <p className="font-mono text-xs truncate">https://rpc.robinhoodchain.io</p>
              </div>
              <div className="bg-muted/20 rounded-lg p-3">
                <p className="text-muted-foreground text-xs">Explorer</p>
                <a href="#" className="text-primary hover:underline text-xs">robinhoodchain.io/explorer</a>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>

      {/* About */}
      <motion.div initial={{ opacity: 0, y: 20 }} animate={{ opacity: 1, y: 0 }} transition={{ delay: 0.5 }}>
        <Card className="bg-card/50 border-border/50">
          <CardHeader>
            <CardTitle className="text-base">About</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-3 text-sm">
              <div className="flex items-center justify-between py-2 border-b border-border/50">
                <span className="text-muted-foreground">Version</span>
                <span className="font-medium">1.0.0</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-border/50">
                <span className="text-muted-foreground">Built on</span>
                <span className="font-medium text-primary">Robinhood Chain</span>
              </div>
              <div className="flex items-center justify-between py-2 border-b border-border/50">
                <span className="text-muted-foreground">Platform</span>
                <span className="font-medium">HOODIE Launcher</span>
              </div>
              <div className="flex items-center justify-between py-2">
                <span className="text-muted-foreground">Contact</span>
                <a href="#" className="text-primary hover:underline flex items-center gap-1">
                  support@hoodie.xyz <ExternalLink className="w-3 h-3" />
                </a>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
