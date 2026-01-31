import { useState, useRef, useEffect, type ReactNode } from 'react';
import {
  Upload, Download, Play,
  Sparkles, Palette, Clock, Type as TypeIcon,
  Video, Maximize, Trash2, FileText, Wand2, Pause
} from 'lucide-react';
import { useSpeechToText } from './hooks/useSpeechToText';
import { renderVideoWithCaptions, extractAudio } from './utils/ffmpeg';

// --- STYLES & UTILS ---
const cn = (...classes: unknown[]) => classes.filter(Boolean).map(c => typeof c === 'string' ? c : '').join(' ');
import { motion, AnimatePresence } from 'framer-motion';

// --- TYPES ---
type Caption = { id: string; start: number; end: number; text: string; };
type CaptionStyle = {
  fontFamily: string; fontSize: number; color: string; backgroundColor: string;
  strokeColor: string; strokeWidth: number; position: 'top' | 'center' | 'bottom';
  verticalMargin: number; animation: 'none' | 'pop-in' | 'typewriter' | 'slide-up';
  shadow: boolean; glow: boolean; highlightWords: boolean; highlightColor: string;
};

const PRESETS: Record<string, Partial<CaptionStyle>> = {
  "Modern TikTok": {
    fontSize: 52, color: "#ffffff", backgroundColor: "#000000d0",
    animation: "pop-in", shadow: true, glow: false, position: "center",
    highlightWords: true, highlightColor: "#fbbf24"
  },
  "Blink Style": {
    fontSize: 48, color: "#ffffff", backgroundColor: "#00000000",
    animation: "pop-in", shadow: true, glow: true, position: "bottom",
    highlightWords: true, highlightColor: "#22d3ee"
  },
  "Netflix": {
    fontSize: 32, color: "#ffffff", backgroundColor: "transparent",
    animation: "none", shadow: true, glow: false, position: "bottom",
    highlightWords: false
  }
};

// --- COMPONENTS ---
interface ButtonProps {
  variant?: 'primary' | 'outline' | 'ghost' | 'danger';
  size?: 'sm' | 'md' | 'lg';
  children: ReactNode;
  className?: string;
  onClick?: () => void;
  disabled?: boolean;
  isLoading?: boolean;
}

const Button = ({ variant = 'primary', size = 'md', children, className, onClick, disabled, isLoading }: ButtonProps) => {
  const base = "inline-flex items-center justify-center rounded-xl font-medium transition-all duration-200 active:scale-95 disabled:opacity-50 gap-2";
  const variants: Record<string, string> = {
    primary: "bg-emerald-500 text-black hover:bg-emerald-400 shadow-lg shadow-emerald-500/20",
    outline: "border border-white/10 bg-transparent hover:bg-white/5 text-white",
    ghost: "bg-transparent hover:bg-white/5 text-white",
    danger: "bg-red-500/10 text-red-500 hover:bg-red-500/20"
  };
  const sizes: Record<string, string> = { sm: "px-3 py-1.5 text-sm", md: "px-5 py-2.5 text-base", lg: "px-8 py-3.5 text-lg" };
  return (
    <button disabled={disabled || isLoading} onClick={onClick} className={cn(base, variants[variant], sizes[size], className)}>
      {isLoading && <div className="w-4 h-4 border-2 border-black/20 border-t-black rounded-full animate-spin" />}
      {children}
    </button>
  );
};

interface CardProps {
  children: ReactNode;
  className?: string;
}

const Card = ({ children, className }: CardProps) => (
  <div className={cn("bg-[#111111] border border-white/5 rounded-2xl overflow-hidden", className)}>
    {children}
  </div>
);

interface VideoPreviewProps {
  url: string | null;
  captions: Caption[];
  style: CaptionStyle;
  isGreenScreenMode: boolean;
  greenScreenColor: string;
  currentTime: number;
  setCurrentTime: (time: number) => void;
  videoRef: React.RefObject<HTMLVideoElement | null>;
  isPlaying: boolean;
  setIsPlaying: (playing: boolean) => void;
};

