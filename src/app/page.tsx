'use client';

import { useState, useTransition, ChangeEvent, useRef } from 'react';
import Image from 'next/image';
import {
  Card,
  CardContent,
  CardDescription,
  CardFooter,
  CardHeader,
  CardTitle,
} from '@/components/ui/card';
import { Button } from '@/components/ui/button';
import { Textarea } from '@/components/ui/textarea';
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from '@/components/ui/select';
import { Label } from '@/components/ui/label';
import { Skeleton } from '@/components/ui/skeleton';
import { PlaceHolderImages } from '@/lib/placeholder-images';
import { Logo } from '@/components/icons';
import { generatePoemAction } from './actions';
import type { PoemStyle } from '@/ai/flows/select-poem-style';
import { useToast } from '@/hooks/use-toast';
import { Copy, Share2, UploadCloud } from 'lucide-react';

const defaultImage = PlaceHolderImages[0];

export default function Home() {
  const [isPending, startTransition] = useTransition();
  const [imageUrl, setImageUrl] = useState<string | null>(defaultImage.imageUrl);
  const [poem, setPoem] = useState<string | null>(null);
  const [poemStyle, setPoemStyle] = useState<PoemStyle>('haiku');
  const fileInputRef = useRef<HTMLInputElement>(null);
  const { toast } = useToast();

  const handleFileChange = (event: ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file) {
      const reader = new FileReader();
      reader.onload = (e) => {
        const result = e.target?.result;
        if (typeof result === 'string') {
          setImageUrl(result);
          setPoem(null);
        }
      };
      reader.readAsDataURL(file);
    }
  };

  const handleGenerate = () => {
    if (!imageUrl) {
      toast({
        title: 'No Image Selected',
        description: 'Please upload an image to generate a poem.',
        variant: 'destructive',
      });
      return;
    }
    startTransition(async () => {
      const result = await generatePoemAction(imageUrl, poemStyle);
      if (result.success) {
        setPoem(result.poem);
      } else {
        toast({
          title: 'Error Generating Poem',
          description: result.error,
          variant: 'destructive',
        });
      }
    });
  };

  const handleCopy = () => {
    if (poem) {
      navigator.clipboard.writeText(poem);
      toast({ title: 'Poem copied to clipboard!' });
    }
  };

  const handleShare = () => {
    if (navigator.share && poem) {
      navigator.share({
        title: 'A Poem by Photo Poet',
        text: poem,
      }).catch((error) => console.log('Error sharing', error));
    } else if (poem) {
      handleCopy();
    }
  };

  return (
    <div className="flex flex-col min-h-screen">
      <header className="py-8 px-4">
        <div className="max-w-6xl mx-auto flex items-center gap-4">
          <Logo className="h-12 w-12 text-primary" />
          <div>
            <h1 className="text-4xl font-headline tracking-tight">Photo Poet</h1>
            <p className="text-muted-foreground font-body">Generate beautiful poems from your photos.</p>
          </div>
        </div>
      </header>
      <main className="flex-1 p-4 md:p-8">
        <div className="max-w-6xl mx-auto grid md:grid-cols-2 gap-8 items-start">
          <div className="space-y-8">
            <Card>
              <CardHeader>
                <CardTitle className="font-headline">Your Photo</CardTitle>
                <CardDescription>Upload a photo to inspire a poem.</CardDescription>
              </CardHeader>
              <CardContent>
                <div
                  className="relative aspect-video w-full border-2 border-dashed border-muted-foreground/30 rounded-lg flex items-center justify-center cursor-pointer hover:border-primary transition-colors duration-300 bg-secondary/50"
                  onClick={() => fileInputRef.current?.click()}
                >
                  {imageUrl ? (
                    <Image
                      src={imageUrl}
                      alt="Uploaded preview"
                      fill
                      className="object-cover rounded-md"
                      data-ai-hint={defaultImage.id === '1' ? defaultImage.imageHint : 'user uploaded'}
                    />
                  ) : (
                    <div className="text-center text-muted-foreground p-8">
                      <UploadCloud className="mx-auto h-12 w-12" />
                      <p className="mt-4 font-semibold">Click or drag to upload an image</p>
                      <p className="text-sm">PNG, JPG, WEBP up to 10MB</p>
                    </div>
                  )}
                  <input
                    type="file"
                    ref={fileInputRef}
                    onChange={handleFileChange}
                    className="hidden"
                    accept="image/png, image/jpeg, image/webp"
                  />
                </div>
              </CardContent>
              <CardFooter className="flex flex-col sm:flex-row items-center gap-4">
                <div className="grid w-full sm:w-auto flex-1 gap-1.5">
                  <Label htmlFor="poem-style">Poetic Style</Label>
                  <Select value={poemStyle} onValueChange={(value) => setPoemStyle(value as PoemStyle)}>
                    <SelectTrigger id="poem-style" className="w-full">
                      <SelectValue placeholder="Select a style" />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="haiku">Haiku</SelectItem>
                      <SelectItem value="sonnet">Sonnet</SelectItem>
                      <SelectItem value="free verse">Free Verse</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <Button onClick={handleGenerate} disabled={isPending || !imageUrl} className="w-full sm:w-auto mt-6">
                  {isPending ? 'Generating...' : 'Generate Poem'}
                </Button>
              </CardFooter>
            </Card>
          </div>

          <div className="sticky top-8">
            <Card className="min-h-[400px]">
              <CardHeader className="flex flex-row justify-between items-start">
                <div>
                  <CardTitle className="font-headline">Generated Poem</CardTitle>
                  <CardDescription>Edit, copy, or share your new poem.</CardDescription>
                </div>
                <div className="flex items-center gap-2">
                  <Button variant="ghost" size="icon" onClick={handleCopy} disabled={!poem}>
                    <Copy className="h-4 w-4" />
                    <span className="sr-only">Copy poem</span>
                  </Button>
                  <Button variant="ghost" size="icon" onClick={handleShare} disabled={!poem}>
                    <Share2 className="h-4 w-4" />
                    <span className="sr-only">Share poem</span>
                  </Button>
                </div>
              </CardHeader>
              <CardContent>
                {isPending ? (
                  <div className="space-y-2">
                    <Skeleton className="h-4 w-4/5" />
                    <Skeleton className="h-4 w-full" />
                    <Skeleton className="h-4 w-3/4" />
                    <Skeleton className="h-4 w-4/5" />
                  </div>
                ) : poem ? (
                  <Textarea
                    value={poem}
                    onChange={(e) => setPoem(e.target.value)}
                    className="min-h-[250px] text-base font-body leading-relaxed bg-transparent border-0 focus-visible:ring-0 focus-visible:ring-offset-0"
                    placeholder="Your poem will appear here..."
                  />
                ) : (
                  <div className="flex flex-col items-center justify-center text-center text-muted-foreground h-48">
                    <p className="font-headline text-lg">"The world is but a canvas to our imagination."</p>
                    <p className="text-sm">- Henry David Thoreau</p>
                  </div>
                )}
              </CardContent>
            </Card>
          </div>
        </div>
      </main>
    </div>
  );
}
