import { Suspense, useState } from 'react';
import { FormProvider, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { useToast } from '@/hooks/use-toast';
import { useSearchParams, useRouter } from 'next/navigation';
import {
  analyzeImagesAction,
  draftGenerationAction,
} from '@/app/actions';
import { ArrowRight, Loader2 } from 'lucide-react';

// UI Components
import { Button } from '@/components/ui/button';
import ImageUploader from '@/components/image-uploader';
import ItemDetailsFields from '@/components/item-details-fields';
import ListingDraft from '@/components/listing-draft';
import { Tabs, TabsContent, TabsList, TabsTrigger } from '@/components/ui/tabs';
import { listingFormSchema, type ListingFormValues } from '@/app/schema';
import ImagePreview from '@/components/image-preview';

function BlueListerContent() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const activeTab = searchParams.get('tab') || 'upload';
  const { toast } = useToast();

  const setActiveTab = (tab: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set('tab', tab);
    router.push(`/new-listing?${params.toString()}`);
  };

  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [isDrafting, setIsDrafting] = useState(false);

  const form = useForm<ListingFormValues>({
    resolver: zodResolver(listingFormSchema),
    defaultValues: {
      images: [],
      brand: '',
      model: '',
      size: '',
      style: '',
      color: '',
      gender: '',
      condition: 'Used',
      description: '',
      title: '',
    },
  });

  const images = form.watch('images');

  const handleImageUpload = (newImages: string[]) => {
    const currentImages = form.getValues('images');
    form.setValue('images', [...currentImages, ...newImages]);
  };

  const handleImageRemove = (index: number) => {
    const currentImages = form.getValues('images');
    form.setValue('images', currentImages.filter((_, i) => i !== index));
  };

  const handleAnalyze = async () => {
    const url = form.getValues('lensUrl');
    if (!url) {
      toast({ variant: 'destructive', title: 'Missing URL', description: 'Please paste the Google Lens URL first.' });
      return;
    }
    setIsAnalyzing(true);
    try {
      const result = await analyzeImagesAction({ lensUrl: url });
      form.reset({ ...form.getValues(), ...result });
      toast({ title: 'Details Extracted!' });
    } catch (error) {
      toast({ variant: 'destructive', title: 'Extraction Failed' });
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleDraftGeneration = async () => {
    const values = form.getValues();
    setIsDrafting(true);
    try {
      const result = await draftGenerationAction(values);
      form.setValue('title', result.title);
      form.setValue('description', result.description);
      toast({ title: 'Listing Draft Ready!' });
    } catch (error) {
      toast({ variant: 'destructive', title: 'Drafting Failed' });
    } finally {
      setIsDrafting(false);
    }
  };

  return (
     <main className="container mx-auto p-4 md:p-8">
      <header className="mb-8 text-center">
        <h1 className="text-4xl font-bold font-headline text-primary">Project BLUE</h1>
        <p className="text-muted-foreground mt-2">Fast Item Identification via Google Lens URL Scrape.</p>
      </header>
      <FormProvider {...form}>
         <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full space-y-8">
            <TabsList className="grid w-full grid-cols-3 h-auto p-1 bg-muted rounded-lg">
              <TabsTrigger value="upload">1. Upload</TabsTrigger>
              <TabsTrigger value="details">2. Details</TabsTrigger>
              <TabsTrigger value="listing">3. Final Listing</TabsTrigger>
            </TabsList>

            <TabsContent value="upload">
                <ImageUploader
                    images={images}
                    onImageUpload={handleImageUpload}
                    onImageRemove={handleImageRemove}
                    onClear={() => form.reset()}
                    onAnalyze={() => setActiveTab('details')}
                    isLoading={false}
                />
            </TabsContent>
            
            <TabsContent value="details">
                 <div className="space-y-8">
                    <ImagePreview images={images} showClearButton={false} />
                    <ItemDetailsFields 
                        isAnalyzing={isAnalyzing} 
                        onUrlScrape={handleAnalyze}
                        footerActions={<Button onClick={() => { setActiveTab('listing'); handleDraftGeneration(); }}>Generate Final Listing <ArrowRight className="ml-2 h-4 w-4"/></Button>}
                    />
                </div>
            </TabsContent>

            <TabsContent value="listing">
                <div className="space-y-8">
                    <ImagePreview images={images} showClearButton={false} />
                    <ListingDraft 
                        onGenerateDraft={handleDraftGeneration} 
                        isLoading={isDrafting}
                    />
                </div>
            </TabsContent>
         </Tabs>
      </FormProvider>
    </main>
  );
}

export default function BlueListerPage() {
    return (
        <Suspense fallback={<div className="flex h-[70vh] items-center justify-center"><Loader2 className="h-12 w-12 animate-spin text-primary" /></div>}>
            <BlueListerContent />
        </Suspense>
    );
}
