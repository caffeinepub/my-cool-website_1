import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Progress } from "@/components/ui/progress";
import { Slider } from "@/components/ui/slider";
import { Toaster } from "@/components/ui/sonner";
import { Switch } from "@/components/ui/switch";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Download,
  Film,
  ImageIcon,
  Pause,
  Play,
  RotateCcw,
  SlidersHorizontal,
  Sparkles,
  Upload,
  Video,
  Wand2,
  Wrench,
} from "lucide-react";
import { AnimatePresence, motion } from "motion/react";
import { useCallback, useEffect, useRef, useState } from "react";
import { toast } from "sonner";

// ─── Types ───────────────────────────────────────────────────────────────────

interface Filters {
  brightness: number;
  contrast: number;
  saturation: number;
  hueRotate: number;
  blur: number;
  grayscale: number;
  sepia: number;
  invert: number;
  opacity: number;
  sharpness: number;
  temperature: number;
  vignette: number;
}

type MediaType = "image" | "video";

// ─── Animation keyframe CSS ───────────────────────────────────────────────────

const ANIMATION_STYLES = `
@keyframes anim-zoom-pulse { 0%,100%{transform:scale(1)} 50%{transform:scale(1.08)} }
@keyframes anim-ken-burns { 0%{transform:scale(1) translate(0,0)} 100%{transform:scale(1.15) translate(-3%,-2%)} }
@keyframes anim-shake { 0%,100%{transform:translate(0)} 25%{transform:translate(-4px,2px)} 75%{transform:translate(4px,-2px)} }
@keyframes anim-flicker { 0%,100%{opacity:1} 50%{opacity:0.6} 75%{opacity:0.85} }
@keyframes anim-glitch { 0%,100%{transform:translate(0)} 20%{transform:translate(-3px,1px) skewX(2deg)} 60%{transform:translate(3px,-1px) skewX(-2deg)} }
@keyframes anim-fade-in { from{opacity:0} to{opacity:1} }
@keyframes anim-fade-out { from{opacity:1} to{opacity:0} }
@keyframes anim-spin { from{transform:rotate(0deg)} to{transform:rotate(360deg)} }
@keyframes anim-bounce { 0%,100%{transform:translateY(0)} 50%{transform:translateY(-12px)} }
@keyframes anim-vhs-roll { 0%{clip-path:inset(0 0 0 0)} 50%{clip-path:inset(2px 0 0 0)} 100%{clip-path:inset(0 0 2px 0)} }

.anim-zoom-pulse { animation: anim-zoom-pulse 2s infinite ease-in-out; }
.anim-ken-burns { animation: anim-ken-burns 8s infinite alternate; }
.anim-shake { animation: anim-shake 0.5s infinite; }
.anim-flicker { animation: anim-flicker 1.5s infinite; }
.anim-glitch { animation: anim-glitch 0.8s infinite; }
.anim-fade-in { animation: anim-fade-in 2s forwards; }
.anim-fade-out { animation: anim-fade-out 2s forwards; }
.anim-spin { animation: anim-spin 4s infinite linear; }
.anim-bounce { animation: anim-bounce 1s infinite ease-in-out; }
.anim-vhs-roll { animation: anim-vhs-roll 3s infinite; }
`;

// ─── Animation defs ──────────────────────────────────────────────────────────

const ANIMATIONS = [
  { id: "zoom-pulse", label: "Zoom Pulse", emoji: "🔍" },
  { id: "ken-burns", label: "Ken Burns", emoji: "🎥" },
  { id: "shake", label: "Camera Shake", emoji: "📳" },
  { id: "flicker", label: "Flicker", emoji: "💡" },
  { id: "glitch", label: "Glitch Jitter", emoji: "⚡" },
  { id: "fade-in", label: "Fade In", emoji: "🌅" },
  { id: "fade-out", label: "Fade Out", emoji: "🌇" },
  { id: "spin", label: "Spin", emoji: "🌀" },
  { id: "bounce", label: "Bounce", emoji: "🏀" },
  { id: "vhs-roll", label: "VHS Roll", emoji: "📼" },
] as const;

type AnimationId = (typeof ANIMATIONS)[number]["id"];

// ─── Defaults ────────────────────────────────────────────────────────────────

const DEFAULT_FILTERS: Filters = {
  brightness: 100,
  contrast: 100,
  saturation: 100,
  hueRotate: 0,
  blur: 0,
  grayscale: 0,
  sepia: 0,
  invert: 0,
  opacity: 100,
  sharpness: 100,
  temperature: 0,
  vignette: 0,
};

// ─── Presets ─────────────────────────────────────────────────────────────────

const PRESETS: { name: string; icon: string; filters: Partial<Filters> }[] = [
  { name: "Original", icon: "🖼️", filters: { ...DEFAULT_FILTERS } },
  {
    name: "Vintage",
    icon: "📷",
    filters: { sepia: 60, contrast: 90, brightness: 95, saturation: 80 },
  },
  {
    name: "Cinematic",
    icon: "🎬",
    filters: { contrast: 120, saturation: 85, brightness: 90, hueRotate: 5 },
  },
  {
    name: "Cool Tone",
    icon: "❄️",
    filters: { hueRotate: 200, saturation: 110, brightness: 105 },
  },
  {
    name: "Warm Tone",
    icon: "🌅",
    filters: { hueRotate: 30, saturation: 120, brightness: 108, sepia: 20 },
  },
  {
    name: "Noir",
    icon: "🎭",
    filters: { grayscale: 100, contrast: 130, brightness: 95 },
  },
  {
    name: "Dream",
    icon: "✨",
    filters: {
      blur: 1,
      brightness: 115,
      saturation: 80,
      contrast: 85,
      opacity: 90,
    },
  },
  {
    name: "Vivid",
    icon: "🌈",
    filters: { saturation: 180, contrast: 115, brightness: 105 },
  },
  {
    name: "Neon Glow",
    icon: "🌟",
    filters: {
      saturation: 200,
      contrast: 130,
      brightness: 110,
      hueRotate: 270,
    },
  },
  {
    name: "Sunset",
    icon: "🌇",
    filters: { hueRotate: 20, saturation: 150, brightness: 110, sepia: 30 },
  },
  {
    name: "Matrix",
    icon: "💚",
    filters: { grayscale: 100, hueRotate: 120, saturation: 200, contrast: 120 },
  },
  {
    name: "Glitch",
    icon: "⚡",
    filters: { hueRotate: 180, invert: 20, saturation: 150, contrast: 140 },
  },
  {
    name: "Pastel",
    icon: "🎀",
    filters: { saturation: 60, brightness: 120, contrast: 85 },
  },
  {
    name: "Deep Fry",
    icon: "🔥",
    filters: { saturation: 200, contrast: 200, brightness: 120 },
  },
  {
    name: "Arctic",
    icon: "🧊",
    filters: { hueRotate: 210, saturation: 80, brightness: 115, contrast: 105 },
  },
  {
    name: "Retro TV",
    icon: "📺",
    filters: { grayscale: 80, sepia: 40, contrast: 120, blur: 0.5 },
  },
  // New presets
  {
    name: "Neon Pulse",
    icon: "🔮",
    filters: {
      saturation: 220,
      contrast: 140,
      brightness: 115,
      hueRotate: 280,
    },
  },
  {
    name: "Hologram",
    icon: "👾",
    filters: {
      hueRotate: 180,
      saturation: 150,
      contrast: 110,
      opacity: 85,
      brightness: 110,
    },
  },
  {
    name: "Film Burn",
    icon: "🎞️",
    filters: {
      sepia: 70,
      hueRotate: 15,
      saturation: 130,
      brightness: 120,
      contrast: 105,
    },
  },
  {
    name: "VHS Tracking",
    icon: "📼",
    filters: {
      grayscale: 20,
      blur: 0.3,
      contrast: 115,
      saturation: 120,
      sepia: 25,
    },
  },
  {
    name: "Cyberpunk",
    icon: "🤖",
    filters: {
      hueRotate: 200,
      saturation: 180,
      contrast: 135,
      brightness: 105,
    },
  },
  {
    name: "Lofi",
    icon: "🎵",
    filters: {
      saturation: 50,
      contrast: 85,
      brightness: 108,
      sepia: 30,
      blur: 0.2,
    },
  },
];

// ─── Slider config ────────────────────────────────────────────────────────────

