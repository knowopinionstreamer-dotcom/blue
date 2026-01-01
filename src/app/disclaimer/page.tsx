'use client';

import { useState, useEffect } from 'react';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import { useToast } from '@/hooks/use-toast';
import { Save, CheckCircle } from 'lucide-react';

export default function DisclaimerPage() {
  const [disclaimer, setDisclaimer] = useState('');
  const { toast } = useToast();

  useEffect(() => {
    const saved = localStorage.getItem('blue_disclaimer');
    if (saved) setDisclaimer(saved);
  }, []);

  const handleSave = () => {
    localStorage.setItem('blue_disclaimer', disclaimer);
    toast({ title: 'Disclaimer Saved!', description: 'Your new disclaimer will be used for future listings.' });
  };

  return (
    <div className="max-w-2xl mx-auto space-y-8">
      <header className="text-center">
        <h1 className="text-3xl font-bold font-headline text-primary">Global Disclaimer Settings</h1>
        <p className="text-muted-foreground mt-2">Manage the text that appears at the bottom of every listing description.</p>
      </header>

      <Card>
        <CardHeader>
          <CardTitle>Business Disclaimer</CardTitle>
          <CardDescription>Enter your return policy, shipping times, or smoke-free/pet-free home notes here.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4">
          <Textarea 
            value={disclaimer}
            onChange={(e) => setDisclaimer(e.target.value)}
            placeholder="e.g. All items come from a smoke-free home..."
            className="min-h-[300px] text-base"
          />
          <Button onClick={handleSave} className="w-full" size="lg">
            <Save className="mr-2 h-5 w-5" /> Save Disclaimer
          </Button>
        </CardContent>
      </Card>

      <div className="bg-secondary/20 border rounded-lg p-4 flex gap-3">
        <CheckCircle className="h-5 w-5 text-primary shrink-0 mt-0.5" />
        <p className="text-sm text-muted-foreground">
          <strong>Tip:</strong> Keep it professional and clear. Buyers appreciate knowing about your environment and shipping policies.
        </p>
      </div>
    </div>
  );
}
