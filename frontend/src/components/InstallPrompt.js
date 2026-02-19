import { useState, useEffect } from "react";
import { Download, X } from "lucide-react";
import { Button } from "@/components/ui/button";

export default function InstallPrompt() {
  const [deferredPrompt, setDeferredPrompt] = useState(null);
  const [showPrompt, setShowPrompt] = useState(false);

  useEffect(() => {
    const handler = (e) => {
      e.preventDefault();
      setDeferredPrompt(e);
      setShowPrompt(true);
    };

    window.addEventListener('beforeinstallprompt', handler);

    return () => {
      window.removeEventListener('beforeinstallprompt', handler);
    };
  }, []);

  const handleInstall = async () => {
    if (!deferredPrompt) return;

    deferredPrompt.prompt();
    const { outcome } = await deferredPrompt.userChoice;
    
    if (outcome === 'accepted') {
      console.log('User accepted the install prompt');
    }
    
    setDeferredPrompt(null);
    setShowPrompt(false);
  };

  const handleDismiss = () => {
    setShowPrompt(false);
  };

  if (!showPrompt) return null;

  return (
    <div className="fixed bottom-20 left-4 right-4 md:left-auto md:right-8 md:w-96 z-50 animate-in slide-in-from-bottom-4">
      <div className="rounded-2xl border border-amber-500/30 bg-card shadow-2xl p-5 backdrop-blur-xl">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            <div className="w-12 h-12 rounded-full bg-amber-500/20 flex items-center justify-center">
              <Download className="w-6 h-6 text-amber-500" />
            </div>
            <div>
              <h3 className="text-lg font-secondary font-bold text-white">Install EWM App</h3>
              <p className="text-xs text-muted-foreground">Add to your home screen</p>
            </div>
          </div>
          <button
            onClick={handleDismiss}
            className="p-1 rounded-lg hover:bg-white/10 text-muted-foreground hover:text-white transition-colors"
          >
            <X className="w-4 h-4" />
          </button>
        </div>
        
        <p className="text-sm text-muted-foreground mb-4">
          Get instant access and work offline with our Progressive Web App.
        </p>

        <div className="flex gap-3">
          <Button
            onClick={handleInstall}
            data-testid="install-app-btn"
            className="flex-1 h-10 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-600 text-black font-bold"
          >
            Install Now
          </Button>
          <Button
            onClick={handleDismiss}
            variant="ghost"
            className="h-10 px-4 rounded-xl hover:bg-white/5 text-muted-foreground"
          >
            Not Now
          </Button>
        </div>
      </div>
    </div>
  );
}
