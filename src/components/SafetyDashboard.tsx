import { useState, useEffect } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";

interface Location {
  latitude: number;
  longitude: number;
}

interface Place {
  id: number;
  lat: number;
  lon: number;
  tags: {
    name?: string;
    tourism?: string;
    amenity?: string;
  };
}

interface Places {
  hotels: Place[];
  police: Place[];
}

interface UserData {
  name: string;
  phone: string;
  age: string;
  breadcrumb: string;
  contacts: Array<{ relation: string; phone: string }>;
}

interface SafetyDashboardProps {
  userData: UserData;
  onEmergencySOS: () => void;
  onLogout: () => void;
}

export function SafetyDashboard({ userData, onEmergencySOS, onLogout }: SafetyDashboardProps) {
  const [location, setLocation] = useState<Location | null>(null);
  const [places, setPlaces] = useState<Places>({ hotels: [], police: [] });
  const [isLoadingLocation, setIsLoadingLocation] = useState(true);
  const [isLoadingPlaces, setIsLoadingPlaces] = useState(false);
  const { toast } = useToast();

  useEffect(() => {
    if (navigator.geolocation) {
      navigator.geolocation.getCurrentPosition(
        async (pos) => {
          const { latitude, longitude } = pos.coords;
          setLocation({ latitude, longitude });
          setIsLoadingLocation(false);
          
          // Fetch nearby safe places
          setIsLoadingPlaces(true);
          try {
            const query = `
              [out:json];
              (
                node["tourism"="hotel"](around:2000,${latitude},${longitude});
                node["amenity"="police"](around:2000,${latitude},${longitude});
              );
              out body;
            `;
            
            const res = await fetch("https://overpass-api.de/api/interpreter", {
              method: "POST",
              body: query
            });
            const data = await res.json();

            const hotels = data.elements?.filter((el: any) => el.tags.tourism === "hotel") || [];
            const police = data.elements?.filter((el: any) => el.tags.amenity === "police") || [];

            setPlaces({ hotels, police });
            
            toast({
              title: "Location Updated",
              description: `Found ${hotels.length} hotels and ${police.length} police stations nearby.`,
            });
          } catch (err) {
            console.error("Error fetching places:", err);
            toast({
              title: "Location Services",
              description: "Could not load nearby safe places. Please check your connection.",
              variant: "destructive"
            });
          } finally {
            setIsLoadingPlaces(false);
          }
        },
        (err) => {
          console.error(err);
          setIsLoadingLocation(false);
          toast({
            title: "Location Access",
            description: "Unable to access your location. Some features may be limited.",
            variant: "destructive"
          });
        }
      );
    } else {
      setIsLoadingLocation(false);
      toast({
        title: "Location Not Supported",
        description: "Your browser doesn't support location services.",
        variant: "destructive"
      });
    }
  }, [toast]);

  const mapUrl = location 
    ? `https://www.openstreetmap.org/export/embed.html?bbox=${location.longitude-0.01}%2C${location.latitude-0.01}%2C${location.longitude+0.01}%2C${location.latitude+0.01}&layer=mapnik&marker=${location.latitude}%2C${location.longitude}`
    : "";

  return (
    <div className="min-h-screen bg-gradient-to-br from-accent to-secondary p-4">
      <div className="max-w-7xl mx-auto space-y-6">
        {/* Header */}
        <Card className="shadow-lg">
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-4">
            <div>
              <CardTitle className="text-2xl font-bold">Welcome, {userData.name}</CardTitle>
              <p className="text-muted-foreground">Stay safe and connected</p>
            </div>
            <div className="flex items-center gap-2">
              <Badge variant="secondary" className="bg-success/10 text-success border-success/20">
                Profile Active
              </Badge>
              <Button
                onClick={onLogout}
                variant="outline"
                size="sm"
                className="ml-2"
              >
                Logout
              </Button>
            </div>
          </CardHeader>
        </Card>

        {/* Emergency SOS Button - Always Visible */}
        <Card className="shadow-xl border-emergency/20">
          <CardContent className="p-6">
            <Button
              onClick={onEmergencySOS}
              size="lg"
              className="w-full h-16 text-xl bg-gradient-to-r from-emergency to-emergency-glow hover:from-emergency-glow hover:to-emergency text-emergency-foreground shadow-lg hover:shadow-xl transition-all duration-200"
            >
              🚨 Emergency SOS - Send Location & Alert Contacts
            </Button>
          </CardContent>
        </Card>

        {/* Main Content Grid */}
        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
          {/* Map Section */}
          <div className="lg:col-span-2">
            <Card className="shadow-lg h-full">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  📍 Your Current Location
                  {isLoadingLocation && (
                    <Badge variant="secondary">Loading...</Badge>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent>
                {location ? (
                  <div className="relative">
                    <iframe
                      title="Your Location Map"
                      width="100%"
                      height="400"
                      className="rounded-lg border"
                      src={mapUrl}
                      loading="lazy"
                    />
                    <div className="absolute bottom-2 left-2 bg-card/90 backdrop-blur-sm p-2 rounded text-xs">
                      Lat: {location.latitude.toFixed(4)}, Lng: {location.longitude.toFixed(4)}
                    </div>
                  </div>
                ) : (
                  <div className="h-[400px] bg-muted rounded-lg flex items-center justify-center">
                    <div className="text-center">
                      <div className="text-4xl mb-2">📍</div>
                      <p className="text-muted-foreground">
                        {isLoadingLocation ? "Getting your location..." : "Location unavailable"}
                      </p>
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>

          {/* Safe Places Section */}
          <div className="space-y-6">
            {/* Nearby Hotels */}
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  🏨 Nearby Hotels
                  {isLoadingPlaces && (
                    <Badge variant="secondary" className="text-xs">Loading...</Badge>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {places.hotels.length > 0 ? (
                    places.hotels.slice(0, 10).map((hotel, i) => (
                      <div key={i} className="flex items-start gap-2 p-2 bg-accent/50 rounded-lg">
                        <div className="text-xs text-primary font-medium">#{i + 1}</div>
                        <div>
                          <p className="font-medium text-sm">
                            {hotel.tags.name || "Unnamed Hotel"}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Safe accommodation nearby
                          </p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-4 text-muted-foreground">
                      <div className="text-2xl mb-2">🏨</div>
                      <p className="text-sm">
                        {isLoadingPlaces ? "Searching for hotels..." : "No hotels found nearby"}
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>

            {/* Nearby Police Stations */}
            <Card className="shadow-lg">
              <CardHeader>
                <CardTitle className="flex items-center gap-2 text-lg">
                  👮 Police Stations
                  {isLoadingPlaces && (
                    <Badge variant="secondary" className="text-xs">Loading...</Badge>
                  )}
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-2 max-h-48 overflow-y-auto">
                  {places.police.length > 0 ? (
                    places.police.slice(0, 10).map((station, i) => (
                      <div key={i} className="flex items-start gap-2 p-2 bg-accent/50 rounded-lg">
                        <div className="text-xs text-primary font-medium">#{i + 1}</div>
                        <div>
                          <p className="font-medium text-sm">
                            {station.tags.name || "Police Station"}
                          </p>
                          <p className="text-xs text-muted-foreground">
                            Emergency assistance available
                          </p>
                        </div>
                      </div>
                    ))
                  ) : (
                    <div className="text-center py-4 text-muted-foreground">
                      <div className="text-2xl mb-2">👮</div>
                      <p className="text-sm">
                        {isLoadingPlaces ? "Searching for police stations..." : "No stations found nearby"}
                      </p>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          </div>
        </div>

        {/* Emergency Contacts */}
        <Card className="shadow-lg">
          <CardHeader>
            <CardTitle>Your Emergency Contacts</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
              {userData.contacts
                .filter(contact => contact.phone && contact.relation)
                .map((contact, i) => (
                  <div key={i} className="p-4 bg-accent/30 rounded-lg border">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 bg-primary/10 rounded-full flex items-center justify-center">
                        <span className="text-sm font-medium text-primary">
                          {contact.relation.charAt(0).toUpperCase()}
                        </span>
                      </div>
                      <div>
                        <p className="font-medium capitalize">{contact.relation}</p>
                        <p className="text-sm text-muted-foreground">{contact.phone}</p>
                      </div>
                    </div>
                  </div>
                ))}
            </div>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}