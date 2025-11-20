import { useEffect, useState, useRef } from "react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Search, MapPin, TrendingUp, AlertTriangle, Activity } from "lucide-react";
import type { DisasterEvent } from "@/types";
import { mockDisasters } from "@/lib/mockData";
import { storage } from "@/lib/storage";
import { disasterLabels, severityColors, formatTimestamp } from "@/lib/disasterUtils";
import { DisasterCard } from "@/components/disaster/DisasterCard";

export default function Home() {
  const [disasters, setDisasters] = useState<DisasterEvent[]>([]);
  const [searchQuery, setSearchQuery] = useState("");
  const [selectedDisaster, setSelectedDisaster] = useState<DisasterEvent | null>(null);
  const mapRef = useRef<HTMLDivElement>(null);
  const googleMapRef = useRef<google.maps.Map | null>(null);
  const markersRef = useRef<google.maps.Marker[]>([]);

  useEffect(() => {
    const storedDisasters = storage.getDisasters();
    if (storedDisasters.length === 0) {
      storage.setDisasters(mockDisasters);
      setDisasters(mockDisasters);
    } else {
      setDisasters(storedDisasters);
    }
  }, []);

  useEffect(() => {
    if (!mapRef.current || typeof google === 'undefined') return;

    if (!googleMapRef.current) {
      googleMapRef.current = new google.maps.Map(mapRef.current, {
        center: { lat: 20, lng: 0 },
        zoom: 2,
        styles: [
          {
            featureType: "all",
            elementType: "geometry",
            stylers: [{ color: "#0A1929" }]
          },
          {
            featureType: "all",
            elementType: "labels.text.fill",
            stylers: [{ color: "#00D9FF" }]
          },
          {
            featureType: "all",
            elementType: "labels.text.stroke",
            stylers: [{ color: "#0A1929" }]
          },
          {
            featureType: "water",
            elementType: "geometry",
            stylers: [{ color: "#0D2538" }]
          }
        ],
        mapTypeControl: true,
        mapTypeControlOptions: {
          mapTypeIds: ['roadmap', 'satellite', 'hybrid', 'terrain']
        }
      });
    }

    markersRef.current.forEach(marker => marker.setMap(null));
    markersRef.current = [];

    disasters.forEach(disaster => {
      const marker = new google.maps.Marker({
        position: { lat: disaster.location.lat, lng: disaster.location.lng },
        map: googleMapRef.current,
        title: disaster.title,
        icon: {
          path: google.maps.SymbolPath.CIRCLE,
          scale: 10,
          fillColor: severityColors[disaster.severity],
          fillOpacity: 0.8,
          strokeColor: '#ffffff',
          strokeWeight: 2,
        }
      });

      const infoWindow = new google.maps.InfoWindow({
        content: `
          <div style="color: #000; padding: 8px; max-width: 250px;">
            <h3 style="font-weight: bold; margin-bottom: 4px;">${disaster.title}</h3>
            <p style="font-size: 12px; margin-bottom: 4px;">${disaster.description}</p>
            <p style="font-size: 11px; color: #666;">${disaster.location.address}</p>
            <p style="font-size: 11px; color: #666;">${formatTimestamp(disaster.timestamp)}</p>
          </div>
        `
      });

      marker.addListener('click', () => {
        infoWindow.open(googleMapRef.current, marker);
        setSelectedDisaster(disaster);
      });

      markersRef.current.push(marker);
    });
  }, [disasters]);

  const filteredDisasters = disasters.filter(d =>
    d.title.toLowerCase().includes(searchQuery.toLowerCase()) ||
    d.location.address.toLowerCase().includes(searchQuery.toLowerCase())
  );

  const stats = {
    total: disasters.length,
    active: disasters.filter(d => d.status === 'active').length,
    critical: disasters.filter(d => d.severity === 'critical').length,
    monitoring: disasters.filter(d => d.status === 'monitoring').length,
  };

  return (
    <div className="min-h-screen">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8">
        <div className="mb-8">
          <h1 className="text-4xl font-bold gradient-text mb-2">
            Global Disaster Monitoring
          </h1>
          <p className="text-muted-foreground">
            Real-time tracking and AI-powered predictions for natural disasters worldwide
          </p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-4 gap-4 mb-8">
          <Card className="glass-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <Activity className="h-4 w-4 text-primary" />
                Total Events
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-foreground">{stats.total}</div>
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <AlertTriangle className="h-4 w-4 text-destructive" />
                Active Disasters
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold text-destructive">{stats.active}</div>
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <TrendingUp className="h-4 w-4" style={{ color: severityColors.critical }} />
                Critical Level
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold" style={{ color: severityColors.critical }}>
                {stats.critical}
              </div>
            </CardContent>
          </Card>

          <Card className="glass-card">
            <CardHeader className="pb-2">
              <CardTitle className="text-sm font-medium text-muted-foreground flex items-center gap-2">
                <MapPin className="h-4 w-4" style={{ color: severityColors.moderate }} />
                Monitoring
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="text-3xl font-bold" style={{ color: severityColors.moderate }}>
                {stats.monitoring}
              </div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 xl:grid-cols-3 gap-6">
          <div className="xl:col-span-2 space-y-6">
            <Card className="glass-card">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <MapPin className="h-5 w-5 text-primary" />
                  Live Disaster Map
                </CardTitle>
              </CardHeader>
              <CardContent>
                <div 
                  ref={mapRef} 
                  className="w-full h-[500px] rounded-lg border border-border"
                  style={{ background: '#0A1929' }}
                />
                <div className="mt-4 flex flex-wrap gap-2">
                  {Object.entries(disasterLabels).map(([type, label]) => (
                    <Badge key={type} variant="outline" className="text-xs">
                      {label}
                    </Badge>
                  ))}
                </div>
              </CardContent>
            </Card>
          </div>

          <div className="space-y-6">
            <Card className="glass-card">
              <CardHeader>
                <CardTitle>Recent Disasters</CardTitle>
                <div className="relative mt-2">
                  <Search className="absolute left-3 top-1/2 transform -translate-y-1/2 h-4 w-4 text-muted-foreground" />
                  <Input
                    placeholder="Search disasters..."
                    value={searchQuery}
                    onChange={(e) => setSearchQuery(e.target.value)}
                    className="pl-10"
                  />
                </div>
              </CardHeader>
              <CardContent className="space-y-3 max-h-[600px] overflow-y-auto">
                {filteredDisasters.slice(0, 10).map(disaster => (
                  <div
                    key={disaster.id}
                    className={`p-3 rounded-lg border transition-smooth cursor-pointer ${
                      selectedDisaster?.id === disaster.id
                        ? 'border-primary bg-primary/10'
                        : 'border-border hover:border-primary/50'
                    }`}
                    onClick={() => {
                      setSelectedDisaster(disaster);
                      if (googleMapRef.current) {
                        googleMapRef.current.panTo({
                          lat: disaster.location.lat,
                          lng: disaster.location.lng
                        });
                        googleMapRef.current.setZoom(8);
                      }
                    }}
                  >
                    <div className="flex items-start justify-between gap-2 mb-2">
                      <Badge 
                        variant="outline" 
                        className="text-xs"
                        style={{ 
                          borderColor: severityColors[disaster.severity],
                          color: severityColors[disaster.severity]
                        }}
                      >
                        {disasterLabels[disaster.type]}
                      </Badge>
                      <span className="text-xs text-muted-foreground">
                        {formatTimestamp(disaster.timestamp)}
                      </span>
                    </div>
                    <h4 className="font-semibold text-sm mb-1">{disaster.title}</h4>
                    <p className="text-xs text-muted-foreground">{disaster.location.address}</p>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    </div>
  );
}