const SLIDER_CONFIG: {
  key: keyof Filters;
  label: string;
  min: number;
  max: number;
  step: number;
  unit: string;
}[] = [
  {
    key: "brightness",
    label: "Brightness",
    min: 0,
    max: 200,
    step: 1,
    unit: "%",
  },
  { key: "contrast", label: "Contrast", min: 0, max: 200, step: 1, unit: "%" },
  {
    key: "saturation",
    label: "Saturation",
    min: 0,
    max: 200,
    step: 1,
    unit: "%",
  },
  {
    key: "hueRotate",
    label: "Hue Rotate",
    min: 0,
    max: 360,
    step: 1,
    unit: "°",
  },
  { key: "blur", label: "Blur", min: 0, max: 20, step: 0.1, unit: "px" },
  {
    key: "grayscale",
    label: "Grayscale",
    min: 0,
    max: 100,
    step: 1,
    unit: "%",
  },
  { key: "sepia", label: "Sepia", min: 0, max: 100, step: 1, unit: "%" },
  { key: "invert", label: "Invert", min: 0, max: 100, step: 1, unit: "%" },
  { key: "opacity", label: "Opacity", min: 0, max: 100, step: 1, unit: "%" },
  {
    key: "sharpness",
    label: "Sharpness",
    min: 0,
    max: 200,
    step: 1,
    unit: "%",
  },
  {
    key: "temperature",
    label: "Temperature",
    min: -100,
    max: 100,
    step: 1,
    unit: "",
  },
  { key: "vignette", label: "Vignette", min: 0, max: 100, step: 1, unit: "%" },
];

// ─── Filter builder ───────────────────────────────────────────────────────────

function buildFilterString(f: Filters): string {
  const tempHue = (f.temperature / 100) * 30;
  const totalHue = f.hueRotate + tempHue;
  const sharpContrast = f.contrast + Math.max(0, f.sharpness - 100) * 0.5;
  return [
    `brightness(${f.brightness}%)`,
    `contrast(${sharpContrast}%)`,
    `saturate(${f.saturation}%)`,
    `hue-rotate(${totalHue}deg)`,
    `blur(${f.blur}px)`,
    `grayscale(${f.grayscale}%)`,
    `sepia(${f.sepia}%)`,
    `invert(${f.invert}%)`,
    `opacity(${f.opacity}%)`,
  ].join(" ");
}

function vignetteStyle(intensity: number): string {
  if (intensity === 0) return "none";
  const alpha = intensity / 100;
  return `radial-gradient(ellipse at center, transparent 40%, rgba(0,0,0,${alpha * 0.85}) 100%)`;
}

// ─── Component ────────────────────────────────────────────────────────────────

