import { useState } from "react";
import { useGenerateContent, useHealthCheck } from "@workspace/api-client-react";
import {
  Copy, Sparkles, Loader2, Check, RefreshCw, Trash2, Clock,
  AlignLeft, Feather, FileText, Image, Code2,
} from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { useToast } from "@/hooks/use-toast";
import { useContentHistory } from "@/hooks/use-content-history";

type OutputMode = "text" | "image" | "code";

const OUTPUT_MODES: { value: OutputMode; label: string; icon: React.ReactNode; description: string }[] = [
  { value: "text", label: "Text", icon: <FileText className="w-4 h-4" />, description: "Articles, emails, posts" },
  { value: "image", label: "Image", icon: <Image className="w-4 h-4" />, description: "AI-generated visuals" },
  { value: "code", label: "Code", icon: <Code2 className="w-4 h-4" />, description: "Scripts & snippets" },
];

const CONTENT_TYPES = [
  { value: "blog-post", label: "Blog Post" },
  { value: "social-media", label: "Social Media Post" },
  { value: "email", label: "Email" },
  { value: "product-description", label: "Product Description" },
  { value: "ad-copy", label: "Ad Copy" },
  { value: "press-release", label: "Press Release" },
  { value: "video-script", label: "Video Script" },
  { value: "landing-page", label: "Landing Page" },
];

const LANGUAGES = [
  { value: "typescript", label: "TypeScript" },
  { value: "javascript", label: "JavaScript" },
  { value: "python", label: "Python" },
  { value: "rust", label: "Rust" },
  { value: "go", label: "Go" },
  { value: "java", label: "Java" },
  { value: "csharp", label: "C#" },
  { value: "cpp", label: "C++" },
  { value: "swift", label: "Swift" },
  { value: "kotlin", label: "Kotlin" },
  { value: "sql", label: "SQL" },
  { value: "bash", label: "Bash / Shell" },
  { value: "html", label: "HTML / CSS" },
  { value: "php", label: "PHP" },
  { value: "ruby", label: "Ruby" },
];

const IMAGE_STYLES = [
  { value: "photorealistic", label: "Photorealistic", emoji: "📷" },
  { value: "illustration", label: "Illustration", emoji: "🎨" },
  { value: "watercolor", label: "Watercolor", emoji: "🌊" },
  { value: "sketch", label: "Sketch", emoji: "✏️" },
  { value: "oil painting", label: "Oil Painting", emoji: "🖼️" },
  { value: "cinematic", label: "Cinematic", emoji: "🎬" },
  { value: "minimalist", label: "Minimalist", emoji: "◻️" },
  { value: "anime", label: "Anime", emoji: "🌸" },
];

const CODE_STYLES = [
  { value: "clean and simple", label: "Clean", emoji: "🧹" },
  { value: "object-oriented with classes", label: "OOP", emoji: "🏗️" },
  { value: "functional programming", label: "Functional", emoji: "🔄" },
  { value: "heavily commented and explained", label: "Commented", emoji: "📝" },
  { value: "with unit tests", label: "With Tests", emoji: "🧪" },
  { value: "with full error handling", label: "Error Safe", emoji: "🛡️" },
  { value: "performance-optimized", label: "Optimized", emoji: "⚡" },
  { value: "beginner-friendly with explanations", label: "Beginner", emoji: "🎓" },
];

const TONES = [
  { value: "professional", label: "Professional", emoji: "💼" },
  { value: "casual", label: "Casual", emoji: "☕" },
  { value: "persuasive", label: "Persuasive", emoji: "🎯" },
  { value: "humorous", label: "Humorous", emoji: "😂" },
  { value: "formal", label: "Formal", emoji: "📋" },
  { value: "inspirational", label: "Inspirational", emoji: "✨" },
  { value: "empathetic", label: "Empathetic", emoji: "💙" },
];

