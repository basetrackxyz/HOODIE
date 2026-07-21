import { startLogin } from "@/const";
import { useAuth } from "@/_core/hooks/useAuth";
import { useIsMobile } from "@/hooks/useMobile";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import {
  DropdownMenu,
  DropdownMenuContent,
  DropdownMenuItem,
  DropdownMenuTrigger,
} from "@/components/ui/dropdown-menu";
import {
  Sheet,
  SheetContent,
  SheetTrigger,
} from "@/components/ui/sheet";
import { cn } from "@/lib/utils";
import {
  Home,
  Rocket,
  Wallet,
  BarChart3,
  DollarSign,
  Settings,
  Menu,
  LogOut,
  LogIn,
  Search,
  Copy,
  Check,
} from "lucide-react";
import { useState, useEffect, useCallback } from "react";
import { Link, useLocation } from "wouter";
import { toast } from "sonner";

const navItems = [
  { icon: Home, label: "Home", path: "/" },
  { icon: Rocket, label: "Launch", path: "/launch" },
  { icon: DollarSign, label: "Fees", path: "/fees" },
  { icon: Wallet, label: "Wallet", path: "/wallet" },
  { icon: BarChart3, label: "Portfolio", path: "/portfolio" },
  { icon: Settings, label: "Settings", path: "/settings" },
];

