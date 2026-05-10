import { useState } from "react";
import { useGenerateContent, useHealthCheck } from "@workspace/api-client-react";
import { Copy, Sparkles, Loader2, Check, RefreshCw, Trash2, Clock, AlignLeft, Feather, Info } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Card, CardContent, CardHeader, CardTitle, CardFooter } from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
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
  const [audience, setAudience] = useState("");
  const [topic, setTopic] = useState("");
  const [tone, setTone] = useState("professional");
  const [output, setOutput] = useState("");
  const [hasCopied, setHasCopied] = useState(false);
  const [activeTab, setActiveTab] = useState("generator");
  
  const { toast } = useToast();
  const generateContent = useGenerateContent();
  const healthCheck = useHealthCheck();
  const history = useContentHistory();

  const charCount = topic.length;
  const charLimit = 300;
  const isNearLimit = charCount > 270;

  const handleGenerate = () => {
    if (!topic.trim()) {
      toast({
        title: "Topic required",
        description: "Please enter what you'd like to write about.",
        variant: "destructive"
      });
      return;
    }

    const fullTopic = audience.trim() ? `${topic} (Target audience: ${audience})` : topic;

    generateContent.mutate({
      data: { contentType, topic: fullTopic, tone }
    }, {
      onSuccess: (result) => {
        setOutput(result.content);
        setHasCopied(false);
        history.addEntry({
          content: result.content,
          contentType,
          topic: fullTopic,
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
    setAudience("");
    setActiveTab("generator");
  };

  const handleLoadHistory = (entry: any) => {
    setContentType(entry.contentType);
    setTopic(entry.topic);
    setTone(entry.tone);
    setOutput(entry.content);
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
              <span className="flex items-center gap-1">
                <Loader2 className="w-3 h-3 animate-spin" />
              </span>
            ) : healthCheck.isError ? (
              <span className="flex items-center gap-1 text-destructive">
                <div className="w-2 h-2 rounded-full bg-destructive animate-pulse" />
              </span>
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
          <TabsList className="bg-transparent mb-6 p-0 h-auto gap-4 overflow-x-auto custom-scrollbar w-full justify-start md:justify-center border-none">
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

          <div className="w-full bg-card rounded-2xl border border-border shadow-sm overflow-hidden animate-in fade-in zoom-in-95 duration-200">
            <TabsContent value="generator" className="m-0 focus-visible:outline-none">
              <div className="p-6 md:p-8 space-y-6">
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

                <div className="space-y-2">
                  <Label htmlFor="topic" className="text-sm font-semibold text-foreground">Topic / prompt</Label>
                  <Textarea 
                    id="topic"
                    placeholder="What should this be about? Be as specific as possible..." 
                    className="min-h-[120px] resize-y bg-background border-border text-foreground shadow-sm text-base p-4"
                    value={topic}
                    maxLength={charLimit}
                    onChange={(e) => setTopic(e.target.value)}
                    data-testid="input-topic"
                  />
                  <div className={`text-xs text-right font-medium mt-1 ${isNearLimit ? 'text-destructive' : 'text-muted-foreground'}`}>
                    {charCount} / {charLimit} characters
                  </div>
                </div>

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

                <Button 
                  className="w-full h-12 text-base font-bold shadow-md rounded-xl mt-4" 
                  onClick={handleGenerate}
                  disabled={generateContent.isPending || !topic.trim()}
                  data-testid="button-generate"
                >
                  {generateContent.isPending ? (
                    <>
                      <Loader2 className="w-5 h-5 mr-2 animate-spin" />
                      Crafting...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-5 h-5 mr-2" />
                      Generate content
                    </>
                  )}
                </Button>
              </div>

              {(output || generateContent.isPending) && (
                <div className="border-t border-border bg-secondary/30">
                  <div className="p-6 md:p-8">
                    {generateContent.isPending ? (
                      <div className="flex flex-col items-center justify-center py-12 px-4 text-center">
                        <Loader2 className="w-8 h-8 text-primary animate-spin mb-4" />
                        <p className="text-sm font-medium text-foreground">Crafting your content...</p>
                        <p className="text-xs text-muted-foreground mt-1">This usually takes a few seconds</p>
                      </div>
                    ) : (
                      <div className="space-y-6 animate-in slide-in-from-top-4 fade-in duration-500">
                        <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
                          <div className="flex items-center gap-3">
                            <h3 className="font-bold text-lg text-foreground">Generated Content</h3>
                            <div className="hidden sm:flex items-center gap-2">
                              <Badge variant="secondary" className="font-mono text-[10px] uppercase tracking-wider bg-background border-border">
                                <AlignLeft className="w-3 h-3 mr-1" />
                                {output.split(/\s+/).filter(Boolean).length} words
                              </Badge>
                              <Badge variant="secondary" className="font-mono text-[10px] uppercase tracking-wider bg-background border-border">
                                <Clock className="w-3 h-3 mr-1" />
                                {Math.ceil(output.split(/\s+/).filter(Boolean).length / 200)} min read
                              </Badge>
                            </div>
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
                          </div>
                        </div>

                        <div className="bg-background border border-border rounded-xl p-5 md:p-6 shadow-sm">
                          <div className="prose prose-sm md:prose-base dark:prose-invert max-w-none prose-p:leading-relaxed prose-headings:font-bold">
                            {output.split('\n').map((paragraph, idx) => (
                              paragraph ? <p key={idx} className="text-foreground/90">{paragraph}</p> : <br key={idx} />
                            ))}
                          </div>
                        </div>
                      </div>
                    )}
                  </div>
                </div>
              )}
            </TabsContent>

            <TabsContent value="library" className="m-0 p-6 md:p-8 focus-visible:outline-none">
              <div className="mb-6">
                <h3 className="font-bold text-xl text-foreground mb-2">Prompt Library</h3>
                <p className="text-sm text-muted-foreground">Select a preset template to quickly get started with common use cases.</p>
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
                        <Badge variant="outline" className="text-[10px] text-muted-foreground">
                          {preset.tone}
                        </Badge>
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
                  <p className="text-sm text-muted-foreground max-w-[250px]">Your generated content will be automatically saved here.</p>
                </div>
              ) : (
                <div className="space-y-4 max-h-[500px] overflow-y-auto custom-scrollbar pr-2">
                  {history.entries.map((entry) => (
                    <Card key={entry.id} className="bg-background border-border shadow-sm group">
                      <CardHeader className="p-4 pb-2">
                        <div className="flex justify-between items-start">
                          <div className="flex items-center gap-2">
                            <Badge variant="secondary" className="text-[10px] uppercase font-bold tracking-wider rounded-md">
                              {entry.contentType.replace("-", " ")}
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
                      <CardContent className="p-4 pt-0">
                        <p className="text-xs text-muted-foreground line-clamp-2">{entry.content}</p>
                      </CardContent>
                      <CardFooter className="p-4 pt-0 border-t border-border mt-2 bg-secondary/30 rounded-b-xl flex justify-between items-center">
                        <span className="text-[10px] font-semibold text-muted-foreground px-2 py-1 rounded bg-background border border-border">
                          {entry.tone}
                        </span>
                        <Button 
                          variant="secondary" 
                          size="sm"
                          className="h-7 text-xs font-semibold rounded-md shadow-sm"
                          onClick={() => handleLoadHistory(entry)}
                          data-testid={`button-load-${entry.id}`}
                        >
                          Load to Generator
                        </Button>
                      </CardFooter>
                    </Card>
                  ))}
                </div>
              )}
            </TabsContent>

            <TabsContent value="how-it-works" className="m-0 p-6 md:p-8 focus-visible:outline-none">
              <div className="mb-8 text-center">
                <div className="w-12 h-12 rounded-full bg-accent text-primary flex items-center justify-center mx-auto mb-4">
                  <Info className="w-6 h-6" />
                </div>
                <h3 className="font-bold text-2xl text-foreground mb-2">How Quill Works</h3>
                <p className="text-sm text-muted-foreground max-w-md mx-auto">Create high-quality, targeted content in seconds. Follow these simple steps to get the best results.</p>
              </div>

              <div className="space-y-6 relative before:absolute before:inset-0 before:ml-5 before:-translate-x-px md:before:mx-auto md:before:translate-x-0 before:h-full before:w-0.5 before:bg-gradient-to-b before:from-transparent before:via-border before:to-transparent">
                <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                  <div className="flex items-center justify-center w-10 h-10 rounded-full border-4 border-card bg-primary text-primary-foreground font-bold shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 shadow-sm z-10">
                    1
                  </div>
                  <Card className="w-[calc(100%-3rem)] md:w-[calc(50%-2.5rem)] bg-background shadow-sm border-border">
                    <CardHeader className="p-4 pb-2">
                      <CardTitle className="text-base font-bold">Pick your format</CardTitle>
                    </CardHeader>
                    <CardContent className="p-4 pt-0">
                      <p className="text-sm text-muted-foreground">Select the type of content you want to generate—from blog posts to social media updates.</p>
                    </CardContent>
                  </Card>
                </div>

                <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                  <div className="flex items-center justify-center w-10 h-10 rounded-full border-4 border-card bg-primary text-primary-foreground font-bold shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 shadow-sm z-10">
                    2
                  </div>
                  <Card className="w-[calc(100%-3rem)] md:w-[calc(50%-2.5rem)] bg-background shadow-sm border-border">
                    <CardHeader className="p-4 pb-2">
                      <CardTitle className="text-base font-bold">Add topic & audience</CardTitle>
                    </CardHeader>
                    <CardContent className="p-4 pt-0">
                      <p className="text-sm text-muted-foreground">Provide the core topic and optionally specify who you're writing for to tailor the output.</p>
                    </CardContent>
                  </Card>
                </div>

                <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                  <div className="flex items-center justify-center w-10 h-10 rounded-full border-4 border-card bg-primary text-primary-foreground font-bold shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 shadow-sm z-10">
                    3
                  </div>
                  <Card className="w-[calc(100%-3rem)] md:w-[calc(50%-2.5rem)] bg-background shadow-sm border-border">
                    <CardHeader className="p-4 pb-2">
                      <CardTitle className="text-base font-bold">Choose a tone</CardTitle>
                    </CardHeader>
                    <CardContent className="p-4 pt-0">
                      <p className="text-sm text-muted-foreground">Select the voice that matches your brand—professional, casual, humorous, and more.</p>
                    </CardContent>
                  </Card>
                </div>
                
                <div className="relative flex items-center justify-between md:justify-normal md:odd:flex-row-reverse group is-active">
                  <div className="flex items-center justify-center w-10 h-10 rounded-full border-4 border-card bg-primary text-primary-foreground font-bold shrink-0 md:order-1 md:group-odd:-translate-x-1/2 md:group-even:translate-x-1/2 shadow-sm z-10">
                    4
                  </div>
                  <Card className="w-[calc(100%-3rem)] md:w-[calc(50%-2.5rem)] bg-background shadow-sm border-border">
                    <CardHeader className="p-4 pb-2">
                      <CardTitle className="text-base font-bold">Generate</CardTitle>
                    </CardHeader>
                    <CardContent className="p-4 pt-0">
                      <p className="text-sm text-muted-foreground">Hit generate and our AI will craft the perfect piece. You can easily regenerate or copy the result.</p>
                    </CardContent>
                  </Card>
                </div>
              </div>
            </TabsContent>
          </div>
        </Tabs>
      </main>
    </div>
  );
}
