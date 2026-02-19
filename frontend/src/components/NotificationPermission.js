import { useState, useEffect } from "react";
import { X, Bell, Download } from "lucide-react";
import { Button } from "@/components/ui/button";
import { motion, AnimatePresence } from "framer-motion";

export default function NotificationPermission() {
  const [showPrompt, setShowPrompt] = useState(false);
  const [permission, setPermission] = useState("default");

  useEffect(() => {
    // Check if browser supports notifications
    if ("Notification" in window) {
      setPermission(Notification.permission);
      
      // Show prompt if permission not granted and not dismissed
      const dismissed = localStorage.getItem('notificationPromptDismissed');
      if (Notification.permission === "default" && !dismissed) {
        setTimeout(() => setShowPrompt(true), 3000);
      }
    }
  }, []);

  const requestPermission = async () => {
    try {
      const result = await Notification.requestPermission();
      setPermission(result);
      
      if (result === "granted") {
        new Notification("EWM - Earn With Manish", {
          body: "You'll now receive important updates about your earnings!",
          icon: "https://customer-assets.emergentagent.com/job_ewm-platform/artifacts/jb1jfopu_IMG_20260219_152732_565.jpg",
          badge: "https://customer-assets.emergentagent.com/job_ewm-platform/artifacts/jb1jfopu_IMG_20260219_152732_565.jpg"
        });
      }
      
      setShowPrompt(false);
    } catch (error) {
      console.error("Notification permission error:", error);
    }
  };

  const handleDismiss = () => {
    setShowPrompt(false);
    localStorage.setItem('notificationPromptDismissed', 'true');
  };

  if (!showPrompt || permission === "granted") return null;

  return (
    <AnimatePresence>
      <motion.div
        initial={{ opacity: 0, y: 50, scale: 0.9 }}
        animate={{ opacity: 1, y: 0, scale: 1 }}
        exit={{ opacity: 0, y: 50, scale: 0.9 }}
        transition={{ type: "spring", duration: 0.5 }}
        className="fixed bottom-24 left-4 right-4 md:left-auto md:right-8 md:w-96 z-50"
      >
        <motion.div 
          className="rounded-2xl border border-amber-500/30 bg-gradient-to-br from-card to-secondary shadow-2xl p-5 backdrop-blur-xl relative overflow-hidden"
          whileHover={{ scale: 1.02 }}
        >
          <motion.div
            className="absolute inset-0 bg-gradient-to-r from-amber-500/10 via-amber-500/5 to-amber-500/10"
            animate={{
              x: ["-100%", "100%"],
            }}
            transition={{
              duration: 3,
              repeat: Infinity,
              ease: "linear"
            }}
          />
          
          <div className="relative z-10">
            <div className="flex items-start justify-between mb-3">
              <div className="flex items-center gap-3">
                <motion.div 
                  className="w-12 h-12 rounded-full bg-amber-500/20 flex items-center justify-center"
                  animate={{ 
                    boxShadow: [
                      "0 0 0 0 rgba(234, 179, 8, 0.4)",
                      "0 0 0 10px rgba(234, 179, 8, 0)",
                      "0 0 0 0 rgba(234, 179, 8, 0)"
                    ]
                  }}
                  transition={{ duration: 2, repeat: Infinity }}
                >
                  <Bell className="w-6 h-6 text-amber-500" />
                </motion.div>
                <div>
                  <h3 className="text-lg font-secondary font-bold text-white">Stay Updated!</h3>
                  <p className="text-xs text-muted-foreground">Enable notifications</p>
                </div>
              </div>
              <button
                onClick={handleDismiss}
                className="p-1 rounded-lg hover:bg-white/10 text-muted-foreground hover:text-white transition-colors"
              >
                <X className="w-4 h-4" />
              </button>
            </div>
            
            <p className="text-sm text-white/80 mb-4">
              Get instant alerts when you receive payments, new earnings are added, or important updates from admin!
            </p>

            <div className="flex gap-3">
              <Button
                onClick={requestPermission}
                data-testid="enable-notifications-btn"
                className="flex-1 h-11 rounded-xl bg-gradient-to-r from-amber-500 to-yellow-600 text-black font-bold shadow-lg hover:shadow-amber-500/50 transition-all"
              >
                <Bell className="w-4 h-4 mr-2" />
                Enable Notifications
              </Button>
              <Button
                onClick={handleDismiss}
                variant="ghost"
                className="h-11 px-4 rounded-xl hover:bg-white/5 text-muted-foreground"
              >
                Later
              </Button>
            </div>

            <div className="mt-3 flex items-center gap-2 text-xs text-amber-500/70">
              <Download className="w-3 h-3" />
              <span>For best experience, install our app!</span>
            </div>
          </div>
        </motion.div>
      </motion.div>
    </AnimatePresence>
  );
}