const VideoPreview = ({
  url, captions, style, isGreenScreenMode, greenScreenColor,
  currentTime, setCurrentTime, videoRef, isPlaying, setIsPlaying
}: VideoPreviewProps) => {
  const [duration, setDuration] = useState(0);
  const activeCaption = captions.find((c: Caption) => currentTime >= c.start && currentTime <= c.end) || null;

  // Sync video time when currentTime prop changes (e.g. from timeline)
  useEffect(() => {
    if (videoRef.current && Math.abs(videoRef.current.currentTime - currentTime) > 0.3) {
      videoRef.current.currentTime = currentTime;
    }
  }, [currentTime, videoRef]);

  const getPositionClasses = () => {
    switch (style.position) {
      case 'top': return 'top-10 items-start';
      case 'center': return 'top-1/2 -translate-y-1/2 items-center';
      case 'bottom': return 'bottom-10 items-end';
      default: return 'bottom-10 items-end';
    }
  };

  const togglePlay = () => {
    if (videoRef.current) {
      if (isPlaying) videoRef.current.pause();
      else videoRef.current.play();
      setIsPlaying(!isPlaying);
    }
  };

  const handleSeek = (e: React.ChangeEvent<HTMLInputElement>) => {
    const time = parseFloat(e.target.value);
    if (videoRef.current) {
      videoRef.current.currentTime = time;
      setCurrentTime(time);
    }
  };

  const renderText = () => {
    if (!activeCaption) return null;
    if (!style.highlightWords) return activeCaption.text;

    const words = activeCaption.text.split(' ');
    const activeTextDuration = activeCaption.end - activeCaption.start;
    const wordDuration = activeTextDuration / words.length;
    const currentWordIndex = Math.floor((currentTime - activeCaption.start) / wordDuration);

    return words.map((word, i) => (
      <span key={i} style={{ color: i === currentWordIndex ? style.highlightColor : 'inherit', transition: 'color 0.1s ease', marginRight: '0.25em', display: 'inline-block' }}>{word}</span>
    ));
  };

  return (
    <div
      className="relative w-full aspect-video rounded-3xl overflow-hidden shadow-2xl group border border-white/5 transition-colors duration-500 bg-black"
      style={{ backgroundColor: isGreenScreenMode ? greenScreenColor : '#000000' }}
    >
      {url && (
        <video
          ref={videoRef}
          className={cn("w-full h-full object-contain pointer-events-auto", isGreenScreenMode ? "opacity-0" : "opacity-100")}
          src={url}
          onTimeUpdate={(e) => setCurrentTime(e.currentTarget.currentTime)}
          onDurationChange={(e) => setDuration(e.currentTarget.duration)}
          onPlay={() => setIsPlaying(true)}
          onPause={() => setIsPlaying(false)}
          onClick={togglePlay}
        />
      )}

      {isGreenScreenMode && (
        <div className="absolute inset-0 flex items-center justify-center pointer-events-none">
          <div className="text-white/5 flex flex-col items-center gap-2">
            <Video size={48} />
            <span className="text-xs font-black uppercase tracking-[0.2em]">Green Screen Active</span>
          </div>
        </div>
      )}

      <div className={cn("absolute inset-0 pointer-events-none flex flex-col px-8", getPositionClasses())}>
        <div className="w-full flex justify-center">
          {activeCaption && (
            <div
              key={activeCaption.id}
              className={cn("text-center transition-all duration-300", style.animation !== 'none' ? `animate-${style.animation}` : '')}
              style={{
                fontFamily: style.fontFamily,
                fontSize: `${style.fontSize}px`,
                color: style.color,
                backgroundColor: style.backgroundColor,
                padding: '8px 24px',
                borderRadius: '16px',
                fontWeight: '900',
                textShadow: style.shadow ? '4px 4px 16px rgba(0,0,0,1)' : 'none',
                boxShadow: style.glow ? `0 0 40px ${style.color}33` : 'none',
              }}
            >
              {renderText()}
            </div>
          )}
        </div>
      </div>

      {/* CUSTOM CONTROLS OVERLAY */}
      <div className="absolute bottom-0 inset-x-0 p-6 bg-gradient-to-t from-black/80 via-black/40 to-transparent opacity-0 group-hover:opacity-100 transition-opacity">
        <div className="flex flex-col gap-3">
          <input
            type="range"
            min="0"
            max={duration}
            step="0.01"
            value={currentTime}
            onChange={handleSeek}
            className="w-full h-1.5 accent-emerald-500 bg-white/20 rounded-full appearance-none cursor-pointer"
          />
          <div className="flex items-center justify-between pointer-events-auto">
            <div className="flex items-center gap-4">
              <button onClick={togglePlay} className="text-white hover:text-emerald-400 transition-all active:scale-95">
                {isPlaying ? <Pause size={28} fill="currentColor" /> : <Play size={28} fill="currentColor" />}
              </button>
              <span className="text-[11px] font-mono text-white/50 bg-black/40 px-3 py-1 rounded-full">
                {currentTime.toFixed(1)}s / {duration.toFixed(1)}s
              </span>
            </div>
            <div className="text-[10px] uppercase font-black tracking-[0.2em] text-white/20 bg-white/5 px-3 py-1 rounded-full backdrop-blur-md">
              {isGreenScreenMode ? 'Asset Preview' : 'Source Preview'}
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

// --- MAIN APP ---
export default function App() {
  const [view, setView] = useState<'home' | 'editor'>('home');
  const [currentTime, setCurrentTime] = useState(0);
  const [file, setFile] = useState<File | null>(null);
  const [text, setText] = useState('');
  const [videoUrl, setVideoUrl] = useState<string | null>(null);
  const [captions, setCaptions] = useState<Caption[]>([]);
  const [style, setStyle] = useState<CaptionStyle>({
    fontFamily: 'Inter', fontSize: 48, color: '#ffffff', backgroundColor: '#00000080',
    strokeColor: '#000000', strokeWidth: 0, position: 'bottom', verticalMargin: 40,
    animation: 'pop-in', shadow: true, glow: false, highlightWords: true, highlightColor: '#fbbf24'
  });

  const { transcribeAudio, isListening: isTranscribing } = useSpeechToText();
  const [isExtracting, setIsExtracting] = useState(false);
  const [isExporting, setIsExporting] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);
  const [greenScreenColor, setGreenScreenColor] = useState('#00ff00');
  const [isGreenScreenMode, setIsGreenScreenMode] = useState(false);

  const [isPlaying, setIsPlaying] = useState(false);
  const videoRef = useRef<HTMLVideoElement>(null);

  const handleFileSelect = (uploadedFile: File) => {
    setFile(uploadedFile);
    setVideoUrl(URL.createObjectURL(uploadedFile));
  };

  const startProcessing = async () => {
    if (!file && !text) return;
    try {
      let generated: Caption[] = [];
      if (text) {
        generated = text.split('\n').filter(l => l.trim()).map((line, i) => ({
          id: i.toString(), start: i * 2, end: (i + 1) * 2, text: line
        }));
      } else if (file) {
        setIsExtracting(true);
        console.log("Attempting audio extraction via FFmpeg...");

        try {
          // Add a 5-second timeout to FFmpeg loading/processing
          const audioUrl = await Promise.race([
            extractAudio(file),
            new Promise<string>((_, reject) =>
              setTimeout(() => reject(new Error("FFmpeg Timeout")), 5000)
            )
          ]);

          console.log("Audio extracted successfully");
          setIsExtracting(false);
          generated = await transcribeAudio(audioUrl);
        } catch (err) {
          console.warn("FFmpeg extraction failed or timed out. Using fallback...", err);
          setIsExtracting(false);

          // GRACEFUL FALLBACK:
          // If FFmpeg fails or takes > 5s, we just use the original file URL
          const fallbackUrl = URL.createObjectURL(file);
          generated = await transcribeAudio(fallbackUrl);
        }
      }
      setCaptions(generated);
      setView('editor');
    } catch (err) {
      console.error("Processing Error:", err);
      setIsExtracting(false);
      alert("Magic failed. This usually happens if your browser blocks FFmpeg (SharedArrayBuffer). Try refreshing or using Chrome/Edge.");
    }
  };
  const handleExport = async () => {
    if (!file) return;
    setIsExporting(true);
    setExportProgress(0);
    try {
      const processedUrl = await renderVideoWithCaptions(
        file,
        captions,
        style,
        isGreenScreenMode,
        greenScreenColor,
        (p: number) => setExportProgress(Math.round(p))
      );
      const link = document.createElement('a');
      link.href = processedUrl;
      link.download = `captionized_${file.name.split('.')[0]}.webm`;
      link.click();
    } catch (err: any) {
      console.error("Export Error Detail:", err);
      alert(`Export failed: ${err.message || "Unknown error"}. This usually happens with large files or if SharedArrayBuffer is blocked. Try refreshing.`);
    }
    setIsExporting(false);
  };

  const exportSRT = () => {
    const srt = captions.map((c, i) => {
      const formatTime = (t: number) => {
        const h = Math.floor(t / 3600).toString().padStart(2, '0');
        const m = Math.floor((t % 3600) / 60).toString().padStart(2, '0');
        const s = Math.floor(t % 60).toString().padStart(2, '0');
        const ms = Math.floor((t % 1) * 1000).toString().padStart(3, '0');
        return `${h}:${m}:${s},${ms}`;
      };
      return `${i + 1}\n${formatTime(c.start)} --> ${formatTime(c.end)}\n${c.text}\n`;
    }).join('\n');
    const blob = new Blob([srt], { type: 'text/plain' });
    const url = URL.createObjectURL(blob);
    const link = document.createElement('a');
    link.href = url;
    link.download = "captions.srt";
    link.click();
  };

  return (
    <div className="min-h-screen bg-[#050505] text-white selection:bg-emerald-500/30">
      <nav className="h-16 border-b border-white/5 flex items-center justify-between px-8 bg-black/50 backdrop-blur-2xl sticky top-0 z-50">
        <div className="flex items-center gap-3 cursor-pointer group" onClick={() => setView('home')}>
          <div className="w-10 h-10 rounded-xl bg-gradient-to-br from-emerald-400 to-emerald-600 group-hover:scale-105 transition-transform flex items-center justify-center shadow-lg shadow-emerald-500/20">
            <Play size={22} className="text-black fill-black ml-0.5" />
          </div>
          <span className="font-black tracking-tight text-2xl uppercase italic bg-clip-text text-transparent bg-gradient-to-r from-white to-white/40">Captionize</span>
        </div>

        {view === 'editor' && (
          <div className="flex items-center gap-3">
            <Button variant="ghost" size="sm" onClick={() => setView('home')}> Home </Button>
            <div className="h-4 w-px bg-white/10 mx-2" />
            <Button variant="outline" size="sm" onClick={exportSRT}>
              <FileText size={16} /> .SRT
            </Button>
            <Button size="sm" className="font-bold px-6 relative overflow-hidden" onClick={handleExport} isLoading={isExporting}>
              <Download size={16} />
              {isExporting ? `Exporting ${exportProgress}%` : 'Export Video'}
              {isExporting && (
                <div
                  className="absolute bottom-0 left-0 h-1 bg-white/30 transition-all duration-300"
                  style={{ width: `${exportProgress}%` }}
                />
              )}
            </Button>
          </div>
        )}
      </nav>

      <main className="relative z-10 w-full">
        <AnimatePresence mode="wait">
          {view === 'home' ? (
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              animate={{ opacity: 1, y: 0 }}
              exit={{ opacity: 0, y: -20 }}
              className="max-w-7xl mx-auto py-20 px-8 space-y-24"
            >
              <div className="flex flex-col items-center text-center space-y-8 relative">
                {/* Floating Glows */}
                <div className="absolute -top-40 left-1/2 -translate-x-1/2 w-[600px] h-[400px] bg-emerald-500/10 blur-[120px] rounded-full pointer-events-none" />

                <motion.div
                  initial={{ opacity: 0, scale: 0.9 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ delay: 0.2 }}
                  className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-white/5 border border-white/10 text-emerald-400 text-[11px] font-black uppercase tracking-[0.2em] backdrop-blur-md"
                >
                  <Sparkles size={14} className="animate-pulse" /> NEXT-GEN CAPTION ENGINE
                </motion.div>

                <h1 className="text-8xl md:text-9xl font-black tracking-tighter leading-[0.85] text-white">
                  Bring your <br />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-emerald-400 to-cyan-400 italic">Stories</span> to Life.
                </h1>

                <p className="text-white/40 text-xl max-w-2xl font-medium leading-relaxed">
                  Generate professional-grade caption assets with AI-driven <br />
                  precision. Standard video or Green Screen ready.
                </p>
              </div>

              <div className="grid grid-cols-1 lg:grid-cols-[1fr_400px] gap-8 max-w-6xl mx-auto items-stretch">
                <motion.div
                  whileHover={{ scale: 1.01 }}
                  className="relative group border border-white/5 rounded-[3rem] bg-white/[0.02] backdrop-blur-3xl overflow-hidden p-1 px-1 transition-all duration-700 hover:border-emerald-500/30"
                >
                  <div
                    onClick={() => document.getElementById('file-upload')?.click()}
                    onDragOver={(e) => { e.preventDefault(); e.currentTarget.classList.add('bg-emerald-500/[0.05]'); }}
                    onDragLeave={(e) => { e.preventDefault(); e.currentTarget.classList.remove('bg-emerald-500/[0.05]'); }}
                    onDrop={(e) => {
                      e.preventDefault();
                      e.currentTarget.classList.remove('bg-emerald-500/[0.05]');
                      const droppedFile = e.dataTransfer.files?.[0];
                      if (droppedFile) handleFileSelect(droppedFile);
                    }}
                    className="w-full h-full min-h-[500px] rounded-[2.8rem] border-2 border-dashed border-white/10 flex flex-col items-center justify-center text-center transition-all duration-500 cursor-pointer p-12 group-hover:border-emerald-500/50"
                  >
                    <input id="file-upload" type="file" className="hidden" accept="video/*,audio/*" onChange={(e) => e.target.files?.[0] && handleFileSelect(e.target.files[0])} />

                    <div className="relative mb-8">
                      <div className="absolute inset-0 bg-emerald-500/20 blur-2xl rounded-full scale-0 group-hover:scale-150 transition-transform duration-700" />
                      <div className="relative w-28 h-28 rounded-3xl bg-emerald-500 text-black flex items-center justify-center shadow-2xl transition-all duration-500 group-hover:rotate-[15deg]">
                        <Upload size={48} strokeWidth={2.5} />
                      </div>
                    </div>

                    {file ? (
                      <div className="space-y-4">
                        <h3 className="text-4xl font-black text-white tracking-tight">{file.name}</h3>
                        <div className="flex items-center justify-center gap-3">
                          <span className="px-3 py-1 rounded-full bg-emerald-500/10 text-emerald-400 text-[10px] font-black uppercase tracking-widest border border-emerald-500/20">READY</span>
                          <span className="text-white/20 text-xs">{(file.size / (1024 * 1024)).toFixed(1)} MB</span>
                        </div>
                      </div>
                    ) : (
                      <div className="space-y-4">
                        <h3 className="text-4xl font-black text-white tracking-tight leading-none">Drop Media Here</h3>
                        <p className="text-white/30 text-lg font-medium">MP4, MOV, or any audio file</p>
                      </div>
                    )}
                  </div>
                </motion.div>

                <div className="flex flex-col gap-6">
                  <div className="flex-1 rounded-[2.5rem] border border-white/5 bg-white/[0.02] p-8 space-y-6 flex flex-col justify-center">
                    <div className="space-y-2">
                      <div className="flex items-center gap-2 text-white/40 text-[10px] font-black uppercase tracking-widest">
                        <TypeIcon size={14} /> Custom Text Mode
                      </div>
                      <textarea
                        value={text}
                        onChange={(e) => setText(e.target.value)}
                        placeholder="Paste your script here..."
                        className="w-full h-40 bg-transparent border-none p-0 text-white placeholder:text-white/10 focus:ring-0 text-lg font-medium resize-none custom-scrollbar"
                      />
                    </div>
                  </div>

                  <Button
                    size="lg" className="h-28 text-2xl font-black rounded-[2rem] shadow-2xl shadow-emerald-500/20 group relative overflow-hidden"
                    disabled={(!file && !text) || isTranscribing || isExtracting}
                    isLoading={isTranscribing || isExtracting} onClick={startProcessing}
                  >
                    <div className="absolute inset-0 bg-gradient-to-r from-emerald-500 to-cyan-500 transition-transform group-hover:scale-105" />
                    <span className="relative flex items-center gap-3">
                      {isExtracting ? 'EXTRACTING...' : isTranscribing ? 'TRANSCRIBING...' : (
                        <>GENERATE MAGIC <Wand2 size={24} className="group-hover:rotate-12 transition-transform" /></>
                      )}
                    </span>
                  </Button>
                </div>
              </div>

              {/* Features Grid */}
              <div className="grid grid-cols-1 md:grid-cols-3 gap-6 max-w-6xl mx-auto">
                {[
                  { icon: <Clock />, title: "Instant Sync", desc: "Auto-generated timing with millisecond precision." },
                  { icon: <Video />, title: "Green Screen", desc: "Export pure caption assets for transparent overlays." },
                  { icon: <Palette />, title: "Vibrant Styles", desc: "Premium preset designs for professional branding." }
                ].map((f, i) => (
                  <motion.div
                    key={i}
                    initial={{ opacity: 0, y: 20 }}
                    animate={{ opacity: 1, y: 0 }}
                    transition={{ delay: 0.4 + (i * 0.1) }}
                    className="p-10 rounded-[2.5rem] bg-white/[0.02] border border-white/5 space-y-4 hover:border-white/10 transition-colors"
                  >
                    <div className="w-12 h-12 rounded-2xl bg-white/5 flex items-center justify-center text-white/60 mb-6">
                      {f.icon}
                    </div>
                    <h4 className="text-xl font-black">{f.title}</h4>
                    <p className="text-white/30 font-medium">{f.desc}</p>
                  </motion.div>
                ))}
              </div>
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0 }}
              animate={{ opacity: 1 }}
              exit={{ opacity: 0 }}
              className="grid grid-cols-1 xl:grid-cols-[1fr_450px] gap-10 mt-8 items-start"
            >
              <div className="space-y-8 w-full">
                {/* Visual Preview Section */}
                <div className="space-y-4">
                  <div className="flex items-center justify-between px-2">
                    <div className="flex items-center gap-3">
                      <div className="w-2 h-2 rounded-full bg-emerald-500 animate-pulse" />
                      <span className="text-[11px] font-black uppercase tracking-[0.2em] text-white/40">Live Preview</span>
                    </div>
                  </div>
                  <VideoPreview
                    url={videoUrl} captions={captions} style={style}
                    greenScreenColor={greenScreenColor} isGreenScreenMode={isGreenScreenMode}
                    currentTime={currentTime} setCurrentTime={setCurrentTime}
                    videoRef={videoRef} isPlaying={isPlaying} setIsPlaying={setIsPlaying}
                  />
                </div>

                {/* Friendly Timeline Editor */}
                <div className="space-y-6">
                  <div className="flex items-center justify-between px-2">
                    <div className="flex flex-col gap-1">
                      <h2 className="text-2xl font-black tracking-tight">Timeline</h2>
                      <p className="text-white/30 text-xs font-medium">Fine-tune your words and timing.</p>
                    </div>
                    <Button
                      variant="outline"
                      size="sm"
                      className="rounded-full px-6 border-emerald-500/20 text-emerald-400 hover:bg-emerald-500/10"
                      onClick={() => setCaptions([...captions, { id: Date.now().toString(), start: currentTime, end: currentTime + 2, text: 'New caption text...' }])}
                    >
                      <Sparkles size={14} className="mr-2" /> ADD CAPTION
                    </Button>
                  </div>

                  <div className="grid gap-3 max-h-[600px] overflow-y-auto pr-4 custom-scrollbar">
                    {captions.length === 0 ? (
                      <div className="py-20 text-center border-2 border-dashed border-white/5 rounded-[2rem] space-y-4">
                        <div className="text-white/10 flex justify-center"><FileText size={48} /></div>
                        <p className="text-white/20 font-medium">No captions yet. Click add to start.</p>
                      </div>
                    ) : captions.map((caption) => {
                      const isActive = currentTime >= caption.start && currentTime <= caption.end;
                      return (
                        <motion.div
                          key={caption.id}
                          layout
                          className={cn(
                            "group flex gap-4 items-start p-5 rounded-[2rem] transition-all duration-300 border",
                            isActive
                              ? "bg-emerald-500/5 border-emerald-500/30 ring-1 ring-emerald-500/10"
                              : "bg-white/[0.02] border-white/5 hover:bg-white/[0.04] hover:border-white/10"
                          )}
                        >
                          <div className="flex flex-col gap-2 w-28 shrink-0">
                            <div className="text-[9px] font-black text-white/20 uppercase tracking-widest pl-1">Start / End</div>
                            <div className="space-y-1">
                              <input
                                type="number" step="0.1"
                                value={caption.start}
                                onChange={(e) => setCaptions(captions.map(c => c.id === caption.id ? { ...c, start: parseFloat(e.target.value) } : c))}
                                className="w-full bg-black/40 border border-white/5 rounded-xl px-3 py-2 text-[11px] text-white/50 font-mono text-center focus:border-emerald-500/30 outline-none transition-colors"
                              />
                              <input
                                type="number" step="0.1"
                                value={caption.end}
                                onChange={(e) => setCaptions(captions.map(c => c.id === caption.id ? { ...c, end: parseFloat(e.target.value) } : c))}
                                className="w-full bg-black/40 border border-white/5 rounded-xl px-3 py-2 text-[11px] text-white/50 font-mono text-center focus:border-emerald-500/30 outline-none transition-colors"
                              />
                            </div>
                          </div>

                          <div className="flex-1 space-y-2">
                            <div className="text-[9px] font-black text-white/20 uppercase tracking-widest pl-1">Text</div>
                            <textarea
                              value={caption.text}
                              onChange={(e) => setCaptions(captions.map(c => c.id === caption.id ? { ...c, text: e.target.value } : c))}
                              onFocus={() => { if (isActive) return; setCurrentTime(caption.start); }}
                              className="w-full bg-black/20 border border-white/5 focus:border-emerald-500/30 rounded-2xl px-5 py-4 text-sm font-bold text-white outline-none transition-all resize-none min-h-[80px]"
                            />
                          </div>

                          <div className="pt-6 flex flex-col gap-2 opacity-0 group-hover:opacity-100 transition-opacity">
                            <button
                              onClick={() => {
                                setCurrentTime(caption.start);
                                if (videoRef.current) videoRef.current.play();
                              }}
                              className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-white/30 hover:bg-emerald-500 hover:text-black transition-all"
                            >
                              <Play size={16} fill="currentColor" />
                            </button>
                            <button
                              onClick={() => setCaptions(captions.filter(c => c.id !== caption.id))}
                              className="w-10 h-10 rounded-full bg-white/5 flex items-center justify-center text-white/30 hover:bg-red-500 hover:text-white transition-all shadow-xl"
                            >
                              <Trash2 size={16} />
                            </button>
                          </div>
                        </motion.div>
                      );
                    })}
                  </div>
                </div>
              </div>

              {/* Enhanced Styling Sidebar */}
              <aside className="space-y-8 w-full lg:sticky lg:top-24">
                <div className="flex flex-col gap-1 px-2">
                  <h2 className="text-2xl font-black tracking-tight">Appearance</h2>
                  <p className="text-white/30 text-xs font-medium">Design your unique caption style.</p>
                </div>

                <div className="grid gap-6">
                  <Card className="p-8 space-y-10 rounded-[2.5rem] bg-white/[0.02] backdrop-blur-3xl border-white/5">
                    {/* Presets Grid */}
                    <div className="space-y-6">
                      <div className="flex items-center justify-between">
                        <div className="flex items-center gap-2 text-white/40 text-[10px] font-black uppercase tracking-[0.4em]">
                          <Sparkles size={14} className="text-emerald-500" /> PRO STYLE PRESETS
                        </div>
                      </div>
                      <div className="grid grid-cols-2 gap-3">
                        {Object.entries(PRESETS).map(([name, preset]) => (
                          <button
                            key={name} onClick={() => setStyle({ ...style, ...preset })}
                            className={cn(
                              "px-4 py-6 rounded-2xl border transition-all text-[11px] font-black uppercase tracking-widest",
                              "hover:scale-[1.02] active:scale-[0.98]",
                              style.color === preset.color && style.backgroundColor === preset.backgroundColor
                                ? "bg-emerald-500 text-black border-emerald-500 shadow-xl shadow-emerald-500/20"
                                : "bg-white/[0.03] border-white/5 text-white/40 hover:bg-white/5 hover:border-white/20"
                            )}
                          >{name}</button>
                        ))}
                      </div>
                    </div>

                    <div className="h-px bg-white/5" />

                    {/* Mode Toggle */}
                    <div className="space-y-6">
                      <div className="flex items-center gap-2 text-white/40 text-[10px] font-black uppercase tracking-[0.4em]">
                        <Wand2 size={14} className="text-emerald-500" /> RENDERING MODE
                      </div>

                      <div className="p-1 rounded-[1.5rem] bg-white/5 flex gap-1">
                        <button
                          onClick={() => setIsGreenScreenMode(false)}
                          className={cn("flex-1 py-3 rounded-xl text-[10px] font-black uppercase transition-all tracking-widest", !isGreenScreenMode ? "bg-white text-black shadow-xl" : "text-white/20 hover:text-white")}
                        >Standard</button>
                        <button
                          onClick={() => setIsGreenScreenMode(true)}
                          className={cn("flex-1 py-3 rounded-xl text-[10px] font-black uppercase transition-all tracking-widest", isGreenScreenMode ? "bg-emerald-500 text-black shadow-xl" : "text-white/20 hover:text-white")}
                        >Green Asset</button>
                      </div>

                      {isGreenScreenMode && (
                        <motion.div
                          initial={{ opacity: 0, height: 0 }}
                          animate={{ opacity: 1, height: 'auto' }}
                          className="space-y-4 pt-2"
                        >
                          <div className="flex items-center justify-between px-1 text-[10px] font-bold text-white/20 uppercase">
                            <span>Chroma Key</span>
                            <span>{greenScreenColor}</span>
                          </div>
                          <input
                            type="color" value={greenScreenColor}
                            onChange={(e) => setGreenScreenColor(e.target.value)}
                            className="w-full h-14 rounded-2xl bg-white/5 cursor-pointer border border-white/5 overflow-hidden transition-transform hover:scale-[1.01]"
                          />
                        </motion.div>
                      )}
                    </div>

                    <div className="h-px bg-white/5" />

                    {/* Position Control */}
                    <div className="space-y-6">
                      <div className="flex items-center gap-2 text-white/40 text-[10px] font-black uppercase tracking-[0.4em]">
                        <Maximize size={14} className="text-emerald-500" /> ALIGNMENT
                      </div>
                      <div className="grid grid-cols-3 gap-2">
                        {['top', 'center', 'bottom'].map((pos) => (
                          <button
                            key={pos}
                            onClick={() => setStyle({ ...style, position: pos as CaptionStyle['position'] })}
                            className={cn(
                              "py-4 rounded-2xl border text-[11px] font-black uppercase tracking-tighter transition-all",
                              style.position === pos
                                ? "bg-white text-black border-white shadow-xl scale-105"
                                : "bg-white/[0.03] border-white/5 text-white/30 hover:bg-white/5 hover:text-white/60"
                            )}
                          >
                            {pos}
                          </button>
                        ))}
                      </div>
                    </div>

                    <div className="h-px bg-white/5" />

                    {/* Color Styling */}
                    <div className="space-y-6">
                      <div className="flex items-center gap-2 text-white/40 text-[10px] font-black uppercase tracking-[0.4em]">
                        <Palette size={14} className="text-emerald-500" /> TEXT CUSTOMIZATION
                      </div>
                      <div className="grid grid-cols-2 gap-6 pt-2">
                        <div className="space-y-3">
                          <label className="text-[10px] font-black text-white/20 uppercase tracking-widest pl-1">Text Color</label>
                          <input type="color" value={style.color} onChange={(e) => setStyle({ ...style, color: e.target.value })} className="w-full h-12 rounded-xl bg-white/5 overflow-hidden cursor-pointer active:scale-95 transition-transform" />
                        </div>
                        <div className="space-y-3">
                          <label className="text-[10px] font-black text-white/20 uppercase tracking-widest pl-1">Size ({style.fontSize}px)</label>
                          <input type="range" min="12" max="120" value={style.fontSize} onChange={(e) => setStyle({ ...style, fontSize: parseInt(e.target.value) })} className="w-full h-12 accent-emerald-500 bg-white/5 rounded-xl appearance-none cursor-pointer p-3" />
                        </div>
                      </div>
                    </div>
                  </Card>
                </div>
              </aside>
            </motion.div>
          )}
        </AnimatePresence>
      </main>

      {/* LUXURY DECOR */}
      <div className="fixed inset-0 -z-10 bg-[#050505] pointer-events-none">
        <div className="absolute top-[-20%] left-[-10%] w-[60%] h-[60%] bg-emerald-500/[0.04] rounded-full blur-[160px] animate-pulse" />
        <div className="absolute top-[10%] right-[-10%] w-[40%] h-[40%] bg-blue-500/[0.03] rounded-full blur-[140px]" />
      </div>
    </div>
  );
}