export default function App() {
  const [filters, setFilters] = useState<Filters>({ ...DEFAULT_FILTERS });
  const [mediaUrl, setMediaUrl] = useState<string | null>(null);
  const [mediaType, setMediaType] = useState<MediaType>("image");
  const [isDragging, setIsDragging] = useState(false);
  const [activePreset, setActivePreset] = useState("Original");
  const [isPlaying, setIsPlaying] = useState(false);
  const [videoDuration, setVideoDuration] = useState(0);
  const [videoCurrentTime, setVideoCurrentTime] = useState(0);
  const [isRecording, setIsRecording] = useState(false);
  const [exportProgress, setExportProgress] = useState(0);

  // New state
  const [activeAnimation, setActiveAnimation] = useState<AnimationId | null>(
    null,
  );
  const [playbackSpeed, setPlaybackSpeed] = useState(1);
  const [loopEnabled, setLoopEnabled] = useState(false);
  const [mirrorFlip, setMirrorFlip] = useState(false);
  const [trimStart, setTrimStart] = useState(0);
  const [trimEnd, setTrimEnd] = useState(0);
  const [trimActive, setTrimActive] = useState(false);
  const [overlayText, setOverlayText] = useState("");
  const [textFontSize, setTextFontSize] = useState(36);
  const [textColor, setTextColor] = useState("#ffffff");
  const [textX, setTextX] = useState(50);
  const [textY, setTextY] = useState(90);

  // Watermark state
  const [wmText, setWmText] = useState("@00xeditzxanime");
  const [wmImageUrl, setWmImageUrl] = useState<string | null>(null);
  const [wmImageEl, setWmImageEl] = useState<HTMLImageElement | null>(null);
  const [wmPosition, setWmPosition] = useState<
    "top-left" | "top-right" | "bottom-left" | "bottom-right" | "center"
  >("bottom-right");
  const [wmOpacity, setWmOpacity] = useState(70);
  const [wmFontSize, setWmFontSize] = useState(28);
  const [wmColor, setWmColor] = useState("#ffffff");
  const [wmEnabled, setWmEnabled] = useState(false);
  const wmFileInputRef = useRef<HTMLInputElement>(null);

  const imageRef = useRef<HTMLImageElement>(null);
  const videoRef = useRef<HTMLVideoElement>(null);
  const previewObjectUrl = useRef<string | null>(null);
  const mediaRecorderRef = useRef<MediaRecorder | null>(null);
  const rafRef = useRef<number | null>(null);

  // Inject animation keyframes
  useEffect(() => {
    const styleEl = document.createElement("style");
    styleEl.id = "anim-keyframes";
    styleEl.textContent = ANIMATION_STYLES;
    document.head.appendChild(styleEl);
    return () => {
      document.head.removeChild(styleEl);
    };
  }, []);

  useEffect(() => {
    return () => {
      if (previewObjectUrl.current)
        URL.revokeObjectURL(previewObjectUrl.current);
    };
  }, []);

  // Video time tracking
  // biome-ignore lint/correctness/useExhaustiveDependencies: videoRef is stable
  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    const onTime = () => setVideoCurrentTime(vid.currentTime);
    const onLoaded = () => {
      setVideoDuration(vid.duration);
      setTrimEnd(vid.duration);
    };
    const onEnded = () => setIsPlaying(false);
    vid.addEventListener("timeupdate", onTime);
    vid.addEventListener("loadedmetadata", onLoaded);
    vid.addEventListener("ended", onEnded);
    return () => {
      vid.removeEventListener("timeupdate", onTime);
      vid.removeEventListener("loadedmetadata", onLoaded);
      vid.removeEventListener("ended", onEnded);
    };
  }, [mediaUrl]);

  // Apply playback speed
  // biome-ignore lint/correctness/useExhaustiveDependencies: videoRef is stable
  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    vid.playbackRate = playbackSpeed;
  }, [playbackSpeed, mediaUrl]);

  // Apply loop
  // biome-ignore lint/correctness/useExhaustiveDependencies: videoRef is stable
  useEffect(() => {
    const vid = videoRef.current;
    if (!vid) return;
    vid.loop = loopEnabled;
  }, [loopEnabled, mediaUrl]);

  // Handle trim boundary during playback
  useEffect(() => {
    const vid = videoRef.current;
    if (!vid || !trimActive) return;
    const check = () => {
      if (vid.currentTime >= trimEnd) {
        vid.pause();
        setIsPlaying(false);
        vid.currentTime = trimStart;
      }
    };
    vid.addEventListener("timeupdate", check);
    return () => vid.removeEventListener("timeupdate", check);
  }, [trimActive, trimEnd, trimStart]);

  const handleFile = useCallback((file: File) => {
    const isImage = file.type.startsWith("image/");
    const isVideo =
      file.type.startsWith("video/") ||
      file.name.match(/\.(mp4|webm|mov|avi)$/i) !== null;
    if (!isImage && !isVideo) {
      toast.error("Please upload an image or video file.");
      return;
    }
    if (previewObjectUrl.current) URL.revokeObjectURL(previewObjectUrl.current);
    const url = URL.createObjectURL(file);
    previewObjectUrl.current = url;
    setMediaUrl(url);
    setMediaType(isVideo ? "video" : "image");
    setIsPlaying(false);
    setVideoCurrentTime(0);
    setVideoDuration(0);
    setTrimStart(0);
    setTrimEnd(0);
    setTrimActive(false);
    setActiveAnimation(null);
    toast.success(
      isVideo
        ? "Video loaded! Apply effects and export."
        : "Image loaded! Start editing.",
    );
  }, []);

  const onFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) handleFile(file);
    e.target.value = "";
  };

  const onDrop = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) handleFile(file);
  };

  const onDragOver = (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  };
  const onDragLeave = () => setIsDragging(false);

  const updateFilter = (key: keyof Filters, value: number) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
    setActivePreset("");
  };

  const applyPreset = (preset: (typeof PRESETS)[0]) => {
    setFilters({ ...DEFAULT_FILTERS, ...preset.filters });
    setActivePreset(preset.name);
  };

  const resetFilters = () => {
    setFilters({ ...DEFAULT_FILTERS });
    setActivePreset("Original");
    setActiveAnimation(null);
    setPlaybackSpeed(1);
    setLoopEnabled(false);
    setMirrorFlip(false);
    setTrimActive(false);
    setOverlayText("");
    toast.success("All settings reset to default.");
  };

  const togglePlay = () => {
    const vid = videoRef.current;
    if (!vid) return;
    if (vid.paused) {
      if (trimActive && vid.currentTime >= trimEnd) vid.currentTime = trimStart;
      vid.play();
      setIsPlaying(true);
    } else {
      vid.pause();
      setIsPlaying(false);
    }
  };

  const seekVideo = (time: number) => {
    const vid = videoRef.current;
    if (!vid) return;
    vid.currentTime = time;
    setVideoCurrentTime(time);
  };

  const formatTime = (s: number) => {
    const m = Math.floor(s / 60);
    const sec = Math.floor(s % 60);
    return `${m}:${sec.toString().padStart(2, "0")}`;
  };

  const drawTextOnCanvas = (
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
  ) => {
    if (!overlayText) return;
    ctx.font = `bold ${textFontSize}px Satoshi, sans-serif`;
    ctx.fillStyle = textColor;
    ctx.textAlign = "center";
    ctx.textBaseline = "alphabetic";
    const x = (textX / 100) * w;
    const y = (textY / 100) * h;
    ctx.fillText(overlayText, x, y);
  };

  const drawWatermarkOnCanvas = (
    ctx: CanvasRenderingContext2D,
    w: number,
    h: number,
  ) => {
    if (!wmEnabled) return;
    ctx.save();
    ctx.globalAlpha = wmOpacity / 100;
    const pad = 18;
    let x = pad;
    let y = pad;
    const align: CanvasTextAlign = "left";
    let baseline: CanvasTextBaseline = "top";
    if (wmPosition === "top-left") {
      x = pad;
      y = pad;
    } else if (wmPosition === "top-right") {
      x = w - pad;
      y = pad;
      ctx.textAlign = "right";
    } else if (wmPosition === "bottom-left") {
      x = pad;
      y = h - pad;
      baseline = "bottom";
    } else if (wmPosition === "bottom-right") {
      x = w - pad;
      y = h - pad;
      ctx.textAlign = "right";
      baseline = "bottom";
    } else {
      x = w / 2;
      y = h / 2;
      ctx.textAlign = "center";
      baseline = "middle";
    }
    if (wmImageEl) {
      const imgW = Math.min(120, w * 0.15);
      const imgH = (wmImageEl.naturalHeight / wmImageEl.naturalWidth) * imgW;
      let ix = x;
      let iy = y;
      if (wmPosition === "top-right") ix = x - imgW;
      else if (wmPosition === "bottom-right") ix = x - imgW;
      else if (wmPosition === "bottom-left") iy = y - imgH;
      else if (wmPosition === "center") {
        ix = x - imgW / 2;
        iy = y - imgH / 2;
      }
      ctx.drawImage(wmImageEl, ix, iy, imgW, imgH);
    } else if (wmText) {
      ctx.font = `bold ${wmFontSize}px Satoshi, sans-serif`;
      ctx.fillStyle = wmColor;
      ctx.textAlign =
        wmPosition === "top-right" || wmPosition === "bottom-right"
          ? "right"
          : wmPosition === "center"
            ? "center"
            : align;
      ctx.textBaseline = baseline;
      // Shadow for legibility
      ctx.shadowColor = "rgba(0,0,0,0.6)";
      ctx.shadowBlur = 4;
      ctx.fillText(wmText, x, y);
    }
    ctx.restore();
  };

  // ── Image download ──
  const downloadImage = async () => {
    if (!mediaUrl || !imageRef.current) {
      toast.error("Please upload an image first.");
      return;
    }
    const img = imageRef.current;
    const canvas = document.createElement("canvas");
    canvas.width = img.naturalWidth;
    canvas.height = img.naturalHeight;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;
    ctx.filter = buildFilterString(filters);
    if (mirrorFlip) {
      ctx.translate(canvas.width, 0);
      ctx.scale(-1, 1);
    }
    ctx.drawImage(img, 0, 0);
    if (mirrorFlip) ctx.setTransform(1, 0, 0, 1, 0, 0);
    if (filters.vignette > 0) {
      const grad = ctx.createRadialGradient(
        canvas.width / 2,
        canvas.height / 2,
        canvas.width * 0.25,
        canvas.width / 2,
        canvas.height / 2,
        canvas.width * 0.75,
      );
      const alpha = (filters.vignette / 100) * 0.85;
      grad.addColorStop(0, "rgba(0,0,0,0)");
      grad.addColorStop(1, `rgba(0,0,0,${alpha})`);
      ctx.filter = "none";
      ctx.fillStyle = grad;
      ctx.fillRect(0, 0, canvas.width, canvas.height);
    }
    ctx.filter = "none";
    drawTextOnCanvas(ctx, canvas.width, canvas.height);
    drawWatermarkOnCanvas(ctx, canvas.width, canvas.height);
    const link = document.createElement("a");
    link.download = "edited-image.png";
    link.href = canvas.toDataURL("image/png");
    link.click();
    toast.success("Image downloaded!");
  };

  // ── Video export ──
  const downloadVideo = () => {
    const vid = videoRef.current;
    if (!vid || !mediaUrl) {
      toast.error("Please upload a video first.");
      return;
    }
    if (isRecording) return;

    const canvas = document.createElement("canvas");
    canvas.width = vid.videoWidth || 1280;
    canvas.height = vid.videoHeight || 720;
    const ctx = canvas.getContext("2d");
    if (!ctx) return;

    const chunks: BlobPart[] = [];
    const stream = canvas.captureStream(30);
    const mimeType = MediaRecorder.isTypeSupported("video/webm;codecs=vp9")
      ? "video/webm;codecs=vp9"
      : "video/webm";
    const recorder = new MediaRecorder(stream, { mimeType });
    mediaRecorderRef.current = recorder;

    recorder.ondataavailable = (e) => {
      if (e.data.size > 0) chunks.push(e.data);
    };
    recorder.onstop = () => {
      const blob = new Blob(chunks, { type: mimeType });
      const url = URL.createObjectURL(blob);
      const link = document.createElement("a");
      link.download = "edited-video.webm";
      link.href = url;
      link.click();
      setTimeout(() => URL.revokeObjectURL(url), 5000);
      setIsRecording(false);
      setExportProgress(0);
      toast.success("Video exported!");
    };

    setIsRecording(true);
    setExportProgress(0);

    const startTime = trimActive ? trimStart : 0;
    const endTime = trimActive ? trimEnd : vid.duration || 10;
    const duration = endTime - startTime;
    vid.currentTime = startTime;

    vid
      .play()
      .then(() => {
        recorder.start(100);
        const exportStart = performance.now();

        const drawFrame = () => {
          if (recorder.state !== "recording") return;
          const elapsed = (performance.now() - exportStart) / 1000;
          const progress = Math.min((elapsed / duration) * 100, 100);
          setExportProgress(progress);

          ctx.filter = buildFilterString(filters);
          if (mirrorFlip) {
            ctx.save();
            ctx.translate(canvas.width, 0);
            ctx.scale(-1, 1);
          }
          ctx.drawImage(vid, 0, 0, canvas.width, canvas.height);
          if (mirrorFlip) ctx.restore();

          if (filters.vignette > 0) {
            const grad = ctx.createRadialGradient(
              canvas.width / 2,
              canvas.height / 2,
              canvas.width * 0.2,
              canvas.width / 2,
              canvas.height / 2,
              canvas.width * 0.75,
            );
            const alpha = (filters.vignette / 100) * 0.85;
            grad.addColorStop(0, "rgba(0,0,0,0)");
            grad.addColorStop(1, `rgba(0,0,0,${alpha})`);
            ctx.filter = "none";
            ctx.fillStyle = grad;
            ctx.fillRect(0, 0, canvas.width, canvas.height);
          }

          ctx.filter = "none";
          drawTextOnCanvas(ctx, canvas.width, canvas.height);
          drawWatermarkOnCanvas(ctx, canvas.width, canvas.height);

          if (
            vid.ended ||
            elapsed >= duration ||
            (trimActive && vid.currentTime >= endTime)
          ) {
            recorder.stop();
            vid.pause();
            setIsPlaying(false);
            return;
          }
          rafRef.current = requestAnimationFrame(drawFrame);
        };

        rafRef.current = requestAnimationFrame(drawFrame);
      })
      .catch(() => {
        setIsRecording(false);
        toast.error("Could not start video playback for export.");
      });
  };

  const cancelExport = () => {
    if (rafRef.current) cancelAnimationFrame(rafRef.current);
    mediaRecorderRef.current?.stop();
    setIsRecording(false);
    setExportProgress(0);
    videoRef.current?.pause();
    setIsPlaying(false);
    toast.info("Export cancelled.");
  };

  const filterString = buildFilterString(filters);

  const animClass = activeAnimation ? `anim-${activeAnimation}` : "";

  // Mirror + animation transform combining logic
  const mirrorTransform = mirrorFlip ? "scaleX(-1)" : "";

  const handleDownload = () => {
    if (mediaType === "video") downloadVideo();
    else downloadImage();
  };

  const ToolToggleButton = ({
    active,
    onClick,
    children,
    ocid,
  }: {
    active: boolean;
    onClick: () => void;
    children: React.ReactNode;
    ocid: string;
  }) => (
    <button
      type="button"
      onClick={onClick}
      data-ocid={ocid}
      className="px-3 py-2 rounded-lg text-xs font-medium transition-all"
      style={{
        background: active ? "oklch(0.25 0.10 290)" : "oklch(0.18 0.012 260)",
        border: `1px solid ${active ? "oklch(0.50 0.20 285)" : "oklch(0.28 0.015 260)"}`,
        color: active ? "oklch(0.80 0.18 285)" : "oklch(0.65 0.02 260)",
        boxShadow: active ? "0 0 10px oklch(0.50 0.20 285 / 0.3)" : "none",
      }}
    >
      {children}
    </button>
  );

  return (
    <div
      className="min-h-screen flex flex-col"
      style={{ background: "oklch(0.12 0.008 260)" }}
    >
      <Toaster position="top-right" />

      {/* Header */}
      <header
        className="flex items-center justify-between px-6 py-4 border-b"
        style={{
          borderColor: "oklch(0.22 0.015 260)",
          background: "oklch(0.14 0.010 260)",
        }}
      >
        <div className="flex items-center gap-3">
          <div
            className="w-8 h-8 rounded-lg flex items-center justify-center"
            style={{
              background:
                "linear-gradient(135deg, oklch(0.55 0.25 250), oklch(0.60 0.22 290))",
            }}
          >
            <Sparkles className="w-4 h-4 text-white" />
          </div>
          <span
            className="font-display font-bold text-lg"
            style={{ color: "oklch(0.92 0.01 260)" }}
          >
            00xeditzxanime
          </span>
          <span
            className="text-xs px-2 py-0.5 rounded-full"
            style={{
              background: "oklch(0.22 0.06 290)",
              color: "oklch(0.72 0.18 285)",
              border: "1px solid oklch(0.30 0.08 290)",
            }}
          >
            Pro Editor
          </span>
        </div>
        <div className="flex items-center gap-2">
          <Button
            variant="outline"
            size="sm"
            onClick={resetFilters}
            data-ocid="editor.reset_button"
            className="gap-2"
            style={{
              background: "oklch(0.18 0.012 260)",
              borderColor: "oklch(0.28 0.015 260)",
              color: "oklch(0.75 0.02 260)",
            }}
          >
            <RotateCcw className="w-3.5 h-3.5" />
            Reset
          </Button>
          {isRecording ? (
            <Button
              size="sm"
              onClick={cancelExport}
              data-ocid="editor.cancel_button"
              className="gap-2"
              style={{
                background: "oklch(0.45 0.20 25)",
                color: "white",
                border: "none",
              }}
            >
              <span className="w-2 h-2 rounded-full bg-white animate-pulse" />
              Recording... {Math.round(exportProgress)}%
            </Button>
          ) : (
            <Button
              size="sm"
              onClick={handleDownload}
              disabled={!mediaUrl}
              data-ocid="editor.download_button"
              className="gap-2"
              style={{
                background: mediaUrl
                  ? "linear-gradient(135deg, oklch(0.55 0.25 250), oklch(0.60 0.22 290))"
                  : "oklch(0.22 0.015 260)",
                color: mediaUrl ? "white" : "oklch(0.45 0.02 260)",
                border: "none",
              }}
            >
              <Download className="w-3.5 h-3.5" />
              {mediaType === "video" ? "Export Video" : "Download PNG"}
            </Button>
          )}
        </div>
      </header>

      {/* Export progress bar */}
      <AnimatePresence>
        {isRecording && (
          <motion.div
            initial={{ height: 0, opacity: 0 }}
            animate={{ height: "auto", opacity: 1 }}
            exit={{ height: 0, opacity: 0 }}
            className="overflow-hidden"
          >
            <div
              className="px-6 py-2"
              style={{ background: "oklch(0.14 0.010 260)" }}
            >
              <div className="flex items-center gap-3">
                <span
                  className="text-xs"
                  style={{ color: "oklch(0.65 0.15 280)" }}
                  data-ocid="editor.loading_state"
                >
                  Exporting video with effects...
                </span>
                <Progress value={exportProgress} className="flex-1 h-1.5" />
                <span
                  className="text-xs font-mono"
                  style={{ color: "oklch(0.65 0.15 280)" }}
                >
                  {Math.round(exportProgress)}%
                </span>
              </div>
            </div>
          </motion.div>
        )}
      </AnimatePresence>

      {/* Main layout */}
      <div className="flex flex-1 overflow-hidden">
        {/* Sidebar */}
        <aside
          className="w-80 flex-shrink-0 flex flex-col border-r overflow-y-auto"
          style={{
            borderColor: "oklch(0.22 0.015 260)",
            background: "oklch(0.14 0.010 260)",
          }}
        >
          <Tabs defaultValue="manual" className="flex flex-col flex-1">
            <TabsList
              className="mx-3 mt-4 rounded-lg grid grid-cols-4"
              style={{ background: "oklch(0.18 0.012 260)" }}
              data-ocid="editor.tab"
            >
              <TabsTrigger
                value="manual"
                className="gap-1 text-xs px-2"
                data-ocid="editor.manual_tab"
              >
                <SlidersHorizontal className="w-3 h-3" />
                <span className="hidden sm:inline">Manual</span>
              </TabsTrigger>
              <TabsTrigger
                value="presets"
                className="gap-1 text-xs px-2"
                data-ocid="editor.presets_tab"
              >
                <Sparkles className="w-3 h-3" />
                <span className="hidden sm:inline">Presets</span>
              </TabsTrigger>
              <TabsTrigger
                value="animate"
                className="gap-1 text-xs px-2"
                data-ocid="editor.animate_tab"
              >
                <Wand2 className="w-3 h-3" />
                <span className="hidden sm:inline">Animate</span>
              </TabsTrigger>
              <TabsTrigger
                value="tools"
                className="gap-1 text-xs px-2"
                data-ocid="editor.tools_tab"
              >
                <Wrench className="w-3 h-3" />
                <span className="hidden sm:inline">Tools</span>
              </TabsTrigger>
            </TabsList>

            {/* Manual Sliders */}
            <TabsContent
              value="manual"
              className="flex-1 px-4 pb-4 mt-3 space-y-4"
            >
              {SLIDER_CONFIG.map((cfg) => {
                const sliderId = `slider-${cfg.key}`;
                const val = filters[cfg.key];
                return (
                  <motion.div
                    key={cfg.key}
                    initial={{ opacity: 0, x: -8 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ duration: 0.2 }}
                    className="space-y-2"
                  >
                    <div className="flex items-center justify-between">
                      <label
                        htmlFor={sliderId}
                        className="text-xs font-medium"
                        style={{ color: "oklch(0.70 0.02 260)" }}
                      >
                        {cfg.label}
                      </label>
                      <span
                        className="text-xs font-mono px-1.5 py-0.5 rounded"
                        style={{
                          background: "oklch(0.20 0.04 290)",
                          color: "oklch(0.72 0.18 285)",
                        }}
                      >
                        {typeof val === "number"
                          ? val.toFixed(cfg.step < 1 ? 1 : 0)
                          : val}
                        {cfg.unit}
                      </span>
                    </div>
                    <Slider
                      id={sliderId}
                      min={cfg.min}
                      max={cfg.max}
                      step={cfg.step}
                      value={[val]}
                      onValueChange={([v]) => updateFilter(cfg.key, v)}
                      data-ocid={`editor.${cfg.key}_input`}
                      className="w-full"
                    />
                  </motion.div>
                );
              })}
            </TabsContent>

            {/* Presets */}
            <TabsContent value="presets" className="px-4 pb-4 mt-3">
              <div className="grid grid-cols-2 gap-2">
                {PRESETS.map((preset) => (
                  <motion.button
                    key={preset.name}
                    whileHover={{ scale: 1.03 }}
                    whileTap={{ scale: 0.97 }}
                    onClick={() => applyPreset(preset)}
                    data-ocid="editor.preset_button"
                    className={`preset-btn rounded-lg p-3 text-left cursor-pointer ${activePreset === preset.name ? "active" : ""}`}
                  >
                    <div className="text-xl mb-1">{preset.icon}</div>
                    <div
                      className="text-xs font-medium"
                      style={{
                        color:
                          activePreset === preset.name
                            ? "oklch(0.72 0.18 285)"
                            : "oklch(0.80 0.015 260)",
                      }}
                    >
                      {preset.name}
                    </div>
                  </motion.button>
                ))}
              </div>
            </TabsContent>

            {/* Animate Tab */}
            <TabsContent value="animate" className="px-4 pb-4 mt-3">
              {!mediaUrl || mediaType !== "video" ? (
                <div
                  className="rounded-xl p-4 text-center"
                  style={{
                    background: "oklch(0.16 0.015 260)",
                    border: "1px solid oklch(0.24 0.015 260)",
                  }}
                  data-ocid="animate.empty_state"
                >
                  <div className="text-3xl mb-2">🎬</div>
                  <p
                    className="text-xs"
                    style={{ color: "oklch(0.55 0.02 260)" }}
                  >
                    Upload a video to animate
                  </p>
                </div>
              ) : (
                <>
                  <p
                    className="text-xs mb-3"
                    style={{ color: "oklch(0.55 0.02 260)" }}
                  >
                    Select an animation effect for live preview
                  </p>
                  <div className="grid grid-cols-2 gap-2">
                    {ANIMATIONS.map((anim) => (
                      <motion.button
                        key={anim.id}
                        whileHover={{ scale: 1.03 }}
                        whileTap={{ scale: 0.97 }}
                        onClick={() =>
                          setActiveAnimation((prev) =>
                            prev === anim.id ? null : anim.id,
                          )
                        }
                        data-ocid="animate.toggle"
                        className="rounded-xl p-3 text-left cursor-pointer transition-all"
                        style={{
                          background:
                            activeAnimation === anim.id
                              ? "oklch(0.22 0.08 290)"
                              : "oklch(0.18 0.012 260)",
                          border: `1px solid ${activeAnimation === anim.id ? "oklch(0.55 0.22 285)" : "oklch(0.26 0.015 260)"}`,
                          boxShadow:
                            activeAnimation === anim.id
                              ? "0 0 12px oklch(0.55 0.22 285 / 0.35)"
                              : "none",
                        }}
                      >
                        <div className="text-xl mb-1">{anim.emoji}</div>
                        <div
                          className="text-xs font-medium"
                          style={{
                            color:
                              activeAnimation === anim.id
                                ? "oklch(0.78 0.18 285)"
                                : "oklch(0.70 0.015 260)",
                          }}
                        >
                          {anim.label}
                        </div>
                      </motion.button>
                    ))}
                  </div>
                  {activeAnimation && (
                    <button
                      type="button"
                      onClick={() => setActiveAnimation(null)}
                      data-ocid="animate.cancel_button"
                      className="mt-3 w-full text-xs py-2 rounded-lg transition-all"
                      style={{
                        background: "oklch(0.18 0.012 260)",
                        border: "1px solid oklch(0.28 0.015 260)",
                        color: "oklch(0.55 0.02 260)",
                      }}
                    >
                      ✕ Clear Animation
                    </button>
                  )}
                </>
              )}
            </TabsContent>

            {/* Tools Tab */}
            <TabsContent value="tools" className="px-4 pb-4 mt-3 space-y-5">
              {/* Speed */}
              {mediaType === "video" && (
                <div className="space-y-2">
                  <p
                    className="text-xs font-semibold"
                    style={{ color: "oklch(0.75 0.04 260)" }}
                  >
                    ⚡ Speed
                  </p>
                  <div className="flex items-center justify-between">
                    <span
                      className="text-xs"
                      style={{ color: "oklch(0.55 0.02 260)" }}
                    >
                      Playback Speed
                    </span>
                    <span
                      className="text-xs font-mono px-1.5 py-0.5 rounded"
                      style={{
                        background: "oklch(0.20 0.04 290)",
                        color: "oklch(0.72 0.18 285)",
                      }}
                    >
                      {playbackSpeed}x
                    </span>
                  </div>
                  <Slider
                    min={0.25}
                    max={4}
                    step={0.25}
                    value={[playbackSpeed]}
                    onValueChange={([v]) => setPlaybackSpeed(v)}
                    data-ocid="tools.speed_input"
                    className="w-full"
                  />
                  <div
                    className="flex justify-between text-xs"
                    style={{ color: "oklch(0.40 0.015 260)" }}
                  >
                    <span>0.25x</span>
                    <span>1x</span>
                    <span>2x</span>
                    <span>4x</span>
                  </div>
                </div>
              )}

              {/* Loop & Mirror toggles */}
              {mediaType === "video" && (
                <div className="space-y-2">
                  <p
                    className="text-xs font-semibold"
                    style={{ color: "oklch(0.75 0.04 260)" }}
                  >
                    🔄 Playback
                  </p>
                  <div className="flex gap-2">
                    <ToolToggleButton
                      active={loopEnabled}
                      onClick={() => setLoopEnabled((v) => !v)}
                      ocid="tools.loop_toggle"
                    >
                      🔁 Loop {loopEnabled ? "ON" : "OFF"}
                    </ToolToggleButton>
                    <ToolToggleButton
                      active={mirrorFlip}
                      onClick={() => setMirrorFlip((v) => !v)}
                      ocid="tools.mirror_toggle"
                    >
                      🪞 Mirror {mirrorFlip ? "ON" : "OFF"}
                    </ToolToggleButton>
                  </div>
                </div>
              )}

              {/* Mirror for images */}
              {mediaType === "image" && (
                <div className="space-y-2">
                  <p
                    className="text-xs font-semibold"
                    style={{ color: "oklch(0.75 0.04 260)" }}
                  >
                    🪞 Transform
                  </p>
                  <ToolToggleButton
                    active={mirrorFlip}
                    onClick={() => setMirrorFlip((v) => !v)}
                    ocid="tools.mirror_toggle"
                  >
                    🪞 Mirror {mirrorFlip ? "ON" : "OFF"}
                  </ToolToggleButton>
                </div>
              )}

              {/* Trim */}
              {mediaType === "video" && videoDuration > 0 && (
                <div className="space-y-3">
                  <div className="flex items-center justify-between">
                    <p
                      className="text-xs font-semibold"
                      style={{ color: "oklch(0.75 0.04 260)" }}
                    >
                      ✂️ Trim
                    </p>
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={trimActive}
                        onCheckedChange={setTrimActive}
                        data-ocid="tools.trim_switch"
                      />
                      <Label
                        className="text-xs"
                        style={{ color: "oklch(0.55 0.02 260)" }}
                      >
                        {trimActive ? "Active" : "Off"}
                      </Label>
                    </div>
                  </div>
                  <div
                    className="space-y-2"
                    style={{
                      opacity: trimActive ? 1 : 0.4,
                      pointerEvents: trimActive ? "auto" : "none",
                    }}
                  >
                    <div className="flex items-center justify-between">
                      <span
                        className="text-xs"
                        style={{ color: "oklch(0.55 0.02 260)" }}
                      >
                        Start
                      </span>
                      <span
                        className="text-xs font-mono"
                        style={{ color: "oklch(0.65 0.15 280)" }}
                      >
                        {formatTime(trimStart)}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={videoDuration}
                      step={0.1}
                      value={trimStart}
                      onChange={(e) => {
                        const v = Number(e.target.value);
                        setTrimStart(Math.min(v, trimEnd - 0.1));
                      }}
                      className="w-full h-1 rounded-full cursor-pointer"
                      style={{ accentColor: "oklch(0.60 0.22 290)" }}
                      data-ocid="tools.trim_start_input"
                    />
                    <div className="flex items-center justify-between">
                      <span
                        className="text-xs"
                        style={{ color: "oklch(0.55 0.02 260)" }}
                      >
                        End
                      </span>
                      <span
                        className="text-xs font-mono"
                        style={{ color: "oklch(0.65 0.15 280)" }}
                      >
                        {formatTime(trimEnd)}
                      </span>
                    </div>
                    <input
                      type="range"
                      min={0}
                      max={videoDuration}
                      step={0.1}
                      value={trimEnd}
                      onChange={(e) => {
                        const v = Number(e.target.value);
                        setTrimEnd(Math.max(v, trimStart + 0.1));
                      }}
                      className="w-full h-1 rounded-full cursor-pointer"
                      style={{ accentColor: "oklch(0.60 0.22 290)" }}
                      data-ocid="tools.trim_end_input"
                    />
                    {/* Visual trim bar */}
                    <div
                      className="relative h-3 rounded-full mt-1"
                      style={{ background: "oklch(0.20 0.012 260)" }}
                    >
                      <div
                        className="absolute h-full rounded-full"
                        style={{
                          left: `${(trimStart / videoDuration) * 100}%`,
                          width: `${((trimEnd - trimStart) / videoDuration) * 100}%`,
                          background:
                            "linear-gradient(90deg, oklch(0.55 0.25 250), oklch(0.60 0.22 290))",
                        }}
                      />
                    </div>
                    <p
                      className="text-xs"
                      style={{ color: "oklch(0.45 0.015 260)" }}
                    >
                      Duration: {formatTime(trimEnd - trimStart)}
                    </p>
                  </div>
                </div>
              )}

              {/* Text Overlay */}
              <div className="space-y-3">
                <p
                  className="text-xs font-semibold"
                  style={{ color: "oklch(0.75 0.04 260)" }}
                >
                  💬 Text Overlay
                </p>
                <input
                  type="text"
                  value={overlayText}
                  onChange={(e) => setOverlayText(e.target.value)}
                  placeholder="Enter overlay text..."
                  data-ocid="tools.text_input"
                  className="w-full rounded-lg px-3 py-2 text-xs outline-none"
                  style={{
                    background: "oklch(0.18 0.012 260)",
                    border: "1px solid oklch(0.28 0.015 260)",
                    color: "oklch(0.85 0.015 260)",
                  }}
                />
                {overlayText && (
                  <>
                    <div className="space-y-1">
                      <div className="flex justify-between">
                        <span
                          className="text-xs"
                          style={{ color: "oklch(0.55 0.02 260)" }}
                        >
                          Font Size
                        </span>
                        <span
                          className="text-xs font-mono"
                          style={{ color: "oklch(0.65 0.15 280)" }}
                        >
                          {textFontSize}px
                        </span>
                      </div>
                      <Slider
                        min={12}
                        max={120}
                        step={1}
                        value={[textFontSize]}
                        onValueChange={([v]) => setTextFontSize(v)}
                        data-ocid="tools.font_size_input"
                      />
                    </div>
                    <div className="flex items-center gap-3">
                      <span
                        className="text-xs"
                        style={{ color: "oklch(0.55 0.02 260)" }}
                      >
                        Color
                      </span>
                      <input
                        type="color"
                        value={textColor}
                        onChange={(e) => setTextColor(e.target.value)}
                        data-ocid="tools.text_color_input"
                        className="w-8 h-8 rounded cursor-pointer border-0 bg-transparent"
                      />
                    </div>
                    <div className="space-y-1">
                      <div className="flex justify-between">
                        <span
                          className="text-xs"
                          style={{ color: "oklch(0.55 0.02 260)" }}
                        >
                          X Position
                        </span>
                        <span
                          className="text-xs font-mono"
                          style={{ color: "oklch(0.65 0.15 280)" }}
                        >
                          {textX}%
                        </span>
                      </div>
                      <Slider
                        min={0}
                        max={100}
                        step={1}
                        value={[textX]}
                        onValueChange={([v]) => setTextX(v)}
                        data-ocid="tools.text_x_input"
                      />
                    </div>
                    <div className="space-y-1">
                      <div className="flex justify-between">
                        <span
                          className="text-xs"
                          style={{ color: "oklch(0.55 0.02 260)" }}
                        >
                          Y Position
                        </span>
                        <span
                          className="text-xs font-mono"
                          style={{ color: "oklch(0.65 0.15 280)" }}
                        >
                          {textY}%
                        </span>
                      </div>
                      <Slider
                        min={0}
                        max={100}
                        step={1}
                        value={[textY]}
                        onValueChange={([v]) => setTextY(v)}
                        data-ocid="tools.text_y_input"
                      />
                    </div>
                  </>
                )}
              </div>

              {/* ─── Watermark ─────────────────────────────────────── */}
              <div className="space-y-3">
                <div className="flex items-center justify-between">
                  <p
                    className="text-xs font-semibold"
                    style={{ color: "oklch(0.75 0.04 260)" }}
                  >
                    💧 ওয়াটারমার্ক
                  </p>
                  <div className="flex items-center gap-2">
                    <Switch
                      checked={wmEnabled}
                      onCheckedChange={setWmEnabled}
                      data-ocid="watermark.toggle"
                    />
                    <Label
                      className="text-xs"
                      style={{ color: "oklch(0.55 0.02 260)" }}
                    >
                      {wmEnabled ? "চালু" : "বন্ধ"}
                    </Label>
                  </div>
                </div>
                <div
                  className="space-y-3 transition-all"
                  style={{
                    opacity: wmEnabled ? 1 : 0.35,
                    pointerEvents: wmEnabled ? "auto" : "none",
                  }}
                >
                  {/* Text input */}
                  <div className="space-y-1">
                    <span
                      className="text-xs"
                      style={{ color: "oklch(0.55 0.02 260)" }}
                    >
                      Watermark Text
                    </span>
                    <input
                      type="text"
                      value={wmText}
                      onChange={(e) => {
                        setWmText(e.target.value);
                        setWmImageUrl(null);
                        setWmImageEl(null);
                      }}
                      placeholder="@00xeditzxanime"
                      data-ocid="watermark.input"
                      className="w-full px-3 py-2 rounded-lg text-sm outline-none"
                      style={{
                        background: "oklch(0.18 0.012 260)",
                        border: "1px solid oklch(0.28 0.015 260)",
                        color: "oklch(0.85 0.02 260)",
                      }}
                    />
                  </div>

                  {/* Image upload */}
                  <div className="space-y-1">
                    <span
                      className="text-xs"
                      style={{ color: "oklch(0.55 0.02 260)" }}
                    >
                      অথবা লোগো আপলোড করো (PNG)
                    </span>
                    <input
                      ref={wmFileInputRef}
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(e) => {
                        const file = e.target.files?.[0];
                        if (!file) return;
                        const url = URL.createObjectURL(file);
                        setWmImageUrl(url);
                        setWmText("");
                        const img = new Image();
                        img.onload = () => setWmImageEl(img);
                        img.src = url;
                        e.target.value = "";
                      }}
                    />
                    <button
                      type="button"
                      onClick={() => wmFileInputRef.current?.click()}
                      data-ocid="watermark.upload_button"
                      className="w-full py-2 rounded-lg text-xs font-medium flex items-center justify-center gap-2 transition-all"
                      style={{
                        background: wmImageUrl
                          ? "oklch(0.20 0.06 290)"
                          : "oklch(0.18 0.012 260)",
                        border: `1px solid ${wmImageUrl ? "oklch(0.40 0.15 285)" : "oklch(0.28 0.015 260)"}`,
                        color: wmImageUrl
                          ? "oklch(0.75 0.18 285)"
                          : "oklch(0.60 0.02 260)",
                      }}
                    >
                      {wmImageUrl ? "✅ লোগো লোড হয়েছে" : "📁 লোগো আপলোড"}
                    </button>
                    {wmImageUrl && (
                      <button
                        type="button"
                        onClick={() => {
                          setWmImageUrl(null);
                          setWmImageEl(null);
                        }}
                        data-ocid="watermark.cancel_button"
                        className="w-full py-1 rounded-lg text-xs transition-all"
                        style={{
                          background: "oklch(0.18 0.012 260)",
                          border: "1px solid oklch(0.28 0.015 260)",
                          color: "oklch(0.50 0.02 260)",
                        }}
                      >
                        ✕ লোগো সরাও
                      </button>
                    )}
                  </div>

                  {/* Position */}
                  <div className="space-y-1">
                    <span
                      className="text-xs"
                      style={{ color: "oklch(0.55 0.02 260)" }}
                    >
                      Position
                    </span>
                    <div className="grid grid-cols-3 gap-1">
                      {(
                        [
                          "top-left",
                          "top-right",
                          "bottom-left",
                          "bottom-right",
                          "center",
                        ] as const
                      ).map((pos) => (
                        <button
                          key={pos}
                          type="button"
                          onClick={() => setWmPosition(pos)}
                          data-ocid={`watermark.${pos.replace("-", "_")}_button`}
                          className="py-1.5 rounded-lg text-xs font-medium transition-all"
                          style={{
                            background:
                              wmPosition === pos
                                ? "oklch(0.25 0.10 290)"
                                : "oklch(0.18 0.012 260)",
                            border: `1px solid ${wmPosition === pos ? "oklch(0.50 0.20 285)" : "oklch(0.28 0.015 260)"}`,
                            color:
                              wmPosition === pos
                                ? "oklch(0.80 0.18 285)"
                                : "oklch(0.55 0.02 260)",
                          }}
                        >
                          {pos === "top-left"
                            ? "↖ TL"
                            : pos === "top-right"
                              ? "↗ TR"
                              : pos === "bottom-left"
                                ? "↙ BL"
                                : pos === "bottom-right"
                                  ? "↘ BR"
                                  : "✛ Center"}
                        </button>
                      ))}
                    </div>
                  </div>

                  {/* Opacity */}
                  <div className="space-y-1">
                    <div className="flex justify-between">
                      <span
                        className="text-xs"
                        style={{ color: "oklch(0.55 0.02 260)" }}
                      >
                        Opacity
                      </span>
                      <span
                        className="text-xs font-mono"
                        style={{ color: "oklch(0.65 0.15 280)" }}
                      >
                        {wmOpacity}%
                      </span>
                    </div>
                    <Slider
                      min={10}
                      max={100}
                      step={5}
                      value={[wmOpacity]}
                      onValueChange={([v]) => setWmOpacity(v)}
                      data-ocid="watermark.opacity_input"
                    />
                  </div>

                  {/* Font size (text only) */}
                  {!wmImageEl && (
                    <>
                      <div className="space-y-1">
                        <div className="flex justify-between">
                          <span
                            className="text-xs"
                            style={{ color: "oklch(0.55 0.02 260)" }}
                          >
                            Font Size
                          </span>
                          <span
                            className="text-xs font-mono"
                            style={{ color: "oklch(0.65 0.15 280)" }}
                          >
                            {wmFontSize}px
                          </span>
                        </div>
                        <Slider
                          min={10}
                          max={80}
                          step={2}
                          value={[wmFontSize]}
                          onValueChange={([v]) => setWmFontSize(v)}
                          data-ocid="watermark.font_size_input"
                        />
                      </div>
                      <div className="flex items-center gap-3">
                        <span
                          className="text-xs"
                          style={{ color: "oklch(0.55 0.02 260)" }}
                        >
                          Color
                        </span>
                        <input
                          type="color"
                          value={wmColor}
                          onChange={(e) => setWmColor(e.target.value)}
                          data-ocid="watermark.color_input"
                          className="w-8 h-8 rounded cursor-pointer border-0 bg-transparent"
                        />
                      </div>
                    </>
                  )}
                </div>
              </div>
            </TabsContent>
          </Tabs>
        </aside>

        {/* Preview area */}
        <main className="flex-1 flex flex-col items-center justify-center p-6 overflow-auto">
          {!mediaUrl ? (
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.35 }}
              className="w-full max-w-lg"
            >
              <label
                htmlFor="file-upload"
                onDrop={onDrop}
                onDragOver={onDragOver}
                onDragLeave={onDragLeave}
                data-ocid="editor.dropzone"
                className="relative flex flex-col items-center justify-center gap-5 rounded-2xl border-2 border-dashed cursor-pointer transition-all py-20 px-8 text-center"
                style={{
                  borderColor: isDragging
                    ? "oklch(0.60 0.22 290)"
                    : "oklch(0.28 0.015 260)",
                  background: isDragging
                    ? "oklch(0.16 0.04 290)"
                    : "oklch(0.15 0.010 260)",
                }}
              >
                <div
                  className="w-16 h-16 rounded-2xl flex items-center justify-center"
                  style={{
                    background:
                      "linear-gradient(135deg, oklch(0.22 0.08 250), oklch(0.24 0.10 290))",
                  }}
                >
                  <Film
                    className="w-8 h-8"
                    style={{ color: "oklch(0.60 0.22 290)" }}
                  />
                </div>
                <div>
                  <p
                    className="font-display font-semibold text-lg"
                    style={{ color: "oklch(0.88 0.01 260)" }}
                  >
                    Drop your media here
                  </p>
                  <p
                    className="text-sm mt-1"
                    style={{ color: "oklch(0.55 0.02 260)" }}
                  >
                    or click to browse
                  </p>
                  <div className="flex items-center justify-center gap-2 mt-3">
                    <span
                      className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded-md"
                      style={{
                        background: "oklch(0.20 0.05 250)",
                        color: "oklch(0.65 0.15 250)",
                      }}
                    >
                      <ImageIcon className="w-3 h-3" /> IMAGE
                    </span>
                    <span
                      className="inline-flex items-center gap-1 text-xs px-2 py-1 rounded-md"
                      style={{
                        background: "oklch(0.20 0.05 290)",
                        color: "oklch(0.65 0.15 290)",
                      }}
                    >
                      <Video className="w-3 h-3" /> VIDEO
                    </span>
                  </div>
                  <p
                    className="text-xs mt-2"
                    style={{ color: "oklch(0.40 0.015 260)" }}
                  >
                    PNG, JPG, WEBP, GIF · MP4, WebM, MOV
                  </p>
                </div>
                <span
                  className="inline-flex items-center gap-2 text-sm font-medium px-4 py-2 rounded-lg pointer-events-none"
                  style={{
                    background:
                      "linear-gradient(135deg, oklch(0.55 0.25 250), oklch(0.60 0.22 290))",
                    color: "white",
                  }}
                >
                  <Upload className="w-3.5 h-3.5" />
                  Choose File
                </span>
              </label>
              <input
                id="file-upload"
                type="file"
                accept="image/*,video/*,.mov"
                className="hidden"
                onChange={onFileChange}
                data-ocid="editor.input"
              />
            </motion.div>
          ) : (
            <motion.div
              initial={{ opacity: 0, scale: 0.96 }}
              animate={{ opacity: 1, scale: 1 }}
              transition={{ duration: 0.3 }}
              className="flex flex-col items-center gap-4 w-full"
            >
              {/* Filter info strip */}
              <div
                className="flex items-center gap-2 text-xs px-3 py-2 rounded-lg w-full max-w-2xl"
                style={{
                  background: "oklch(0.15 0.010 260)",
                  border: "1px solid oklch(0.22 0.015 260)",
                }}
              >
                <span
                  className="inline-flex items-center gap-1 px-2 py-0.5 rounded-full shrink-0 font-medium"
                  style={{
                    background:
                      mediaType === "video"
                        ? "oklch(0.22 0.06 290)"
                        : "oklch(0.22 0.06 250)",
                    color:
                      mediaType === "video"
                        ? "oklch(0.72 0.18 285)"
                        : "oklch(0.72 0.18 250)",
                    border: `1px solid ${mediaType === "video" ? "oklch(0.30 0.08 290)" : "oklch(0.30 0.08 250)"}`,
                  }}
                >
                  {mediaType === "video" ? (
                    <Video className="w-2.5 h-2.5" />
                  ) : (
                    <ImageIcon className="w-2.5 h-2.5" />
                  )}
                  {mediaType === "video" ? "VIDEO" : "IMAGE"}
                </span>
                <span style={{ color: "oklch(0.55 0.02 260)" }}>Filter:</span>
                <code
                  className="flex-1 truncate"
                  style={{
                    color: "oklch(0.65 0.15 280)",
                    fontFamily: "JetBrains Mono, monospace",
                  }}
                >
                  {filterString}
                </code>
                {activePreset && (
                  <span
                    className="px-2 py-0.5 rounded-full text-xs shrink-0"
                    style={{
                      background: "oklch(0.22 0.06 290)",
                      color: "oklch(0.72 0.18 285)",
                      border: "1px solid oklch(0.30 0.08 290)",
                    }}
                  >
                    {activePreset}
                  </span>
                )}
                {activeAnimation && (
                  <span
                    className="px-2 py-0.5 rounded-full text-xs shrink-0"
                    style={{
                      background: "oklch(0.20 0.08 290)",
                      color: "oklch(0.78 0.18 285)",
                      border: "1px solid oklch(0.35 0.12 290)",
                    }}
                  >
                    🎬 {ANIMATIONS.find((a) => a.id === activeAnimation)?.label}
                  </span>
                )}
              </div>

              {/* Media preview */}
              <div
                className="relative rounded-xl overflow-hidden shadow-2xl"
                style={{ maxWidth: "100%", maxHeight: "calc(100vh - 280px)" }}
              >
                {mediaType === "image" ? (
                  <img
                    ref={imageRef}
                    src={mediaUrl}
                    alt="Preview"
                    className={`block ${animClass}`}
                    style={{
                      filter: filterString,
                      maxHeight: "calc(100vh - 280px)",
                      objectFit: "contain",
                      transform: mirrorTransform || undefined,
                    }}
                  />
                ) : (
                  <video
                    ref={videoRef}
                    src={mediaUrl}
                    className={`block ${animClass}`}
                    style={{
                      filter: filterString,
                      maxHeight: "calc(100vh - 280px)",
                      maxWidth: "100%",
                      display: "block",
                      transform: mirrorTransform || undefined,
                    }}
                    playsInline
                  >
                    <track kind="captions" />
                  </video>
                )}
                {/* Vignette overlay */}
                {filters.vignette > 0 && (
                  <div
                    className="absolute inset-0 pointer-events-none"
                    style={{ background: vignetteStyle(filters.vignette) }}
                  />
                )}
                {/* Text overlay */}
                {overlayText && (
                  <div
                    className="absolute pointer-events-none select-none"
                    style={{
                      left: `${textX}%`,
                      top: `${textY}%`,
                      transform: "translate(-50%, -50%)",
                      fontSize: `${textFontSize}px`,
                      color: textColor,
                      fontWeight: "bold",
                      textShadow: "0 2px 6px rgba(0,0,0,0.7)",
                      fontFamily: "Satoshi, sans-serif",
                      whiteSpace: "nowrap",
                    }}
                  >
                    {overlayText}
                  </div>
                )}
              </div>

              {/* Video controls */}
              {mediaType === "video" && (
                <div
                  className="w-full max-w-2xl rounded-xl p-3 space-y-2"
                  style={{
                    background: "oklch(0.15 0.010 260)",
                    border: "1px solid oklch(0.22 0.015 260)",
                  }}
                >
                  {/* Timeline */}
                  <div className="flex items-center gap-2">
                    <span
                      className="text-xs font-mono shrink-0"
                      style={{ color: "oklch(0.55 0.02 260)" }}
                    >
                      {formatTime(videoCurrentTime)}
                    </span>
                    <div className="relative flex-1">
                      <input
                        type="range"
                        min={0}
                        max={videoDuration || 100}
                        step={0.1}
                        value={videoCurrentTime}
                        onChange={(e) => seekVideo(Number(e.target.value))}
                        className="w-full h-1 rounded-full cursor-pointer"
                        data-ocid="editor.video_timeline"
                        style={{ accentColor: "oklch(0.60 0.22 290)" }}
                      />
                      {/* Trim indicator on timeline */}
                      {trimActive && videoDuration > 0 && (
                        <div
                          className="absolute top-0 h-full pointer-events-none rounded-full"
                          style={{
                            left: `${(trimStart / videoDuration) * 100}%`,
                            width: `${((trimEnd - trimStart) / videoDuration) * 100}%`,
                            background: "oklch(0.60 0.22 290 / 0.3)",
                            border: "1px solid oklch(0.60 0.22 290 / 0.6)",
                          }}
                        />
                      )}
                    </div>
                    <span
                      className="text-xs font-mono shrink-0"
                      style={{ color: "oklch(0.55 0.02 260)" }}
                    >
                      {formatTime(videoDuration)}
                    </span>
                  </div>
                  {/* Play/pause + meta */}
                  <div className="flex items-center justify-center gap-3">
                    <Button
                      size="sm"
                      variant="outline"
                      onClick={togglePlay}
                      data-ocid="editor.toggle"
                      className="gap-2 px-5"
                      style={{
                        background: "oklch(0.18 0.012 260)",
                        borderColor: "oklch(0.28 0.015 260)",
                        color: "oklch(0.85 0.015 260)",
                      }}
                    >
                      {isPlaying ? (
                        <Pause className="w-4 h-4" />
                      ) : (
                        <Play className="w-4 h-4" />
                      )}
                      {isPlaying ? "Pause" : "Play"}
                    </Button>
                    {loopEnabled && (
                      <span
                        className="text-xs"
                        style={{ color: "oklch(0.55 0.15 285)" }}
                      >
                        🔁 Loop
                      </span>
                    )}
                    {mirrorFlip && (
                      <span
                        className="text-xs"
                        style={{ color: "oklch(0.55 0.15 285)" }}
                      >
                        🪞 Mirror
                      </span>
                    )}
                    {playbackSpeed !== 1 && (
                      <span
                        className="text-xs"
                        style={{ color: "oklch(0.55 0.15 285)" }}
                      >
                        ⚡ {playbackSpeed}x
                      </span>
                    )}
                    {isRecording && (
                      <span
                        className="text-xs flex items-center gap-1.5 px-3 py-1.5 rounded-lg"
                        style={{
                          background: "oklch(0.20 0.06 25)",
                          color: "oklch(0.75 0.18 25)",
                          border: "1px solid oklch(0.30 0.08 25)",
                        }}
                        data-ocid="editor.loading_state"
                      >
                        <span className="w-1.5 h-1.5 rounded-full bg-red-400 animate-pulse" />
                        Recording…
                      </span>
                    )}
                  </div>
                </div>
              )}

              {/* Change file */}
              <label
                htmlFor="file-upload-change"
                data-ocid="editor.upload_button"
                className="text-xs flex items-center gap-1.5 px-3 py-1.5 rounded-lg transition-colors cursor-pointer"
                style={{
                  color: "oklch(0.55 0.02 260)",
                  background: "oklch(0.15 0.010 260)",
                  border: "1px solid oklch(0.22 0.015 260)",
                }}
              >
                <Upload className="w-3 h-3" />
                Change file
              </label>
              <input
                id="file-upload-change"
                type="file"
                accept="image/*,video/*,.mov"
                className="hidden"
                onChange={onFileChange}
                data-ocid="editor.input"
              />
            </motion.div>
          )}
        </main>
      </div>

      {/* Footer */}
      <footer
        className="py-3 text-center text-xs"
        style={{
          color: "oklch(0.40 0.015 260)",
          borderTop: "1px solid oklch(0.22 0.015 260)",
          background: "oklch(0.13 0.009 260)",
        }}
      >
        © {new Date().getFullYear()}. Built with love using{" "}
        <a
          href={`https://caffeine.ai?utm_source=caffeine-footer&utm_medium=referral&utm_content=${encodeURIComponent(window.location.hostname)}`}
          target="_blank"
          rel="noopener noreferrer"
          style={{ color: "oklch(0.60 0.18 285)" }}
        >
          caffeine.ai
        </a>
      </footer>
    </div>
  );
}
