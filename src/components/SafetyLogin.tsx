import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Label } from "@/components/ui/label";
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

interface SafetyLoginProps {
  onLogin: (userData: UserData) => void;
  onEmergencySOS: () => void;
}

export function SafetyLogin({ onLogin, onEmergencySOS }: SafetyLoginProps) {
  const [showForm, setShowForm] = useState(false);
  const [formData, setFormData] = useState<UserData>({
    name: "",
    phone: "",
    age: "",
    breadcrumb: "",
    contacts: Array(5).fill({ relation: "", phone: "" })
  });
  const { toast } = useToast();

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleContactChange = (index: number, field: keyof EmergencyContact, value: string) => {
    const updatedContacts = [...formData.contacts];
    updatedContacts[index] = { ...updatedContacts[index], [field]: value };
    setFormData({ ...formData, contacts: updatedContacts });
  };

  const handleLogin = (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!formData.name || !formData.phone || !formData.age || !formData.breadcrumb) {
      toast({
        title: "Missing Information",
        description: "All fields are required to ensure your safety.",
        variant: "destructive"
      });
      return;
    }
    
    if (!formData.contacts[0].phone || !formData.contacts[1].phone) {
      toast({
        title: "Emergency Contacts Required",
        description: "At least 2 emergency contacts are needed for your safety.",
        variant: "destructive"
      });
      return;
    }
    
    toast({
      title: "Welcome!",
      description: "Your safety profile has been set up successfully.",
    });
    
    onLogin(formData);
  };

  if (!showForm) {
    return (
      <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-accent to-secondary p-4">
        <Card className="w-full max-w-md shadow-2xl">
          <CardHeader className="text-center space-y-2">
            <div className="mx-auto w-16 h-16 bg-gradient-to-br from-primary to-primary-glow rounded-full flex items-center justify-center mb-4">
              <span className="text-2xl">🛡️</span>
            </div>
            <CardTitle className="text-2xl font-bold bg-gradient-to-r from-primary to-primary-glow bg-clip-text text-transparent">
              Women Safety Portal
            </CardTitle>
            <p className="text-muted-foreground">Your safety is our priority</p>
          </CardHeader>
          <CardContent className="space-y-4">
            <Button
              onClick={() => setShowForm(true)}
              className="w-full bg-gradient-to-r from-primary to-primary-glow hover:from-primary-glow hover:to-primary text-primary-foreground"
              size="lg"
            >
              Set Up Safety Profile
            </Button>
            
            <div className="relative">
              <div className="absolute inset-0 flex items-center">
                <span className="w-full border-t" />
              </div>
              <div className="relative flex justify-center text-xs uppercase">
                <span className="bg-card px-2 text-muted-foreground">Emergency</span>
              </div>
            </div>
            
            <Button
              onClick={onEmergencySOS}
              variant="emergency"
              size="lg"
              className="w-full bg-gradient-to-r from-emergency to-emergency-glow hover:from-emergency-glow hover:to-emergency text-emergency-foreground shadow-lg"
            >
              🚨 Emergency SOS
            </Button>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="flex items-center justify-center min-h-screen bg-gradient-to-br from-accent to-secondary p-4">
      <Card className="w-full max-w-2xl shadow-2xl">
        <CardHeader>
          <CardTitle className="text-center text-xl font-bold">Safety Profile Setup</CardTitle>
          <p className="text-center text-muted-foreground">Help us keep you safe with your information</p>
        </CardHeader>
        <CardContent>
          <form onSubmit={handleLogin} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="name">Full Name *</Label>
                <Input
                  id="name"
                  name="name"
                  placeholder="Enter your full name"
                  value={formData.name}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="phone">Phone Number *</Label>
                <Input
                  id="phone"
                  name="phone"
                  type="tel"
                  placeholder="Your phone number"
                  value={formData.phone}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="age">Age *</Label>
                <Input
                  id="age"
                  name="age"
                  type="number"
                  placeholder="Your age"
                  value={formData.age}
                  onChange={handleChange}
                  required
                />
              </div>
              <div className="space-y-2">
                <Label htmlFor="breadcrumb">Safety Code *</Label>
                <Input
                  id="breadcrumb"
                  name="breadcrumb"
                  placeholder="A code word for emergencies"
                  value={formData.breadcrumb}
                  onChange={handleChange}
                  required
                />
              </div>
            </div>

            <div className="space-y-4">
              <h3 className="font-semibold text-lg">Emergency Contacts</h3>
              <p className="text-sm text-muted-foreground">Add at least 2 emergency contacts who can help you in case of danger.</p>
              
              <div className="grid gap-3">
                {formData.contacts.map((contact, i) => (
                  <div key={i} className="grid grid-cols-1 md:grid-cols-2 gap-2">
                    <Input
                      placeholder={`Relationship ${i + 1} ${i < 2 ? '*' : ''}`}
                      value={contact.relation}
                      onChange={(e) => handleContactChange(i, "relation", e.target.value)}
                      className={i < 2 ? "border-primary/50" : ""}
                    />
                    <Input
                      type="tel"
                      placeholder={`Phone Number ${i < 2 ? '*' : ''}`}
                      value={contact.phone}
                      onChange={(e) => handleContactChange(i, "phone", e.target.value)}
                      className={i < 2 ? "border-primary/50" : ""}
                    />
                  </div>
                ))}
              </div>
            </div>

            <div className="flex gap-3 pt-4">
              <Button
                type="button"
                variant="outline"
                onClick={() => setShowForm(false)}
                className="flex-1"
              >
                Back
              </Button>
              <Button
                type="submit"
                className="flex-1 bg-gradient-to-r from-primary to-primary-glow hover:from-primary-glow hover:to-primary text-primary-foreground"
              >
                Complete Setup
              </Button>
            </div>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}