import { useState } from "react";
import { useGenerateContent, useHealthCheck } from "@workspace/api-client-react";
import { Copy, Sparkles, Loader2, Check, RefreshCw, BookOpen, Trash2, Clock, ChevronDown, AlignLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Collapsible, CollapsibleContent, CollapsibleTrigger } from "@/components/ui/collapsible";
import { useToast } from "@/hooks/use-toast";
import { useContentHistory } from "@/hooks/use-content-history";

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

const TONES = [
  { value: "professional", label: "Professional" },
  { value: "casual", label: "Casual" },
  { value: "persuasive", label: "Persuasive" },
  { value: "humorous", label: "Humorous" },
  { value: "formal", label: "Formal" },
  { value: "inspirational", label: "Inspirational" },
  { value: "empathetic", label: "Empathetic" },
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
  const now = new Date();
  const diffInSeconds = Math.floor((now.getTime() - date.getTime()) / 1000);
  
  if (diffInSeconds < 60) return "just now";
  if (diffInSeconds < 3600) return `${Math.floor(diffInSeconds / 60)} minutes ago`;
  if (diffInSeconds < 86400) return `${Math.floor(diffInSeconds / 3600)} hours ago`;
  if (diffInSeconds < 172800) return "yesterday";
  return `${Math.floor(diffInSeconds / 86400)} days ago`;
}