const PRESETS = [
  { contentType: "blog-post", topic: "How AI is transforming the modern workplace and what it means for teams", tone: "professional", label: "AI & the Workplace", tag: "Blog" },
  { contentType: "blog-post", topic: "5 daily habits that quietly compound into extraordinary results over time", tone: "inspirational", label: "Compound Habits", tag: "Blog" },
  { contentType: "email", topic: "Announcing the launch of our new product to existing customers, highlighting key features and offering an exclusive early-access discount", tone: "professional", label: "Product Launch", tag: "Email" },
  { contentType: "email", topic: "Following up after an initial sales call — referencing their goals, reiterating how we help, and proposing a next step", tone: "persuasive", label: "Sales Follow-up", tag: "Email" },
  { contentType: "social-media", topic: "Celebrating reaching 10,000 customers — thanking the community and sharing what's coming next", tone: "casual", label: "10K Milestone", tag: "Social" },
  { contentType: "social-media", topic: "Promoting a limited-time 30% discount on our best-selling product — urgency and excitement, ends Sunday", tone: "persuasive", label: "Flash Sale", tag: "Social" },
];

function formatRelativeTime(dateString: string) {
  const date = new Date(dateString);
  const diffInSeconds = Math.floor((Date.now() - date.getTime()) / 1000);
  if (diffInSeconds < 60) return "just now";
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)}m ago`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)}h ago`;
  if (diffInSeconds < 172800) return "yesterday";
  return `${Math.floor(diffInSeconds / 86400)}d ago`;
}

