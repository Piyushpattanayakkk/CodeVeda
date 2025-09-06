import { useState } from "react";
import { SafetyLogin } from "./SafetyLogin";
import { SafetyDashboard } from "./SafetyDashboard";
import { useToast } from "@/hooks/use-toast";

interface EmergencyContact {
  relation: string;
  phone: string;
}

interface UserData {
  name: string;
  phone: string;
  age: string;
  breadcrumb: string;
  contacts: EmergencyContact[];
}

export function WomensSafetyApp() {
  const [isLoggedIn, setIsLoggedIn] = useState(false);
  const [userData, setUserData] = useState<UserData | null>(null);
  const { toast } = useToast();

  const handleLogin = (data: UserData) => {
    setUserData(data);
    setIsLoggedIn(true);
  };

  const handleLogout = () => {
    setIsLoggedIn(false);
    setUserData(null);
    toast({
      title: "Logged Out",
      description: "You have been safely logged out of your safety profile.",
    });
  };

  const handleSOS = () => {
    if (!navigator.geolocation) {
      toast({
        title: "Location Not Available",
        description: "Geolocation is not supported by your browser.",
        variant: "destructive"
      });
      return;
    }

    toast({
      title: "🚨 SOS Activated",
      description: "Getting your location and alerting emergency contacts...",
    });

    navigator.geolocation.getCurrentPosition(
      async (pos) => {
        const { latitude, longitude } = pos.coords;
        
        try {
          // In a real app, this would send to your backend
          // For demo purposes, we'll simulate the SOS functionality
          const sosData = {
            ...userData,
            latitude,
            longitude,
            timestamp: new Date().toISOString(),
            urgency: "high"
          };

          console.log("SOS Alert Sent:", sosData);
          
          // Simulate API call delay
          await new Promise(resolve => setTimeout(resolve, 1500));
          
          toast({
            title: "✅ SOS Alert Sent Successfully",
            description: `Emergency contacts notified. Location: ${latitude.toFixed(4)}, ${longitude.toFixed(4)}`,
          });
          
          // In a real app, you would:
          // 1. Send SMS/call to emergency contacts
          // 2. Send location to emergency services
          // 3. Store incident in database
          // 4. Possibly trigger additional safety measures
          
        } catch (err) {
          console.error("SOS Error:", err);
          toast({
            title: "SOS Failed",
            description: "Could not send emergency alert. Please try again or call emergency services directly.",
            variant: "destructive"
          });
        }
      },
      (err) => {
        console.error("Location Error:", err);
        toast({
          title: "Location Error",
          description: "Unable to get your location. Emergency contacts will be notified without location data.",
          variant: "destructive"
        });
        
        // Still try to send SOS without location
        if (userData) {
          toast({
            title: "📞 Contacting Emergency Contacts",
            description: "Alerting your emergency contacts now...",
          });
        }
      }
    );
  };

  if (!isLoggedIn || !userData) {
    return <SafetyLogin onLogin={handleLogin} onEmergencySOS={handleSOS} />;
  }

  return <SafetyDashboard userData={userData} onEmergencySOS={handleSOS} onLogout={handleLogout} />;
}