export function Layout({ children }: { children: React.ReactNode }) {
  const { user, loading, isAuthenticated, logout } = useAuth();
  const [location, setLocation] = useLocation();
  const isMobile = useIsMobile();
  const [walletAddress, setWalletAddress] = useState("0x7a23...f8e1");
  const [copied, setCopied] = useState(false);

  const copyAddress = useCallback(() => {
    navigator.clipboard.writeText("0x7a23b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1");
    setCopied(true);
    toast.success("Address copied!");
    setTimeout(() => setCopied(false), 2000);
  }, []);

  useEffect(() => {
    if (isAuthenticated && user?.email) {
      const hash = btoa(user.email).slice(0, 8);
      setWalletAddress(`0x${hash}...${hash.slice(-4)}`);
    }
  }, [isAuthenticated, user]);

  const handleLogin = () => startLogin();

  const handleLogout = async () => {
    await logout();
    toast.success("Logged out successfully");
    setLocation("/");
  };

  const Sidebar = (
    <aside className="fixed left-0 top-0 bottom-0 w-64 bg-[oklch(0.15_0.01_260)] border-r border-border flex flex-col z-50">
      <div className="p-5 border-b border-border">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-lg bg-primary/20 flex items-center justify-center">
            <Rocket className="w-5 h-5 text-primary" />
          </div>
          <div>
            <h1 className="text-lg font-bold tracking-tight">HOODIE</h1>
            <p className="text-[10px] text-muted-foreground font-medium tracking-widest uppercase">Token Launcher</p>
          </div>
        </div>
      </div>

      <nav className="flex-1 p-3 space-y-1 overflow-y-auto">
        {navItems.map((item) => {
          const isActive = location === item.path;
          return (
            <button
              key={item.path}
              onClick={() => setLocation(item.path)}
              className={cn(
                "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all duration-150",
                isActive
                  ? "bg-primary/10 text-primary"
                  : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
              )}
            >
              <item.icon className={cn("w-4 h-4", isActive && "text-primary")} />
              {item.label}
              {isActive && <div className="ml-auto w-1.5 h-1.5 rounded-full bg-primary" />}
            </button>
          );
        })}
      </nav>

      <div className="p-3 border-t border-border">
        <div className="bg-muted/30 rounded-lg p-3 mb-2">
          <div className="flex items-center justify-between mb-2">
            <span className="text-[10px] text-muted-foreground uppercase tracking-wider font-medium">Connected Wallet</span>
            <div className="flex items-center gap-1">
              <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
              <span className="text-[10px] text-green-500">Active</span>
            </div>
          </div>
          <div className="flex items-center gap-2">
            <code className="text-xs font-mono text-foreground flex-1 truncate">{walletAddress}</code>
            <button
              onClick={copyAddress}
              className="text-muted-foreground hover:text-foreground transition-colors"
            >
              {copied ? <Check className="w-3.5 h-3.5 text-green-500" /> : <Copy className="w-3.5 h-3.5" />}
            </button>
          </div>
        </div>

        <DropdownMenu>
          <DropdownMenuTrigger asChild>
            <button className="flex items-center gap-3 w-full px-2 py-2 rounded-lg hover:bg-muted/50 transition-colors text-left">
              <Avatar className="h-8 w-8 border border-primary/20">
                <AvatarFallback className="text-xs font-semibold bg-primary/10 text-primary">
                  {isAuthenticated ? user?.name?.charAt(0).toUpperCase() : "U"}
                </AvatarFallback>
              </Avatar>
              <div className="flex-1 min-w-0">
                <p className="text-sm font-medium truncate">
                  {isAuthenticated ? (user?.name || "User") : "Not Signed In"}
                </p>
                <p className="text-xs text-muted-foreground truncate">
                  {isAuthenticated ? (user?.email || "") : "Sign in to continue"}
                </p>
              </div>
            </button>
          </DropdownMenuTrigger>
          <DropdownMenuContent align="end" className="w-48">
            {isAuthenticated ? (
              <DropdownMenuItem
                onClick={handleLogout}
                className="cursor-pointer text-destructive focus:text-destructive"
              >
                <LogOut className="mr-2 h-4 w-4" />
                <span>Sign out</span>
              </DropdownMenuItem>
            ) : (
              <DropdownMenuItem onClick={handleLogin} className="cursor-pointer">
                <LogIn className="mr-2 h-4 w-4" />
                <span>Sign in</span>
              </DropdownMenuItem>
            )}
          </DropdownMenuContent>
        </DropdownMenu>
      </div>
    </aside>
  );

  return (
    <div className="min-h-screen bg-background">
      {isMobile ? (
        <>
          <header className="fixed top-0 left-0 right-0 h-14 bg-background/80 backdrop-blur-xl border-b border-border z-50 flex items-center px-4 justify-between">
            <div className="flex items-center gap-3">
              <Sheet>
                <SheetTrigger asChild>
                  <Button variant="ghost" size="icon" className="h-9 w-9">
                    <Menu className="h-5 w-5" />
                  </Button>
                </SheetTrigger>
                <SheetContent side="left" className="p-0 w-64 bg-[oklch(0.15_0.01_260)]">
                  <div className="pt-4 pb-5 px-4 border-b border-border">
                    <div className="flex items-center gap-3">
                      <div className="w-9 h-9 rounded-lg bg-primary/20 flex items-center justify-center">
                        <Rocket className="w-5 h-5 text-primary" />
                      </div>
                      <div>
                        <h1 className="text-lg font-bold">HOODIE</h1>
                        <p className="text-[10px] text-muted-foreground uppercase tracking-widest">Launcher</p>
                      </div>
                    </div>
                  </div>
                  <nav className="p-3 space-y-1">
                    {navItems.map((item) => {
                      const isActive = location === item.path;
                      return (
                        <button
                          key={item.path}
                          onClick={() => setLocation(item.path)}
                          className={cn(
                            "w-full flex items-center gap-3 px-3 py-2.5 rounded-lg text-sm font-medium transition-all",
                            isActive ? "bg-primary/10 text-primary" : "text-muted-foreground hover:text-foreground hover:bg-muted/50"
                          )}
                        >
                          <item.icon className={cn("w-4 h-4", isActive && "text-primary")} />
                          {item.label}
                        </button>
                      );
                    })}
                  </nav>
                </SheetContent>
              </Sheet>
              <div className="flex items-center gap-2">
                <div className="w-7 h-7 rounded-lg bg-primary/20 flex items-center justify-center">
                  <Rocket className="w-4 h-4 text-primary" />
                </div>
                <span className="font-bold text-sm">HOODIE</span>
              </div>
            </div>
            <div className="flex items-center gap-2">
              {isAuthenticated ? (
                <DropdownMenu>
                  <DropdownMenuTrigger asChild>
                    <Avatar className="h-8 w-8 cursor-pointer border border-primary/20">
                      <AvatarFallback className="text-xs font-semibold bg-primary/10 text-primary">
                        {user?.name?.charAt(0).toUpperCase()}
                      </AvatarFallback>
                    </Avatar>
                  </DropdownMenuTrigger>
                  <DropdownMenuContent align="end" className="w-48">
                    <DropdownMenuItem onClick={handleLogout} className="cursor-pointer text-destructive">
                      <LogOut className="mr-2 h-4 w-4" />
                      <span>Sign out</span>
                    </DropdownMenuItem>
                  </DropdownMenuContent>
                </DropdownMenu>
              ) : (
                <Button size="sm" onClick={handleLogin} className="h-8 px-3">
                  <LogIn className="w-3.5 h-3.5 mr-1" />
                  Sign In
                </Button>
              )}
            </div>
          </header>
          <main className="pt-14">{children}</main>
        </>
      ) : (
        <>
          {Sidebar}
          <main className="ml-64 min-h-screen">
            <header className="sticky top-0 z-40 h-14 bg-background/80 backdrop-blur-xl border-b border-border flex items-center px-6 justify-between">
              <div className="flex items-center gap-4">
                <h2 className="text-sm font-medium text-muted-foreground capitalize">
                  {navItems.find(n => n.path === location)?.label || "Home"}
                </h2>
              </div>
              <div className="flex items-center gap-3">
                <div className="flex items-center gap-2 bg-muted/30 rounded-lg px-3 py-1.5">
                  <span className="w-1.5 h-1.5 rounded-full bg-green-500 animate-pulse" />
                  <span className="text-xs font-mono text-muted-foreground">{walletAddress}</span>
                  <button onClick={copyAddress} className="text-muted-foreground hover:text-foreground">
                    {copied ? <Check className="w-3 h-3 text-green-500" /> : <Copy className="w-3 h-3" />}
                  </button>
                </div>
                {!isAuthenticated && !loading && (
                  <Button size="sm" onClick={handleLogin}>
                    <LogIn className="w-3.5 h-3.5 mr-1" />
                    Connect
                  </Button>
                )}
              </div>
            </header>
            <div className="p-6">{children}</div>
          </main>
        </>
      )}
    </div>
  );
}
