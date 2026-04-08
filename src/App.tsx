import { useState, useRef, useEffect } from 'react';
import { GoogleGenAI } from "@google/genai";
import { Camera, History, Sparkles, RefreshCw, Download, Share2, ArrowRight, ArrowLeft } from 'lucide-react';
import { motion, AnimatePresence } from 'motion/react';
import { Button } from '@/components/ui/button';
import { Card } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { ScrollArea } from '@/components/ui/scroll-area';
import { Skeleton } from '@/components/ui/skeleton';
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
  DialogDescription,
} from "@/components/ui/dialog";
import { ERAS, Era } from './types';
import { cn } from '@/lib/utils';

const ai = new GoogleGenAI({ apiKey: process.env.GEMINI_API_KEY });

export default function App() {
  const [step, setStep] = useState<'welcome' | 'capture' | 'era' | 'result'>('welcome');
  const [capturedImage, setCapturedImage] = useState<string | null>(null);
  const [selectedEra, setSelectedEra] = useState<Era | null>(null);
  const [isProcessing, setIsProcessing] = useState(false);
  const [analysis, setAnalysis] = useState<string | null>(null);
  const [resultImage, setResultImage] = useState<string | null>(null);
  
  const videoRef = useRef<HTMLVideoElement>(null);
  const canvasRef = useRef<HTMLCanvasElement>(null);
  const streamRef = useRef<MediaStream | null>(null);

  // Start camera when entering capture step
  useEffect(() => {
    if (step === 'capture') {
      startCamera();
    } else {
      stopCamera();
    }
    return () => stopCamera();
  }, [step]);

  const startCamera = async () => {
    try {
      const stream = await navigator.mediaDevices.getUserMedia({ 
        video: { facingMode: 'user', width: { ideal: 1280 }, height: { ideal: 720 } } 
      });
      if (videoRef.current) {
        videoRef.current.srcObject = stream;
      }
      streamRef.current = stream;
    } catch (err) {
      console.error("Error accessing camera:", err);
    }
  };

  const stopCamera = () => {
    if (streamRef.current) {
      streamRef.current.getTracks().forEach(track => track.stop());
      streamRef.current = null;
    }
  };

  const capturePhoto = () => {
    if (videoRef.current && canvasRef.current) {
      const video = videoRef.current;
      const canvas = canvasRef.current;
      canvas.width = video.videoWidth;
      canvas.height = video.videoHeight;
      const ctx = canvas.getContext('2d');
      if (ctx) {
        // Mirror the image for a natural selfie feel
        ctx.translate(canvas.width, 0);
        ctx.scale(-1, 1);
        ctx.drawImage(video, 0, 0, canvas.width, canvas.height);
        const dataUrl = canvas.toDataURL('image/jpeg');
        setCapturedImage(dataUrl);
        setStep('era');
      }
    }
  };

  const processTimeTravel = async () => {
    if (!capturedImage || !selectedEra) return;
    
    setIsProcessing(true);
    setStep('result');

    try {
      // 1. Analyze with Gemini
      const base64Data = capturedImage.split(',')[1];
      const response = await ai.models.generateContent({
        model: "gemini-3.1-pro-preview",
        contents: [
          {
            parts: [
              {
                inlineData: {
                  mimeType: "image/jpeg",
                  data: base64Data,
                },
              },
              {
                text: `${selectedEra.prompt} Keep the response immersive and under 150 words. Focus on their new identity and the scene around them.`,
              },
            ],
          },
        ],
      });

      setAnalysis(response.text);

      // 2. Create the composite image
      await createCompositeImage();
    } catch (err) {
      console.error("Time travel error:", err);
      setAnalysis("The temporal rift was too unstable. Please try again.");
    } finally {
      setIsProcessing(false);
    }
  };

  const createCompositeImage = async () => {
    if (!capturedImage || !selectedEra || !canvasRef.current) return;

    const canvas = canvasRef.current;
    const ctx = canvas.getContext('2d');
    if (!ctx) return;

    // Load background
    const bgImg = new Image();
    bgImg.crossOrigin = "anonymous";
    bgImg.src = selectedEra.backgroundUrl;

    // Load user face
    const faceImg = new Image();
    faceImg.src = capturedImage;

    await Promise.all([
      new Promise(resolve => bgImg.onload = resolve),
      new Promise(resolve => faceImg.onload = resolve)
    ]);

    // Draw background
    canvas.width = 1200;
    canvas.height = 800;
    ctx.drawImage(bgImg, 0, 0, canvas.width, canvas.height);

    // Draw user face with a "vignette" or "blend" effect
    // We'll try to find the face area (simplified: center-ish)
    const faceSize = 300;
    const x = canvas.width / 2 - faceSize / 2;
    const y = canvas.height / 3;

    ctx.save();
    
    // Create a circular path for the face
    ctx.beginPath();
    ctx.arc(x + faceSize / 2, y + faceSize / 2, faceSize / 2, 0, Math.PI * 2);
    ctx.closePath();
    ctx.clip();

    // Draw the face
    // We need to crop the original image to just the face area (assuming center)
    const sourceSize = Math.min(faceImg.width, faceImg.height) * 0.6;
    const sx = (faceImg.width - sourceSize) / 2;
    const sy = (faceImg.height - sourceSize) / 2;
    
    ctx.drawImage(faceImg, sx, sy, sourceSize, sourceSize, x, y, faceSize, faceSize);
    
    ctx.restore();

    // Add some "historical" filters based on era
    if (selectedEra.id === 'victorian' || selectedEra.id === 'roaring-20s') {
      ctx.fillStyle = 'rgba(139, 69, 19, 0.2)'; // Sepia-ish
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    } else if (selectedEra.id === 'ancient-egypt') {
      ctx.fillStyle = 'rgba(255, 215, 0, 0.1)'; // Golden glow
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    } else if (selectedEra.id === 'cyberpunk-future') {
      ctx.fillStyle = 'rgba(0, 255, 255, 0.1)'; // Cyan tint
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }

    // Add a border/frame
    ctx.strokeStyle = 'rgba(255,255,255,0.5)';
    ctx.lineWidth = 20;
    ctx.strokeRect(10, 10, canvas.width - 20, canvas.height - 20);

    setResultImage(canvas.toDataURL('image/jpeg'));
  };

  const reset = () => {
    setCapturedImage(null);
    setSelectedEra(null);
    setAnalysis(null);
    setResultImage(null);
    setStep('welcome');
  };

  return (
    <div className="relative min-h-screen w-full overflow-hidden bg-background text-foreground selection:bg-primary selection:text-primary-foreground">
      {/* Background Atmosphere */}
      <div className="fixed inset-0 z-0 pointer-events-none overflow-hidden">
        <div className="atmosphere absolute inset-0" />
      </div>

      <main className="relative z-10 flex flex-col items-center justify-center min-h-screen p-4 md:p-8">
        <AnimatePresence mode="wait">
          {step === 'welcome' && (
            <motion.div
              key="welcome"
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="max-w-2xl text-center space-y-8"
            >
              <div className="space-y-4">
                <motion.div
                  initial={{ scale: 0.8, opacity: 0 }}
                  animate={{ scale: 1, opacity: 1 }}
                  transition={{ delay: 0.2 }}
                  className="inline-flex items-center justify-center w-20 h-20 rounded-full bg-primary/10 border border-primary/20 mb-4"
                >
                  <History className="w-10 h-10 text-primary" />
                </motion.div>
                <h1 className="text-6xl md:text-8xl font-serif font-light tracking-tight leading-none">
                  Chronos <span className="italic">Booth</span>
                </h1>
                <p className="text-xl text-muted-foreground font-light max-w-lg mx-auto">
                  Step into the temporal rift. Capture your essence and witness your life in another era.
                </p>
              </div>

              <Button 
                size="lg" 
                onClick={() => setStep('capture')}
                className="rounded-full px-8 h-14 text-lg font-medium group"
              >
                Begin Journey
                <ArrowRight className="ml-2 w-5 h-5 group-hover:translate-x-1 transition-transform" />
              </Button>
            </motion.div>
          )}

          {step === 'capture' && (
            <motion.div
              key="capture"
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              exit={{ opacity: 0, scale: 1.05 }}
              className="w-full max-w-4xl space-y-6"
            >
              <div className="flex items-center justify-between">
                <Button variant="ghost" onClick={() => setStep('welcome')} className="text-muted-foreground hover:text-foreground">
                  <ArrowLeft className="mr-2 w-4 h-4" /> Back
                </Button>
                <Badge variant="outline" className="font-mono uppercase tracking-widest px-3 py-1">
                  Temporal Capture
                </Badge>
              </div>

              <div className="relative aspect-video rounded-3xl overflow-hidden border border-white/10 shadow-2xl bg-black">
                <video 
                  ref={videoRef} 
                  autoPlay 
                  playsInline 
                  muted 
                  className="w-full h-full object-cover scale-x-[-1]"
                />
                <div className="absolute inset-0 pointer-events-none border-[40px] border-black/20" />
                
                {/* Viewfinder elements */}
                <div className="absolute top-8 left-8 w-8 h-8 border-t-2 border-l-2 border-white/50" />
                <div className="absolute top-8 right-8 w-8 h-8 border-t-2 border-r-2 border-white/50" />
                <div className="absolute bottom-8 left-8 w-8 h-8 border-b-2 border-l-2 border-white/50" />
                <div className="absolute bottom-8 right-8 w-8 h-8 border-b-2 border-r-2 border-white/50" />
                
                <div className="absolute inset-0 flex items-center justify-center">
                  <div className="w-64 h-80 rounded-[100px] border-2 border-dashed border-white/30" />
                </div>

                <div className="absolute bottom-8 left-1/2 -translate-x-1/2">
                  <Button 
                    size="icon" 
                    onClick={capturePhoto}
                    className="w-20 h-20 rounded-full bg-white hover:bg-white/90 text-black shadow-xl scale-100 hover:scale-105 active:scale-95 transition-all"
                  >
                    <Camera className="w-8 h-8" />
                  </Button>
                </div>
              </div>
              <p className="text-center text-muted-foreground font-light italic">
                Align your face within the temporal marker.
              </p>
            </motion.div>
          )}

          {step === 'era' && (
            <motion.div
              key="era"
              initial={{ opacity: 0, x: 20 }}
              animate={{ opacity: 1, x: 0 }}
              exit={{ opacity: 0, x: -20 }}
              className="w-full max-w-6xl space-y-8"
            >
              <div className="text-center space-y-2">
                <h2 className="text-4xl font-serif italic">Choose Your Destination</h2>
                <p className="text-muted-foreground">Where shall the winds of time take you?</p>
              </div>

              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
                {ERAS.map((era) => (
                  <motion.div
                    key={era.id}
                    whileHover={{ y: -5 }}
                    whileTap={{ scale: 0.98 }}
                  >
                    <Card 
                      className={cn(
                        "group relative overflow-hidden cursor-pointer border-white/10 bg-white/5 hover:bg-white/10 transition-all h-full",
                        selectedEra?.id === era.id && "ring-2 ring-primary border-transparent"
                      )}
                      onClick={() => setSelectedEra(era)}
                    >
                      <div className="aspect-[16/10] overflow-hidden">
                        <img 
                          src={era.backgroundUrl} 
                          alt={era.name} 
                          className="w-full h-full object-cover grayscale group-hover:grayscale-0 transition-all duration-700"
                          referrerPolicy="no-referrer"
                        />
                      </div>
                      <div className="p-6 space-y-2">
                        <div className="flex items-center justify-between">
                          <h3 className="text-xl font-serif">{era.name}</h3>
                          <div className="w-3 h-3 rounded-full" style={{ backgroundColor: era.color }} />
                        </div>
                        <p className="text-sm text-muted-foreground font-light leading-relaxed">
                          {era.description}
                        </p>
                      </div>
                    </Card>
                  </motion.div>
                ))}
              </div>

              <div className="flex justify-center pt-8">
                <Button 
                  size="lg" 
                  disabled={!selectedEra}
                  onClick={processTimeTravel}
                  className="rounded-full px-12 h-14 text-lg group"
                >
                  <Sparkles className="mr-2 w-5 h-5" />
                  Travel to {selectedEra?.name || '...'}
                </Button>
              </div>
            </motion.div>
          )}

          {step === 'result' && (
            <motion.div
              key="result"
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              className="w-full max-w-5xl grid grid-cols-1 lg:grid-cols-2 gap-12 items-start"
            >
              <div className="space-y-6">
                <div className="relative aspect-[3/2] rounded-3xl overflow-hidden border border-white/10 shadow-2xl bg-black/40">
                  {isProcessing ? (
                    <div className="absolute inset-0 flex flex-col items-center justify-center space-y-4">
                      <motion.div
                        animate={{ rotate: 360 }}
                        transition={{ duration: 2, repeat: Infinity, ease: "linear" }}
                      >
                        <RefreshCw className="w-12 h-12 text-primary/50" />
                      </motion.div>
                      <p className="text-primary font-mono text-sm animate-pulse uppercase tracking-[0.2em]">
                        Stabilizing Temporal Rift...
                      </p>
                    </div>
                  ) : (
                    <motion.img 
                      initial={{ opacity: 0 }}
                      animate={{ opacity: 1 }}
                      src={resultImage || ''} 
                      alt="Time Travel Result" 
                      className="w-full h-full object-cover"
                    />
                  )}
                </div>

                {!isProcessing && (
                  <div className="flex gap-4">
                    <Button variant="secondary" className="flex-1 rounded-full" onClick={() => {
                      const link = document.createElement('a');
                      link.download = `chronos-booth-${selectedEra?.id}.jpg`;
                      link.href = resultImage || '';
                      link.click();
                    }}>
                      <Download className="mr-2 w-4 h-4" /> Save Photo
                    </Button>
                    <Button variant="outline" className="flex-1 rounded-full" onClick={() => {
                      if (navigator.share) {
                        navigator.share({
                          title: 'My Chronos Booth Photo',
                          text: `I traveled to ${selectedEra?.name}!`,
                          url: window.location.href
                        });
                      }
                    }}>
                      <Share2 className="mr-2 w-4 h-4" /> Share
                    </Button>
                  </div>
                )}
              </div>

              <div className="space-y-8">
                <div className="space-y-4">
                  <Badge variant="outline" className="font-mono text-[10px] uppercase tracking-[0.3em] px-3 py-1 text-primary/60">
                    Temporal Record: {selectedEra?.name}
                  </Badge>
                  <h2 className="text-5xl font-serif italic leading-tight">
                    Your Life in the <span className="text-primary">{selectedEra?.name}</span>
                  </h2>
                </div>

                <div className="glass-surface p-8 rounded-3xl space-y-6">
                  {isProcessing ? (
                    <div className="space-y-4">
                      <Skeleton className="h-4 w-full bg-white/5" />
                      <Skeleton className="h-4 w-full bg-white/5" />
                      <Skeleton className="h-4 w-3/4 bg-white/5" />
                    </div>
                  ) : (
                    <motion.div
                      initial={{ opacity: 0, y: 10 }}
                      animate={{ opacity: 1, y: 0 }}
                      className="prose prose-invert max-w-none"
                    >
                      <p className="text-xl font-serif font-light leading-relaxed italic text-white/90">
                        {analysis}
                      </p>
                    </motion.div>
                  )}
                </div>

                {!isProcessing && (
                  <Button 
                    variant="ghost" 
                    onClick={reset}
                    className="text-muted-foreground hover:text-foreground group"
                  >
                    <RefreshCw className="mr-2 w-4 h-4 group-hover:rotate-180 transition-transform duration-500" />
                    Return to Present
                  </Button>
                )}
              </div>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* Hidden canvas for processing */}
      <canvas ref={canvasRef} className="hidden" />
      
      {/* Footer */}
      <footer className="fixed bottom-8 right-8 z-20 hidden md:block">
        <div className="flex items-center gap-4 text-[10px] font-mono uppercase tracking-[0.4em] text-white/20">
          <span>Temporal Engine v3.1</span>
          <div className="w-1 h-1 rounded-full bg-white/20" />
          <span>AI Studio Build</span>
        </div>
      </footer>
    </div>
  );
}
