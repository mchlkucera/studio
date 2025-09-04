"use client";

import { useState, useEffect } from 'react';
import Image from 'next/image';
import { Button } from '@/components/ui/button';
import { Card, CardContent } from '@/components/ui/card';
import { PawPrint, Loader2, Clock } from 'lucide-react';
import { useToast } from '@/hooks/use-toast';
import { db } from '@/lib/firebase';
import { collection, addDoc, query, orderBy, onSnapshot, Timestamp } from 'firebase/firestore';
import { formatDistanceToNow } from 'date-fns';

interface DogImage {
  id: string;
  imageUrl: string;
  createdAt: Date;
}

export default function Home() {
  const [imageUrl, setImageUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [imageKey, setImageKey] = useState(0);
  const [history, setHistory] = useState<DogImage[]>([]);
  const { toast } = useToast();

  const fetchDogImage = async () => {
    setIsLoading(true);

    try {
      const response = await fetch('https://dog.ceo/api/breeds/image/random');
      if (!response.ok) {
        throw new Error(`HTTP error! status: ${response.status}`);
      }
      const data = await response.json();

      if (data.status === 'success') {
        const newImageUrl = data.message;
        const newImage = {
          imageUrl: newImageUrl,
          createdAt: Timestamp.now().toDate(),
        };
        await addDoc(collection(db, 'dogs'), newImage);

        const img = new window.Image();
        img.src = newImageUrl;
        img.onload = () => {
          setImageUrl(newImageUrl);
          setImageKey(prevKey => prevKey + 1);
          setIsLoading(false);
        };
        img.onerror = () => {
          throw new Error('Image preload failed.');
        };
      } else {
        throw new Error('API did not return success status.');
      }
    } catch (error) {
      console.error('Error fetching dog image:', error);
      toast({
        variant: "destructive",
        title: "Oh no! Something went wrong.",
        description: "We couldn't fetch a new dog picture. Please try again.",
      });
      setIsLoading(false);
    }
  };

  useEffect(() => {
    const q = query(collection(db, 'dogs'), orderBy('createdAt', 'desc'));
    const unsubscribe = onSnapshot(q, (querySnapshot) => {
      const newHistory: DogImage[] = [];
      let first = true;
      querySnapshot.forEach((doc) => {
        const data = doc.data();
        if (first) {
            if(!imageUrl) {
                setImageUrl(data.imageUrl);
            }
            first = false;
        }
        newHistory.push({
          id: doc.id,
          imageUrl: data.imageUrl,
          createdAt: data.createdAt.toDate(),
        });
      });
      setHistory(newHistory.slice(1));
      if (imageUrl || newHistory.length > 0) {
        setIsLoading(false);
      } else {
        fetchDogImage();
      }
    });

    return () => unsubscribe();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  return (
    <main className="flex min-h-screen flex-col items-center bg-background p-4 sm:p-8 font-body">
      <div className="flex w-full max-w-md flex-col items-center space-y-6 text-center">
        <header className="space-y-2">
            <h1 className="font-headline text-4xl font-bold tracking-tight text-primary sm:text-5xl md:text-6xl">
            Woof Randomizer
            </h1>
            <p className="text-muted-foreground max-w-sm mx-auto">
            Click the button below to discover your next furry friend with a random dog picture!
            </p>
        </header>
        
        <Card className="w-full overflow-hidden rounded-2xl border-2 border-primary/10 bg-card shadow-lg">
          <CardContent className="p-2">
            <div className="aspect-square relative w-full bg-muted/50 rounded-lg">
              {(isLoading) ? (
                <div className="flex h-full w-full items-center justify-center">
                  <Loader2 className="h-12 w-12 animate-spin text-primary" />
                </div>
              ) : imageUrl && (
                <Image
                  key={imageKey}
                  src={imageUrl}
                  alt="A random dog"
                  fill
                  sizes="(max-width: 512px) 100vw, 512px"
                  className="object-cover rounded-lg animate-in fade-in duration-700"
                  data-ai-hint="dog"
                />
              )}
            </div>
          </CardContent>
        </Card>

        <Button 
          onClick={fetchDogImage} 
          disabled={isLoading} 
          size="lg"
          className="w-full sm:w-auto px-10 py-7 text-lg font-bold bg-primary text-primary-foreground hover:bg-accent hover:text-primary shadow-md transition-all duration-200 ease-in-out transform hover:scale-105 active:scale-100"
        >
          {isLoading ? (
            <Loader2 className="mr-2 h-5 w-5 animate-spin" />
          ) : (
            <PawPrint className="mr-2 h-5 w-5" />
          )}
          {isLoading ? 'Fetching a friend...' : 'New Woof!'}
        </Button>
      </div>

      {history.length > 0 && (
        <div className="mt-12 w-full max-w-4xl">
          <h2 className="text-2xl font-bold text-primary mb-4 text-center">Previous Pups</h2>
          <div className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 lg:grid-cols-4 gap-4">
            {history.map((dog) => (
              <Card key={dog.id} className="overflow-hidden rounded-lg shadow-md">
                <CardContent className="p-2">
                  <div className="aspect-square relative w-full">
                    <Image
                      src={dog.imageUrl}
                      alt="A previously generated dog"
                      fill
                      sizes="(max-width: 768px) 50vw, (max-width: 1024px) 33vw, 25vw"
                      className="object-cover rounded-md"
                      data-ai-hint="dog"
                    />
                  </div>
                  <div className="p-2 text-sm text-muted-foreground flex items-center justify-center">
                    <Clock className="h-4 w-4 mr-1.5" />
                    <span>{formatDistanceToNow(dog.createdAt, { addSuffix: true })}</span>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        </div>
      )}
    </main>
  );
}