export default function Home() {
  const [outputMode, setOutputMode] = useState<OutputMode>("text");
  const [contentType, setContentType] = useState("blog-post");
  const [audience, setAudience] = useState("");
  const [topic, setTopic] = useState("");
  const [tone, setTone] = useState("professional");
  const [language, setLanguage] = useState("typescript");
  const [imageStyle, setImageStyle] = useState("photorealistic");
  const [codeStyle, setCodeStyle] = useState("clean and simple");
  const [outputText, setOutputText] = useState("");
  const [outputImageData, setOutputImageData] = useState("");
  const [outputLanguage, setOutputLanguage] = useState("");
  const [hasCopied, setHasCopied] = useState(false);
  const [activeTab, setActiveTab] = useState("generator");

  const { toast } = useToast();
  const generateContent = useGenerateContent();
  const healthCheck = useHealthCheck();
  const history = useContentHistory();

  const charCount = topic.length;
  const charLimit = 300;
  const isNearLimit = charCount > 270;
  const hasOutput = outputText || outputImageData;

  const handleGenerate = () => {
    if (!topic.trim()) {
      toast({ title: "Topic required", description: "Please enter what you'd like to generate.", variant: "destructive" });
      return;
    }

    const fullTopic = audience.trim() ? `${topic} (Target audience: ${audience})` : topic;
    const imageTopic = `${topic}, ${imageStyle} style`;
    const codeTopic = `${topic} (Style: ${codeStyle})`;

    const resolvedTopic =
      outputMode === "image" ? imageTopic :
      outputMode === "code" ? codeTopic :
      fullTopic;

    generateContent.mutate(
      { data: { contentType, topic: resolvedTopic, tone, outputType: outputMode, language: outputMode === "code" ? language : undefined } },
      {
        onSuccess: (result) => {
          setOutputText(result.content ?? "");
          setOutputImageData(result.imageData ?? "");
          setOutputLanguage(result.language ?? "");
          setHasCopied(false);
          history.addEntry({
            content: result.content ?? "",
            contentType,
            topic: fullTopic,
            tone,
            outputType: outputMode,
            imageData: result.imageData,
            language: result.language,
          });
        },
        onError: () => {
          toast({ title: "Generation failed", description: "Something went wrong. Please try again.", variant: "destructive" });
        },
      }
    );
  };

  const copyToClipboard = () => {
    if (!outputText) return;
    navigator.clipboard.writeText(outputText);
    setHasCopied(true);
    toast({ title: "Copied!", description: "Content copied to clipboard." });
    setTimeout(() => setHasCopied(false), 2000);
  };

  const handleLoadPreset = (preset: typeof PRESETS[0]) => {
    setOutputMode("text");
    setContentType(preset.contentType);
    setTopic(preset.topic);
    setTone(preset.tone);
    setAudience("");
    setActiveTab("generator");
  };

  const handleLoadHistory = (entry: (typeof history.entries)[0]) => {
    setOutputMode(entry.outputType ?? "text");
    setContentType(entry.contentType);
    setTopic(entry.topic);
    setTone(entry.tone);
    setOutputText(entry.content ?? "");
    setOutputImageData(entry.imageData ?? "");
    setOutputLanguage(entry.language ?? "");
    setActiveTab("generator");
  };

  return (
    <div className="min-h-[100dvh] bg-background flex flex-col font-sans">
      <header className="w-full bg-card border-b border-border py-4 px-6 flex justify-between items-center z-10 sticky top-0">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-primary/10 flex items-center justify-center text-primary">
            <Feather className="w-5 h-5" />
          </div>
          <span className="font-bold text-xl text-foreground tracking-tight">Quill</span>
        </div>
        <div className="flex items-center gap-4">
          <div className="flex items-center gap-1.5 text-xs font-medium text-muted-foreground">
            {healthCheck.isLoading ? (
              <Loader2 className="w-3 h-3 animate-spin" />
            ) : healthCheck.isError ? (
              <div className="w-2 h-2 rounded-full bg-destructive animate-pulse" />
            ) : (
              <span className="flex items-center gap-1 text-primary/80">
                <div className="w-2 h-2 rounded-full bg-primary/80" /> live
              </span>
            )}
          </div>
          <span className="text-xs font-medium text-muted-foreground px-2.5 py-1 rounded-full bg-secondary">
            Powered by OpenAI
          </span>
        </div>
      </header>

      <main className="flex-1 w-full max-w-[700px] mx-auto py-10 px-4 flex flex-col gap-6">
        <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full flex flex-col items-center">
          <TabsList className="bg-transparent mb-6 p-0 h-auto gap-4 overflow-x-auto w-full justify-start md:justify-center border-none">
            <TabsTrigger
              value="generator"
              className="rounded-full px-5 py-2.5 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md text-sm font-semibold hover:text-primary transition-all"
              data-testid="tab-generator"
            >
              Generator
            </TabsTrigger>
            <TabsTrigger
              value="library"
              className="rounded-full px-5 py-2.5 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md text-sm font-semibold hover:text-primary transition-all"
              data-testid="tab-library"
            >
              Prompt Library
            </TabsTrigger>
            <TabsTrigger
              value="saved"
              className="rounded-full px-5 py-2.5 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md text-sm font-semibold hover:text-primary transition-all flex items-center gap-2"
              data-testid="tab-saved"
            >
              Saved
              {history.entries.length > 0 && (
                <span className="inline-flex items-center justify-center bg-primary-foreground/20 text-current rounded-full h-4 min-w-4 px-1 text-[10px] font-bold">
                  {history.entries.length}
                </span>
              )}
            </TabsTrigger>
            <TabsTrigger
              value="how-it-works"
              className="rounded-full px-5 py-2.5 data-[state=active]:bg-primary data-[state=active]:text-primary-foreground data-[state=active]:shadow-md text-sm font-semibold hover:text-primary transition-all"
              data-testid="tab-how-it-works"
            >
              How It Works
            </TabsTrigger>
          </TabsList>

          <div className="w-full bg-card rounded-2xl border border-border shadow-sm overflow-hidden">
            {/* ── GENERATOR TAB ── */}
            <TabsContent value="generator" className="m-0 focus-visible:outline-none">
              <div className="p-6 md:p-8 space-y-6">

                {/* Output mode selector */}
                <div className="space-y-2">
                  <Label className="text-sm font-semibold text-foreground">Output type</Label>
                  <div className="grid grid-cols-3 gap-3">
                    {OUTPUT_MODES.map((m) => {
                      const isSelected = outputMode === m.value;
                      return (
                        <button
                          key={m.value}
                          onClick={() => {
                            setOutputMode(m.value);
                            setOutputText("");
                            setOutputImageData("");
                          }}
                          className={`flex flex-col items-center justify-center gap-1.5 p-3 rounded-xl border transition-all duration-200 ${
                            isSelected
                              ? "border-primary bg-accent/30 shadow-sm"
                              : "border-border bg-card hover:bg-secondary hover:border-muted-foreground/30"
                          }`}
                          data-testid={`btn-mode-${m.value}`}
                        >
                          <span className={isSelected ? "text-primary" : "text-muted-foreground"}>{m.icon}</span>
                          <span className={`text-sm font-bold ${isSelected ? "text-primary" : "text-foreground"}`}>{m.label}</span>
                          <span className="text-[10px] text-muted-foreground text-center leading-tight">{m.description}</span>
                        </button>
                      );
                    })}
                  </div>
                </div>

                {/* Content type + Audience (text/image only) or Language + Style (code only) */}
                {outputMode === "code" ? (
                  <div className="space-y-4">
                    <div className="space-y-2">
                      <Label htmlFor="language" className="text-sm font-semibold text-foreground">Programming language</Label>
                      <Select value={language} onValueChange={setLanguage}>
                        <SelectTrigger id="language" className="w-full bg-background border-border text-foreground shadow-sm h-11" data-testid="select-language">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {LANGUAGES.map((l) => (
                            <SelectItem key={l.value} value={l.value}>{l.label}</SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-3">
                      <Label className="text-sm font-semibold text-foreground">Code style</Label>
                      <div className="grid grid-cols-4 gap-3">
                        {CODE_STYLES.map((s) => {
                          const isSelected = codeStyle === s.value;
                          return (
                            <button
                              key={s.value}
                              onClick={() => setCodeStyle(s.value)}
                              className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all duration-200 ${
                                isSelected
                                  ? "border-primary bg-accent/30 shadow-sm"
                                  : "border-border bg-card hover:bg-secondary hover:border-muted-foreground/30"
                              }`}
                              data-testid={`btn-codestyle-${s.value}`}
                            >
                              <span className="text-2xl mb-1">{s.emoji}</span>
                              <span className={`text-xs font-semibold text-center leading-tight ${isSelected ? "text-primary" : "text-muted-foreground"}`}>
                                {s.label}
                              </span>
                            </button>
                          );
                        })}
                      </div>
                    </div>
                  </div>
                ) : (
                  <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                    <div className="space-y-2">
                      <Label htmlFor="content-type" className="text-sm font-semibold text-foreground">Content type</Label>
                      <Select value={contentType} onValueChange={setContentType}>
                        <SelectTrigger id="content-type" className="w-full bg-background border-border text-foreground shadow-sm h-11" data-testid="select-content-type">
                          <SelectValue placeholder="Select a format" />
                        </SelectTrigger>
                        <SelectContent>
                          {CONTENT_TYPES.map((type) => (
                            <SelectItem key={type.value} value={type.value} data-testid={`option-${type.value}`}>
                              {type.label}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    </div>
                    <div className="space-y-2">
                      <Label htmlFor="target-audience" className="text-sm font-semibold text-foreground">Target audience</Label>
                      <Input
                        id="target-audience"
                        placeholder="e.g. small business owners"
                        value={audience}
                        onChange={(e) => setAudience(e.target.value)}
                        className="w-full bg-background border-border shadow-sm h-11"
                        data-testid="input-target-audience"
                      />
                    </div>
                  </div>
                )}

                {/* Topic / prompt */}
                <div className="space-y-2">
                  <Label htmlFor="topic" className="text-sm font-semibold text-foreground">
                    {outputMode === "image" ? "Image description / prompt" : outputMode === "code" ? "What to build / describe the code" : "Topic / prompt"}
                  </Label>
                  <Textarea
                    id="topic"
                    placeholder={
                      outputMode === "image"
                        ? "Describe the image you want to generate..."
                        : outputMode === "code"
                        ? "e.g. A React hook that debounces a value..."
                        : "What should this be about? Be as specific as possible..."
                    }
                    className="min-h-[120px] resize-y bg-background border-border text-foreground shadow-sm text-base p-4"
                    value={topic}
                    maxLength={charLimit}
                    onChange={(e) => setTopic(e.target.value)}
                    data-testid="input-topic"
                  />
                  <div className={`text-xs text-right font-medium mt-1 ${isNearLimit ? "text-destructive" : "text-muted-foreground"}`}>
                    {charCount} / {charLimit} characters
                  </div>
                </div>

                {/* Image style selector — only for image mode */}
                {outputMode === "image" && (
                  <div className="space-y-3">
                    <Label className="text-sm font-semibold text-foreground">Image style</Label>
                    <div className="grid grid-cols-4 gap-3">
                      {IMAGE_STYLES.map((s) => {
                        const isSelected = imageStyle === s.value;
                        return (
                          <button
                            key={s.value}
                            onClick={() => setImageStyle(s.value)}
                            className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all duration-200 ${
                              isSelected
                                ? "border-primary bg-accent/30 shadow-sm"
                                : "border-border bg-card hover:bg-secondary hover:border-muted-foreground/30"
                            }`}
                            data-testid={`btn-style-${s.value}`}
                          >
                            <span className="text-2xl mb-1">{s.emoji}</span>
                            <span className={`text-xs font-semibold text-center leading-tight ${isSelected ? "text-primary" : "text-muted-foreground"}`}>
                              {s.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                {/* Tone selector — hide for image mode */}
                {outputMode !== "image" && (
                  <div className="space-y-3">
                    <Label className="text-sm font-semibold text-foreground">Select tone</Label>
                    <div className="grid grid-cols-3 sm:grid-cols-4 gap-3">
                      {TONES.map((t) => {
                        const isSelected = tone === t.value;
                        return (
                          <button
                            key={t.value}
                            onClick={() => setTone(t.value)}
                            className={`flex flex-col items-center justify-center p-3 rounded-xl border transition-all duration-200 ${
                              isSelected
                                ? "border-primary bg-accent/30 shadow-sm"
                                : "border-border bg-card hover:bg-secondary hover:border-muted-foreground/30"
                            }`}
                            data-testid={`btn-tone-${t.value}`}
                          >
                            <span className="text-2xl mb-1">{t.emoji}</span>
                            <span className={`text-xs font-semibold ${isSelected ? "text-primary" : "text-muted-foreground"}`}>
                              {t.label}
                            </span>
                          </button>
                        );
                      })}
                    </div>
                  </div>
                )}

                <Button
                  className="w-full h-12 text-base font-bold shadow-md rounded-xl mt-4"
                  onClick={handleGenerate}
                  disabled={generateContent.isPending || !topic.trim()}
                  data-testid="button-generate"
                >
                  {generateContent.isPending ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      {outputMode === "image" ? "Painting..." : outputMode === "code" ? "Coding..." : "Crafting..."}
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5 mr-2" />
                      Generate {outputMode === "image" ? "image" : outputMode === "code" ? "code" : "content"}
                    </>
                  )}
                </Button>
              </div>

              {/* Output area */}
              {(hasOutput || generateContent.isPending) && (
                <div className="border-t border-border bg-secondary/30">
                  <div className="p-6 md:p-8">
                    {generateContent.isPending ? (
                      <div className="flex flex-col items-center justify-center py-12 text-center">
                        <Loader2 className="w-8 h-8 text-primary animate-spin mb-4" />
                        <p className="text-sm font-medium text-foreground">
                          {outputMode === "image" ? "Painting your image..." : outputMode === "code" ? "Writing your code..." : "Crafting your content..."}
                        </p>
                        <p className="text-xs text-muted-foreground mt-1">This usually takes a few seconds</p>
                      </div>
                    ) : (
                      <div className="space-y-5 animate-in slide-in-from-top-4 fade-in duration-500">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div className="flex items-center gap-3">
                            <h3 className="font-bold text-lg text-foreground">
                              {outputMode === "image" ? "Generated Image" : outputMode === "code" ? "Generated Code" : "Generated Content"}
                            </h3>
                            {outputMode === "text" && outputText && (
                              <div className="hidden sm:flex items-center gap-2">
                                <Badge variant="secondary" className="font-mono text-[10px] uppercase tracking-wider bg-background border-border">
                                  <AlignLeft className="w-3 h-3 mr-1" />
                                  {outputText.split(/\s+/).filter(Boolean).length} words
                                </Badge>
                                <Badge variant="secondary" className="font-mono text-[10px] uppercase tracking-wider bg-background border-border">
                                  <Clock className="w-3 h-3 mr-1" />
                                  {Math.ceil(outputText.split(/\s+/).filter(Boolean).length / 200)} min read
                                </Badge>
                              </div>
                            )}
                            {outputMode === "code" && outputLanguage && (
                              <Badge variant="secondary" className="font-mono text-[10px] uppercase tracking-wider bg-background border-border">
                                <Code2 className="w-3 h-3 mr-1" />
                                {outputLanguage}
                              </Badge>
                            )}
                          </div>
                          <div className="flex items-center gap-2 shrink-0">
                            <Button
                              variant="outline"
                              size="sm"
                              className="h-9 rounded-lg border-border bg-background shadow-sm hover:bg-secondary"
                              onClick={handleGenerate}
                              title="Regenerate"
                              data-testid="button-regenerate"
                            >
                              <RefreshCw className="w-4 h-4 sm:mr-2" />
                              <span className="hidden sm:inline">Regenerate</span>
                            </Button>
                            {outputMode !== "image" && (
                              <Button
                                variant="default"
                                size="sm"
                                className="h-9 rounded-lg shadow-sm"
                                onClick={copyToClipboard}
                                data-testid="button-copy"
                              >
                                {hasCopied ? (
                                  <>
                                    <Check className="w-4 h-4 sm:mr-2" />
                                    <span className="hidden sm:inline">Copied!</span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-4 h-4 sm:mr-2" />
                                    <span className="hidden sm:inline">Copy</span>
                                  </>
                                )}
                              </Button>
                            )}
                          </div>
                        </div>

                        {/* Image output */}
                        {outputMode === "image" && outputImageData && (
                          <div className="rounded-xl overflow-hidden border border-border shadow-sm">
                            <img
                              src={`data:image/png;base64,${outputImageData}`}
                              alt={topic}
                              className="w-full object-contain bg-secondary/50"
                            />
                            <div className="p-3 flex justify-end bg-background border-t border-border">
                              <a
                                href={`data:image/png;base64,${outputImageData}`}
                                download="quill-image.png"
                                className="text-xs font-medium text-primary hover:underline"
                              >
                                Download image ↓
                              </a>
                            </div>
                          </div>
                        )}

                        {/* Code output */}
                        {outputMode === "code" && outputText && (
                          <div className="rounded-xl overflow-hidden border border-border shadow-sm bg-[#1e1e2e]">
                            <div className="flex items-center justify-between px-4 py-2.5 border-b border-white/10">
                              <div className="flex gap-1.5">
                                <div className="w-3 h-3 rounded-full bg-red-500/70" />
                                <div className="w-3 h-3 rounded-full bg-yellow-500/70" />
                                <div className="w-3 h-3 rounded-full bg-green-500/70" />
                              </div>
                              <span className="text-[11px] text-white/40 font-mono">{outputLanguage || language}</span>
                            </div>
                            <pre className="p-5 overflow-x-auto text-sm leading-relaxed font-mono text-[#cdd6f4] whitespace-pre-wrap break-words max-h-[500px] overflow-y-auto">
                              <code>{outputText}</code>
                            </pre>
                          </div>
                        )}

                        {/* Text output */}
                        {outputMode === "text" && outputText && (
                          <div className="bg-background border border-border rounded-xl p-5 md:p-6 shadow-sm">
                            <div className="prose prose-sm md:prose-base max-w-none prose-p:leading-relaxed prose-headings:font-bold">
                              {outputText.split("\n").map((paragraph, idx) =>
                                paragraph ? (
                                  <p key={idx} className="text-foreground/90">{paragraph}</p>
                                ) : (
                                  <br key={idx} />
                                )
                              )}
                            </div>
                          </div>
                        )}
                      </div>
                    )}
                  </div>
                </div>
              )}
            </TabsContent>

            {/* ── PROMPT LIBRARY TAB ── */}
            <TabsContent value="library" className="m-0 p-6 md:p-8 focus-visible:outline-none">
              <div className="mb-6">
                <h3 className="font-bold text-xl text-foreground mb-2">Prompt Library</h3>
                <p className="text-sm text-muted-foreground">Select a preset to quickly get started with common use cases.</p>
              </div>
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                {PRESETS.map((preset, idx) => (
                  <Card
                    key={idx}
                    className="cursor-pointer hover:border-primary hover:shadow-md transition-all duration-200 bg-background border-border group"
                    onClick={() => handleLoadPreset(preset)}
                    data-testid={`btn-preset-${idx}`}
                  >
                    <CardHeader className="p-4 pb-2">
                      <div className="flex justify-between items-start mb-2">
                        <Badge variant="secondary" className="bg-accent text-primary text-[10px] uppercase font-bold tracking-wider rounded-md px-2 py-0.5">
                          {preset.tag}
                        </Badge>
                        <Badge variant="outline" className="text-[10px] text-muted-foreground">{preset.tone}</Badge>
                      </div>
                      <CardTitle className="text-sm font-bold group-hover:text-primary transition-colors">{preset.label}</CardTitle>
                    </CardHeader>
                    <CardContent className="p-4 pt-0">
                      <p className="text-xs text-muted-foreground line-clamp-3">{preset.topic}</p>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </TabsContent>

            {/* ── SAVED TAB ── */}
            <TabsContent value="saved" className="m-0 p-6 md:p-8 focus-visible:outline-none">
              <div className="flex items-center justify-between mb-6">
                <div>
                  <h3 className="font-bold text-xl text-foreground mb-1">Saved Generations</h3>
                  <p className="text-sm text-muted-foreground">Your recent content history.</p>
                </div>
                {history.entries.length > 0 && (
                  <Button
                    variant="ghost"
                    size="sm"
                    className="text-muted-foreground hover:text-destructive hover:bg-destructive/10 h-8 text-xs font-semibold rounded-lg"
                    onClick={history.clearAll}
                    data-testid="button-clear-history"
                  >
                    <Trash2 className="w-3.5 h-3.5 mr-1.5" />
                    Clear All
                  </Button>
                )}
              </div>

              {history.entries.length === 0 ? (
                <div className="py-12 flex flex-col items-center justify-center text-center bg-background rounded-xl border border-dashed border-border">
                  <div className="w-12 h-12 rounded-full bg-secondary flex items-center justify-center mb-4">
                    <Clock className="w-5 h-5 text-muted-foreground" />
                  </div>
                  <h4 className="font-bold text-foreground mb-1">No history yet</h4>
                  <p className="text-sm text-muted-foreground max-w-[250px]">Your generated content will automatically appear here.</p>
                </div>
              ) : (
                <div className="space-y-4 max-h-[500px] overflow-y-auto pr-2">
                  {history.entries.map((entry) => (
                    <Card key={entry.id} className="bg-background border-border shadow-sm group">
                      <CardHeader className="p-4 pb-2">
                        <div className="flex justify-between items-start">
                          <div className="flex items-center gap-2 flex-wrap">
                            <Badge variant="secondary" className="text-[10px] uppercase font-bold tracking-wider rounded-md">
                              {entry.outputType === "image" ? "🖼 Image" : entry.outputType === "code" ? `💻 ${entry.language ?? "Code"}` : entry.contentType.replace("-", " ")}
                            </Badge>
                            <span className="text-xs text-muted-foreground font-medium flex items-center">
                              <Clock className="w-3 h-3 mr-1" />
                              {formatRelativeTime(entry.createdAt)}
                            </span>
                          </div>
                          <Button
                            variant="ghost"
                            size="icon"
                            className="h-7 w-7 text-muted-foreground opacity-0 group-hover:opacity-100 hover:text-destructive hover:bg-destructive/10 transition-all rounded-md -mt-1 -mr-1"
                            onClick={() => history.removeEntry(entry.id)}
                            title="Delete entry"
                            data-testid={`button-delete-${entry.id}`}
                          >
                            <Trash2 className="w-3.5 h-3.5" />
                          </Button>
                        </div>
                        <CardTitle className="text-sm font-semibold mt-2 line-clamp-1">{entry.topic}</CardTitle>
                      </CardHeader>
                      <CardContent className="p-4 pt-0 space-y-3">
                        {entry.outputType === "image" && entry.imageData ? (
                          <img src={`data:image/png;base64,${entry.imageData}`} alt={entry.topic} className="w-full h-28 object-cover rounded-lg border border-border" />
                        ) : (
                          <p className="text-xs text-muted-foreground line-clamp-3">{entry.content}</p>
                        )}
                        <Button
                          variant="outline"
                          size="sm"
                          className="w-full h-8 text-xs rounded-lg"
                          onClick={() => handleLoadHistory(entry)}
                          data-testid={`button-load-${entry.id}`}
                        >
                          Load
                        </Button>
                      </CardContent>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            {/* ── HOW IT WORKS TAB ── */}
            <TabsContent value="how-it-works" className="m-0 p-6 md:p-8 focus-visible:outline-none">
              <div className="mb-8">
                <h3 className="font-bold text-xl text-foreground mb-2">How It Works</h3>
                <p className="text-sm text-muted-foreground">Quill uses OpenAI to generate professional content in seconds. Here's the process:</p>
              </div>

              <div className="space-y-5">
                {[
                  {
                    step: "1",
                    icon: <FileText className="w-5 h-5" />,
                    title: "Choose your output type",
                    description: "Pick between Text for written content, Image for AI-generated visuals, or Code for scripts and snippets in any language.",
                  },
                  {
                    step: "2",
                    icon: <AlignLeft className="w-5 h-5" />,
                    title: "Describe what you need",
                    description: "Enter your topic or prompt. The more specific you are, the better the output. Add a target audience to tailor the tone.",
                  },
                  {
                    step: "3",
                    icon: <Sparkles className="w-5 h-5" />,
                    title: "Pick a tone",
                    description: "For text and code, choose from 7 tones — Professional, Casual, Persuasive, Humorous, Formal, Inspirational, or Empathetic.",
                  },
                  {
                    step: "4",
                    icon: <Check className="w-5 h-5" />,
                    title: "Generate & use",
                    description: "Hit Generate and your content appears instantly. Copy it, download it, or save it to your history for later.",
                  },
                ].map(({ step, icon, title, description }) => (
                  <div key={step} className="flex gap-4 p-4 rounded-xl bg-background border border-border shadow-sm">
                    <div className="w-10 h-10 shrink-0 rounded-full bg-primary/10 text-primary flex items-center justify-center font-bold text-sm">
                      {step}
                    </div>
                    <div>
                      <div className="flex items-center gap-2 mb-1">
                        <span className="text-primary">{icon}</span>
                        <h4 className="font-bold text-sm text-foreground">{title}</h4>
                      </div>
                      <p className="text-sm text-muted-foreground leading-relaxed">{description}</p>
                    </div>
                  </div>
                ))}
              </div>

              <div className="mt-8 p-4 rounded-xl bg-accent/30 border border-primary/20 text-center">
                <p className="text-sm text-foreground font-medium">Ready to create something great?</p>
                <Button
                  className="mt-3 rounded-full px-6"
                  onClick={() => setActiveTab("generator")}
                >
                  <Sparkles className="w-4 h-4 mr-2" />
                  Start generating
                </Button>
              </div>
            </TabsContent>
          </div>
        </Tabs>
      </main>
    </div>
  );
}
