import { useState } from "react";
import { useLocation } from "wouter";
import { motion } from "framer-motion";
import { Rocket, ArrowRight, ArrowLeft, Upload, Check, DollarSign, BarChart3, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { toast } from "sonner";
import { launchToken } from "@/services/blockchain";

const steps = [
  { title: "Token Info", icon: Sparkles },
  { title: "Bonding Curve", icon: BarChart3 },
  { title: "Confirm", icon: Check },
];

export default function TokenLaunch() {
  const [, setLocation] = useLocation();
  const [step, setStep] = useState(0);
  const [loading, setLoading] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    symbol: "",
    description: "",
    website: "",
    twitter: "",
    telegram: "",
    discord: "",
    initialSupply: "",
    initialBuyAmount: "",
    logo: null as File | null,
    logoPreview: "",
  });

  const updateField = (field: string, value: string) => {
    setFormData((prev) => ({ ...prev, [field]: value }));
  };

  const handleLogoUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (ev) => {
        setFormData((prev) => ({
          ...prev,
          logo: file,
          logoPreview: ev.target?.result as string,
        }));
      };
      reader.readAsDataURL(file);
    }
  };

  const handleLaunch = async () => {
    setLoading(true);
    try {
      const result = await launchToken({
        name: formData.name,
        symbol: formData.symbol,
        description: formData.description,
        initialSupply: parseInt(formData.initialSupply) || 1000000,
      });
      toast.success(`Token "${formData.symbol}" launched successfully!`);
      setLocation(`/token/${result.token.id}`);
    } catch (err) {
      toast.error("Failed to launch token. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const canProceed = () => {
    if (step === 0) return formData.name && formData.symbol;
    if (step === 1) return formData.initialSupply && formData.initialBuyAmount;
    return true;
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      {/* Header */}
      <motion.div
        initial={{ opacity: 0, y: -10 }}
        animate={{ opacity: 1, y: 0 }}
      >
        <h1 className="text-2xl font-bold flex items-center gap-3">
          <div className="w-10 h-10 rounded-xl bg-primary/10 flex items-center justify-center">
            <Rocket className="w-5 h-5 text-primary" />
          </div>
          Launch a Token
        </h1>
        <p className="text-muted-foreground mt-2">
          Create and launch your token on Robinhood Chain. Fill in the details below.
        </p>
      </motion.div>

      {/* Step Indicator */}
      <div className="flex items-center gap-2">
        {steps.map((s, i) => (
          <div key={i} className="flex items-center gap-2 flex-1">
            <div
              className={`w-8 h-8 rounded-full flex items-center justify-center text-xs font-bold transition-all ${
                i <= step ? "bg-primary text-primary-foreground" : "bg-muted text-muted-foreground"
              }`}
            >
              {i < step ? <Check className="w-4 h-4" /> : i + 1}
            </div>
            <span className={`text-sm font-medium hidden sm:block ${i <= step ? "text-foreground" : "text-muted-foreground"}`}>
              {s.title}
            </span>
            {i < steps.length - 1 && (
              <div className={`flex-1 h-px ${i < step ? "bg-primary" : "bg-muted"}`} />
            )}
          </div>
        ))}
      </div>

      {/* Step Content */}
      <motion.div
        key={step}
        initial={{ opacity: 0, x: 20 }}
        animate={{ opacity: 1, x: 0 }}
        exit={{ opacity: 0, x: -20 }}
        transition={{ duration: 0.2 }}
      >
        <Card className="bg-card/50 backdrop-blur border-border/50">
          <CardHeader>
            <CardTitle>{steps[step].title}</CardTitle>
            <CardDescription>
              {step === 0 && "Enter your token details"}
              {step === 1 && "Configure your token economics"}
              {step === 2 && "Review and confirm your token launch"}
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-5">
            {step === 0 && (
              <>
                {/* Logo Upload */}
                <div className="space-y-2">
                  <Label>Token Logo</Label>
                  <div className="flex items-center gap-4">
                    {formData.logoPreview ? (
                      <img src={formData.logoPreview} alt="Preview" className="w-16 h-16 rounded-full object-cover" />
                    ) : (
                      <div className="w-16 h-16 rounded-full bg-muted flex items-center justify-center">
                        <Upload className="w-6 h-6 text-muted-foreground" />
                      </div>
                    )}
                    <div>
                      <label className="cursor-pointer">
                        <Button variant="outline" size="sm" type="button" asChild>
                          <span>
                            <Upload className="w-4 h-4 mr-2" />
                            Upload Image
                          </span>
                        </Button>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={handleLogoUpload}
                        />
                      </label>
                      <p className="text-xs text-muted-foreground mt-1">PNG, JPG up to 2MB</p>
                    </div>
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="name">Token Name *</Label>
                    <Input
                      id="name"
                      placeholder="e.g. HOODIE Token"
                      value={formData.name}
                      onChange={(e) => updateField("name", e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="symbol">Symbol *</Label>
                    <Input
                      id="symbol"
                      placeholder="e.g. HOODIE"
                      value={formData.symbol}
                      onChange={(e) => updateField("symbol", e.target.value.toUpperCase())}
                      maxLength={10}
                    />
                  </div>
                </div>

                <div className="space-y-2">
                  <Label htmlFor="description">Description</Label>
                  <Textarea
                    id="description"
                    placeholder="Describe your token..."
                    value={formData.description}
                    onChange={(e) => updateField("description", e.target.value)}
                    rows={3}
                  />
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Website</Label>
                    <Input
                      placeholder="https://..."
                      value={formData.website}
                      onChange={(e) => updateField("website", e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Twitter</Label>
                    <Input
                      placeholder="@handle"
                      value={formData.twitter}
                      onChange={(e) => updateField("twitter", e.target.value)}
                    />
                  </div>
                </div>

                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label>Telegram</Label>
                    <Input
                      placeholder="t.me/..."
                      value={formData.telegram}
                      onChange={(e) => updateField("telegram", e.target.value)}
                    />
                  </div>
                  <div className="space-y-2">
                    <Label>Discord</Label>
                    <Input
                      placeholder="discord.gg/..."
                      value={formData.discord}
                      onChange={(e) => updateField("discord", e.target.value)}
                    />
                  </div>
                </div>
              </>
            )}

            {step === 1 && (
              <>
                <div className="grid grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label htmlFor="supply">Initial Supply *</Label>
                    <Input
                      id="supply"
                      type="number"
                      placeholder="1,000,000"
                      value={formData.initialSupply}
                      onChange={(e) => updateField("initialSupply", e.target.value)}
                    />
                    <p className="text-xs text-muted-foreground">Total tokens that will exist</p>
                  </div>
                  <div className="space-y-2">
                    <Label htmlFor="buyAmount">Initial Buy Amount *</Label>
                    <Input
                      id="buyAmount"
                      type="number"
                      placeholder="0.5 ETH"
                      value={formData.initialBuyAmount}
                      onChange={(e) => updateField("initialBuyAmount", e.target.value)}
                    />
                    <p className="text-xs text-muted-foreground">Amount to buy on launch</p>
                  </div>
                </div>

                {/* Bonding Curve Preview */}
                <Card className="bg-muted/30 border-border/50">
                  <CardHeader className="pb-3">
                    <div className="flex items-center gap-2">
                      <BarChart3 className="w-4 h-4 text-primary" />
                      <CardTitle className="text-sm">Bonding Curve Preview</CardTitle>
                    </div>
                  </CardHeader>
                  <CardContent>
                    <div className="space-y-4">
                      <div>
                        <div className="flex justify-between text-sm mb-2">
                          <span className="text-muted-foreground">Progress</span>
                          <span className="font-medium">0%</span>
                        </div>
                        <Progress value={0} className="h-2" />
                      </div>
                      <div className="grid grid-cols-2 gap-4 text-sm">
                        <div>
                          <p className="text-muted-foreground">Starting Price</p>
                          <p className="font-medium">$0.0001</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Max Price</p>
                          <p className="font-medium">$0.005</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Est. Launch Fee</p>
                          <p className="font-medium text-primary">$50</p>
                        </div>
                        <div>
                          <p className="text-muted-foreground">Total Cost</p>
                          <p className="font-medium">{formData.initialBuyAmount ? `$${formData.initialBuyAmount}` : "$0"}</p>
                        </div>
                      </div>
                    </div>
                  </CardContent>
                </Card>
              </>
            )}

            {step === 2 && (
              <div className="space-y-4">
                <div className="bg-muted/30 rounded-lg p-4 space-y-3">
                  <div className="flex items-center gap-3">
                    {formData.logoPreview ? (
                      <img src={formData.logoPreview} alt="" className="w-12 h-12 rounded-full" />
                    ) : (
                      <div className="w-12 h-12 rounded-full bg-primary/10 flex items-center justify-center">
                        <span className="text-lg font-bold text-primary">{formData.symbol?.charAt(0) || "?"}</span>
                      </div>
                    )}
                    <div>
                      <h3 className="font-bold text-lg">{formData.name}</h3>
                      <p className="text-sm text-muted-foreground">${formData.symbol}</p>
                    </div>
                  </div>
                  <p className="text-sm text-muted-foreground">{formData.description || "No description"}</p>
                </div>

                <div className="grid grid-cols-2 gap-4 text-sm">
                  <div className="bg-muted/20 rounded-lg p-3">
                    <p className="text-muted-foreground text-xs">Initial Supply</p>
                    <p className="font-medium">{parseInt(formData.initialSupply || "0").toLocaleString()}</p>
                  </div>
                  <div className="bg-muted/20 rounded-lg p-3">
                    <p className="text-muted-foreground text-xs">Initial Buy</p>
                    <p className="font-medium">{formData.initialBuyAmount}</p>
                  </div>
                  <div className="bg-muted/20 rounded-lg p-3">
                    <p className="text-muted-foreground text-xs">Launch Fee</p>
                    <p className="font-medium">$50</p>
                  </div>
                  <div className="bg-muted/20 rounded-lg p-3">
                    <p className="text-muted-foreground text-xs">Network</p>
                    <p className="font-medium text-primary">Robinhood Chain</p>
                  </div>
                </div>

                <div className="bg-primary/5 border border-primary/20 rounded-lg p-4">
                  <p className="text-sm">
                    By launching this token, you agree to the platform terms.
                    The token will be deployed on Robinhood Chain with bonding curve mechanics.
                    Your wallet will be charged the launch fee plus your initial buy amount.
                  </p>
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      </motion.div>

      {/* Navigation */}
      <div className="flex justify-between">
        {step > 0 ? (
          <Button
            variant="outline"
            onClick={() => setStep(step - 1)}
          >
            <ArrowLeft className="w-4 h-4 mr-2" />
            Back
          </Button>
        ) : (
          <div />
        )}
        {step < steps.length - 1 ? (
          <Button
            onClick={() => setStep(step + 1)}
            disabled={!canProceed()}
          >
            Next
            <ArrowRight className="w-4 h-4 ml-2" />
          </Button>
        ) : (
          <Button
            onClick={handleLaunch}
            disabled={loading}
            className="glow-green"
          >
            {loading ? (
              <>
                <div className="w-4 h-4 border-2 border-current border-t-transparent rounded-full animate-spin mr-2" />
                Launching...
              </>
            ) : (
              <>
                <Rocket className="w-4 h-4 mr-2" />
                Launch Token
              </>
            )}
          </Button>
        )}
      </div>
    </div>
  );
}