export default function Home() {
  const [contentType, setContentType] = useState("blog-post");
  const [topic, setTopic] = useState("");
  const [tone, setTone] = useState("professional");
  const [output, setOutput] = useState("");
  const [hasCopied, setHasCopied] = useState(false);
  const [activeTab, setActiveTab] = useState("output");
  const [isLibraryOpen, setIsLibraryOpen] = useState(false);
  
  const { toast } = useToast();
  const generateContent = useGenerateContent();
  const healthCheck = useHealthCheck();
  const history = useContentHistory();

  const handleGenerate = () => {
    if (!topic.trim()) {
      toast({
        title: "Topic required",
        description: "Please enter what you'd like to write about.",
        variant: "destructive"
      });
      return;
    }

    generateContent.mutate({
      data: { contentType, topic, tone }
    }, {
      onSuccess: (result) => {
        setOutput(result.content);
        setHasCopied(false);
        setActiveTab("output");
        history.addEntry({
          content: result.content,
          contentType,
          topic,
          tone,
        });
      },
      onError: () => {
        toast({
          title: "Generation failed",
          description: "Something went wrong while generating your content. Please try again.",
          variant: "destructive"
        });
      }
    });
  };

  const copyToClipboard = () => {
    if (!output) return;
    navigator.clipboard.writeText(output);
    setHasCopied(true);
    toast({
      title: "Copied!",
      description: "Content copied to clipboard.",
    });
    setTimeout(() => setHasCopied(false), 2000);
  };

  const handleLoadPreset = (preset: typeof PRESETS[0]) => {
    setContentType(preset.contentType);
    setTopic(preset.topic);
    setTone(preset.tone);
    setIsLibraryOpen(false);
  };

  const handleLoadHistory = (entry: any) => {
    setContentType(entry.contentType);
    setTopic(entry.topic);
    setTone(entry.tone);
    setOutput(entry.content);
    setActiveTab("output");
  };

  return (
    <div className="min-h-[100dvh] flex flex-col md:flex-row bg-background">
      {/* Sidebar Controls */}
      <div className="w-full md:w-[400px] lg:w-[480px] shrink-0 border-r border-border bg-card flex flex-col h-[100dvh] z-10 shadow-sm relative">
        <div className="p-6 md:p-8 flex-1 overflow-y-auto custom-scrollbar">
          <div className="flex items-center gap-3 mb-10">
            <div className="w-10 h-10 rounded-xl bg-primary flex items-center justify-center text-primary-foreground shadow-lg shadow-primary/20">
              <Sparkles className="w-5 h-5" />
            </div>
            <div>
              <h1 className="font-serif text-3xl text-foreground leading-none tracking-tight">Scribe</h1>
              <p className="text-xs text-muted-foreground font-mono mt-1 uppercase tracking-wider">Studio Tool</p>
            </div>
          </div>

          <div className="space-y-8">
            <div className="space-y-3">
              <Label className="text-sm font-semibold text-foreground uppercase tracking-wide font-mono">Format</Label>
              <Select value={contentType} onValueChange={setContentType}>
                <SelectTrigger className="w-full h-12 bg-background border-border text-foreground hover-elevate transition-all focus:ring-primary/20" data-testid="select-content-type">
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

            <div className="space-y-3">
              <Label className="text-sm font-semibold text-foreground uppercase tracking-wide font-mono">Topic & Context</Label>
              <Textarea 
                placeholder="What should this be about? Include key details, goals, or specific points to hit..." 
                className="min-h-[160px] resize-none bg-background border-border text-foreground hover-elevate focus:ring-primary/20 text-base p-4 leading-relaxed"
                value={topic}
                onChange={(e) => setTopic(e.target.value)}
                data-testid="input-topic"
              />
            </div>

            <div className="space-y-3">
              <Label className="text-sm font-semibold text-foreground uppercase tracking-wide font-mono">Voice & Tone</Label>
              <div className="flex flex-wrap gap-2">
                {TONES.map((t) => (
                  <button
                    key={t.value}
                    onClick={() => setTone(t.value)}
                    className={`px-4 py-2 rounded-full text-sm font-medium transition-all duration-200 ${
                      tone === t.value 
                        ? "bg-primary text-primary-foreground shadow-md shadow-primary/20 scale-105" 
                        : "bg-secondary text-secondary-foreground hover:bg-secondary/80 hover:scale-105"
                    }`}
                    data-testid={`btn-tone-${t.value}`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            <Collapsible
              open={isLibraryOpen}
              onOpenChange={setIsLibraryOpen}
              className="border border-border rounded-xl bg-background overflow-hidden"
              data-testid="collapsible-prompt-library"
            >
              <CollapsibleTrigger className="flex items-center justify-between w-full p-4 hover:bg-secondary/50 transition-colors" data-testid="btn-toggle-library">
                <div className="flex items-center gap-2 font-semibold text-sm">
                  <BookOpen className="w-4 h-4 text-primary" />
                  Prompt Library
                </div>
                <ChevronDown className={`w-4 h-4 text-muted-foreground transition-transform duration-200 ${isLibraryOpen ? "rotate-180" : ""}`} />
              </CollapsibleTrigger>
              <CollapsibleContent className="p-4 pt-0">
                <div className="grid grid-cols-2 gap-3">
                  {PRESETS.map((preset, idx) => (
                    <button
                      key={idx}
                      onClick={() => handleLoadPreset(preset)}
                      className="flex flex-col items-start p-3 text-left border border-border rounded-lg bg-card hover:bg-secondary hover:border-primary/30 transition-all focus:outline-none focus:ring-2 focus:ring-primary/20 group"
                      data-testid={`btn-preset-${idx}`}
                    >
                      <div className="flex items-center gap-2 mb-1.5">
                        <span className="text-[10px] uppercase font-mono font-bold tracking-wider text-muted-foreground group-hover:text-primary/70">{preset.tag}</span>
                      </div>
                      <span className="text-sm font-medium leading-tight text-foreground">{preset.label}</span>
                    </button>
                  ))}
                </div>
              </CollapsibleContent>
            </Collapsible>
          </div>
        </div>

        <div className="p-6 md:p-8 border-t border-border bg-card">
          <Button 
            className="w-full h-14 text-base font-semibold shadow-lg shadow-primary/20 rounded-xl" 
            size="lg"
            onClick={handleGenerate}
            disabled={generateContent.isPending || !topic.trim()}
            data-testid="button-generate"
          >
            {generateContent.isPending ? (
              <>
                <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                Drafting Content...
              </>
            ) : (
              <>
                <Sparkles className="w-5 h-5 mr-2" />
                Generate Output
              </>
            )}
          </Button>
          
          <div className="mt-4 flex items-center justify-center text-xs font-mono text-muted-foreground">
            {healthCheck.isLoading ? (
              <span className="flex items-center gap-1.5 opacity-70">
                <Loader2 className="w-3 h-3 animate-spin" /> connecting...
              </span>
            ) : healthCheck.isError ? (
              <span className="flex items-center gap-1.5 text-destructive">
                <div className="w-2 h-2 rounded-full bg-destructive animate-pulse" /> system offline
              </span>
            ) : (
              <span className="flex items-center gap-1.5 text-primary">
                <div className="w-2 h-2 rounded-full bg-primary" /> systems operational
              </span>
            )}
          </div>
        </div>
      </div>

      {/* Main Output Area */}
      <div className="flex-1 h-[100dvh] flex flex-col relative overflow-hidden bg-background">
        {/* Subtle background texture */}
        <div className="absolute inset-0 pointer-events-none opacity-[0.03] dark:opacity-[0.02]" 
             style={{ backgroundImage: 'url("data:image/svg+xml,%3Csvg viewBox=%220 0 200 200%22 xmlns=%22http://www.w3.org/2000/svg%22%3E%3Cfilter id=%22noiseFilter%22%3E%3CfeTurbulence type=%22fractalNoise%22 baseFrequency=%220.65%22 numOctaves=%223%22 stitchTiles=%22stitch%22/%3E%3C/filter%3E%3Crect width=%22100%25%22 height=%22100%25%22 filter=%22url(%23noiseFilter)%22/%3E%3C/svg%3E")' }}>
        </div>

        <div className="absolute top-4 right-4 z-10 w-[400px] max-w-[calc(100vw-32px)]">
          <Tabs value={activeTab} onValueChange={setActiveTab} className="w-full flex justify-end">
            <TabsList className="bg-card border border-border shadow-sm">
              <TabsTrigger value="output" className="text-xs font-medium" data-testid="tab-output">Output</TabsTrigger>
              <TabsTrigger value="history" className="text-xs font-medium flex items-center gap-1.5" data-testid="tab-history">
                History 
                {history.entries.length > 0 && (
                  <span className="inline-flex items-center justify-center bg-primary/10 text-primary rounded-full h-4 min-w-4 px-1 text-[10px] font-bold">{history.entries.length}</span>
                )}
              </TabsTrigger>
            </TabsList>
          </Tabs>
        </div>

        {activeTab === "output" && (
          generateContent.isPending ? (
            <div className="flex-1 flex flex-col items-center justify-center p-8 animate-in fade-in duration-500">
              <div className="w-24 h-24 rounded-3xl bg-primary/5 flex items-center justify-center mb-8 relative">
                <div className="absolute inset-0 border-2 border-primary/20 rounded-3xl animate-ping" />
                <Loader2 className="w-10 h-10 text-primary animate-spin" />
              </div>
              <h3 className="font-serif text-3xl text-foreground mb-3 text-center">Crafting your masterpiece</h3>
              <p className="text-muted-foreground max-w-sm text-center font-medium">
                Our AI copywriter is analyzing your prompt and formatting the perfect {contentType.replace("-", " ")}.
              </p>
            </div>
          ) : output ? (
            <div className="flex-1 flex flex-col max-w-4xl mx-auto w-full p-6 md:p-12 lg:p-16 animate-in slide-in-from-bottom-4 fade-in duration-700 relative z-0 pt-20 lg:pt-24">
              <div className="flex items-center justify-between mb-8 pb-6 border-b border-border">
                <div>
                  <h2 className="font-serif text-4xl text-foreground tracking-tight mb-2">Generated Output</h2>
                  <div className="flex flex-wrap items-center gap-2">
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-primary/10 text-primary capitalize font-mono">
                      {contentType.replace("-", " ")}
                    </span>
                    <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-secondary text-secondary-foreground capitalize font-mono">
                      {tone} Voice
                    </span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-secondary text-muted-foreground font-mono" data-testid="stat-word-count">
                      <AlignLeft className="w-3 h-3" />
                      {output.split(/\s+/).filter(Boolean).length} words
                    </span>
                    <span className="inline-flex items-center gap-1 px-2.5 py-0.5 rounded-full text-xs font-medium bg-secondary text-muted-foreground font-mono" data-testid="stat-read-time">
                      <Clock className="w-3 h-3" />
                      {Math.ceil(output.split(/\s+/).filter(Boolean).length / 200)} min read
                    </span>
                  </div>
                </div>
                <div className="flex gap-2">
                  <Button 
                    variant="outline" 
                    size="icon"
                    className="rounded-xl h-11 w-11 shrink-0 bg-background border-border hover:bg-secondary transition-colors"
                    onClick={handleGenerate}
                    title="Regenerate"
                    data-testid="button-regenerate"
                  >
                    <RefreshCw className="w-5 h-5 text-foreground" />
                  </Button>
                  <Button 
                    variant="default" 
                    className="rounded-xl h-11 px-6 shadow-sm font-semibold"
                    onClick={copyToClipboard}
                    data-testid="button-copy"
                  >
                    {hasCopied ? (
                      <>
                        <Check className="w-4 h-4 mr-2" />
                        Copied!
                      </>
                    ) : (
                      <>
                        <Copy className="w-4 h-4 mr-2" />
                        Copy to Clipboard
                      </>
                    )}
                  </Button>
                </div>
              </div>
              <div className="flex-1 overflow-y-auto custom-scrollbar pb-12">
                <div className="prose prose-lg dark:prose-invert max-w-none">
                  {output.split('\n').map((paragraph, idx) => (
                    paragraph ? <p key={idx} className="text-foreground/90 leading-relaxed font-sans text-lg">{paragraph}</p> : <br key={idx} />
                  ))}
                </div>
              </div>
            </div>
          ) : (
            <div className="flex-1 flex flex-col items-center justify-center p-8 text-center relative z-0">
              <div className="w-32 h-32 mb-8 relative">
                <div className="absolute inset-0 bg-primary/10 rounded-full blur-3xl" />
                <div className="w-full h-full border border-border bg-card rounded-3xl shadow-xl flex items-center justify-center transform -rotate-6 transition-transform hover:rotate-0 duration-500 relative z-10">
                  <Sparkles className="w-12 h-12 text-primary" />
                </div>
              </div>
              <h2 className="font-serif text-4xl md:text-5xl text-foreground mb-4 max-w-lg tracking-tight leading-tight">
                Ready when you are.
              </h2>
              <p className="text-muted-foreground text-lg max-w-md font-sans mb-8">
                Configure your format, provide some context, and let our copywriter craft the perfect piece for you.
              </p>
            </div>
          )
        )}

        {activeTab === "history" && (
          <div className="flex-1 flex flex-col max-w-4xl mx-auto w-full p-6 md:p-12 lg:p-16 animate-in slide-in-from-bottom-4 fade-in duration-500 relative z-0 pt-20 lg:pt-24">
            <div className="flex items-center justify-between mb-8 pb-6 border-b border-border">
              <div>
                <h2 className="font-serif text-4xl text-foreground tracking-tight mb-2">Content History</h2>
                <p className="text-muted-foreground font-medium">Your most recent generations.</p>
              </div>
              {history.entries.length > 0 && (
                <Button 
                  variant="outline" 
                  size="sm"
                  className="rounded-lg h-9 border-border bg-background text-muted-foreground hover:text-destructive hover:border-destructive hover:bg-destructive/5 transition-colors"
                  onClick={history.clearAll}
                  data-testid="button-clear-history"
                >
                  <Trash2 className="w-4 h-4 mr-2" />
                  Clear All
                </Button>
              )}
            </div>

            <div className="flex-1 overflow-y-auto custom-scrollbar pb-12 pr-4 -mr-4">
              {history.entries.length === 0 ? (
                <div className="flex flex-col items-center justify-center py-20 text-center">
                  <div className="w-16 h-16 rounded-full bg-secondary flex items-center justify-center mb-4">
                    <Clock className="w-6 h-6 text-muted-foreground" />
                  </div>
                  <h3 className="font-serif text-2xl text-foreground mb-2">No history yet</h3>
                  <p className="text-muted-foreground">Your generated content will appear here.</p>
                </div>
              ) : (
                <div className="space-y-4">
                  {history.entries.map((entry) => (
                    <div key={entry.id} className="bg-card border border-border rounded-xl p-5 hover:border-primary/30 transition-all group relative">
                      <div className="flex items-start justify-between gap-4 mb-3">
                        <div className="flex flex-wrap items-center gap-2">
                          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-primary/10 text-primary">
                            {entry.contentType.replace("-", " ")}
                          </span>
                          <span className="inline-flex items-center px-2 py-0.5 rounded-md text-[10px] font-bold uppercase tracking-wider bg-secondary text-secondary-foreground">
                            {entry.tone}
                          </span>
                          <span className="flex items-center text-xs text-muted-foreground font-medium">
                            <Clock className="w-3 h-3 mr-1" />
                            {formatRelativeTime(entry.createdAt)}
                          </span>
                        </div>
                        <Button 
                          variant="ghost" 
                          size="icon" 
                          className="h-8 w-8 text-muted-foreground opacity-0 group-hover:opacity-100 hover:text-destructive hover:bg-destructive/10 transition-all rounded-lg shrink-0"
                          onClick={(e) => {
                            e.stopPropagation();
                            history.removeEntry(entry.id);
                          }}
                          title="Delete entry"
                          data-testid={`button-delete-${entry.id}`}
                        >
                          <Trash2 className="w-4 h-4" />
                        </Button>
                      </div>
                      
                      <h4 className="font-semibold text-foreground text-lg mb-2 line-clamp-2 leading-tight">
                        {entry.topic}
                      </h4>
                      
                      <p className="text-muted-foreground text-sm line-clamp-2 mb-4">
                        {entry.content}
                      </p>
                      
                      <div className="flex justify-start">
                        <Button 
                          variant="secondary" 
                          size="sm"
                          className="rounded-lg h-9 font-medium shadow-sm w-full md:w-auto"
                          onClick={() => handleLoadHistory(entry)}
                          data-testid={`button-load-${entry.id}`}
                        >
                          Load into Workspace
                        </Button>
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </div>
          </div>
        )}
      </div>
    </div>
  );
}