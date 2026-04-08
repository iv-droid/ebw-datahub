import { useState, useCallback } from "react";
import { useNavigate } from "react-router-dom";
import { useSafeBackNavigation } from '@/hooks/useSafeBackNavigation';
import { UniversalNavbar } from '@/components/layout/UniversalNavbar';
import Footer from "@/components/Footer";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { ArrowLeft, Sparkles, Loader2, Copy, Check, FileText, Upload } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { WorkspaceGatePrompt } from "@/components/workspace/WorkspaceGatePrompt";
import { WorkspaceProvider } from "@/contexts/WorkspaceContext";

const FeedbackAnalyzer = () => {
  const navigate = useNavigate();
  const handleBack = useSafeBackNavigation();
  const [transcripts, setTranscripts] = useState("");
  const [isDragging, setIsDragging] = useState(false);
  const [summary, setSummary] = useState("");
  const [isAnalyzing, setIsAnalyzing] = useState(false);
  const [copied, setCopied] = useState(false);

  const handleAnalyze = async () => {
    if (!transcripts.trim()) {
      toast.error("Please paste some transcripts first");
      return;
    }

    setIsAnalyzing(true);
    setSummary("");

    try {
      const { data, error } = await supabase.functions.invoke("analyze-feedback", {
        body: { transcripts },
      });

      if (error) {
        throw error;
      }

      if (data?.error) {
        throw new Error(data.error);
      }

      setSummary(data.summary);
      toast.success("Analysis complete!");
    } catch (error) {
      console.error("Analysis error:", error);
      toast.error(error instanceof Error ? error.message : "Failed to analyze feedback");
    } finally {
      setIsAnalyzing(false);
    }
  };

  const handleCopy = async () => {
    try {
      await navigator.clipboard.writeText(summary);
      setCopied(true);
      toast.success("Copied to clipboard!");
      setTimeout(() => setCopied(false), 2000);
    } catch {
      toast.error("Failed to copy");
    }
  };

  const handleClear = () => {
    setTranscripts("");
    setSummary("");
  };

  const handleDragOver = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(true);
  }, []);

  const handleDragLeave = useCallback((e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);
  }, []);

  const handleDrop = useCallback(async (e: React.DragEvent) => {
    e.preventDefault();
    setIsDragging(false);

    const files = Array.from(e.dataTransfer.files);
    const textFiles = files.filter(file => 
      file.type === "text/plain" || 
      file.name.endsWith(".txt") || 
      file.name.endsWith(".md") ||
      file.name.endsWith(".csv")
    );

    if (textFiles.length === 0) {
      toast.error("Please drop text files (.txt, .md, .csv)");
      return;
    }

    try {
      const contents = await Promise.all(
        textFiles.map(file => file.text())
      );
      
      const combinedContent = contents.join("\n\n--- Next File ---\n\n");
      setTranscripts(prev => prev ? `${prev}\n\n--- Dropped Files ---\n\n${combinedContent}` : combinedContent);
      toast.success(`Loaded ${textFiles.length} file(s)`);
    } catch (error) {
      toast.error("Failed to read files");
    }
  }, []);

  return (
    <WorkspaceProvider>
      <div className="min-h-screen bg-background">
        <UniversalNavbar />
        
        {/* EBW AI Gateway Prompt - shows on first entry if not enabled */}
        <WorkspaceGatePrompt variant="banner" />
        
        <main className="container mx-auto px-4 py-8 pt-24">
        {/* Back Button */}
        <Button
          variant="ghost"
          onClick={handleBack}
          className="mb-6 text-muted-foreground hover:text-foreground"
        >
          <ArrowLeft className="w-4 h-4 mr-2" />
          Back
        </Button>

        {/* Header */}
        <div className="text-center mb-8">
          <h1 className="font-playfair text-3xl md:text-4xl font-bold text-foreground mb-2">
            Feedback Analyzer
          </h1>
          <p className="text-muted-foreground max-w-2xl mx-auto">
            Paste your tester feedback transcripts below and get an AI-powered summary of key themes, issues, and suggestions.
          </p>
        </div>

        <div className="grid lg:grid-cols-2 gap-6 max-w-6xl mx-auto">
          {/* Input Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center gap-2">
                <FileText className="w-5 h-5" />
                Paste Transcripts
              </CardTitle>
              <CardDescription>
                Paste one or more feedback transcripts. Separate different testers with a blank line.
              </CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div
                onDragOver={handleDragOver}
                onDragLeave={handleDragLeave}
                onDrop={handleDrop}
                className={`relative transition-all duration-200 ${
                  isDragging ? "ring-2 ring-amber-500 ring-offset-2 rounded-md" : ""
                }`}
              >
                {isDragging && (
                  <div className="absolute inset-0 bg-amber-500/10 border-2 border-dashed border-amber-500 rounded-md flex items-center justify-center z-10">
                    <div className="text-center">
                      <Upload className="w-8 h-8 mx-auto mb-2 text-amber-500" />
                      <p className="text-amber-600 font-medium">Drop files here</p>
                    </div>
                  </div>
                )}
                <Textarea
                  placeholder="Paste your feedback transcripts here or drag & drop .txt files...

Example:
Tester 1: I really liked the dashboard but found the navigation confusing. The colors are great though!

Tester 2: The signup process was too long. I gave up halfway through. Would be nice to have social login..."
                  value={transcripts}
                  onChange={(e) => setTranscripts(e.target.value)}
                  className="min-h-[400px] font-mono text-sm"
                />
              </div>
              
              <p className="text-xs text-muted-foreground flex items-center gap-1">
                <Upload className="w-3 h-3" />
                Drag & drop .txt, .md, or .csv files to add transcripts
              </p>
              
              <div className="flex gap-3">
                <Button
                  onClick={handleAnalyze}
                  disabled={isAnalyzing || !transcripts.trim()}
                  className="flex-1 bg-gradient-to-r from-amber-500 to-orange-500 hover:from-amber-600 hover:to-orange-600"
                >
                  {isAnalyzing ? (
                    <>
                      <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                      Analyzing...
                    </>
                  ) : (
                    <>
                      <Sparkles className="w-4 h-4 mr-2" />
                      Analyze Feedback
                    </>
                  )}
                </Button>
                
                <Button variant="outline" onClick={handleClear}>
                  Clear
                </Button>
              </div>
            </CardContent>
          </Card>

          {/* Output Section */}
          <Card>
            <CardHeader>
              <CardTitle className="flex items-center justify-between">
                <span className="flex items-center gap-2">
                  <Sparkles className="w-5 h-5 text-amber-500" />
                  Analysis Summary
                </span>
                {summary && (
                  <Button
                    variant="ghost"
                    size="sm"
                    onClick={handleCopy}
                    className="text-muted-foreground"
                  >
                    {copied ? (
                      <Check className="w-4 h-4 text-green-500" />
                    ) : (
                      <Copy className="w-4 h-4" />
                    )}
                  </Button>
                )}
              </CardTitle>
              <CardDescription>
                AI-generated insights from your feedback
              </CardDescription>
            </CardHeader>
            <CardContent>
              {isAnalyzing ? (
                <div className="flex flex-col items-center justify-center min-h-[400px] text-muted-foreground">
                  <Loader2 className="w-8 h-8 animate-spin mb-4" />
                  <p>Analyzing feedback...</p>
                  <p className="text-sm">This may take a moment</p>
                </div>
              ) : summary ? (
                <div className="prose prose-sm dark:prose-invert max-w-none min-h-[400px] overflow-auto">
                  <div className="whitespace-pre-wrap font-sans text-sm leading-relaxed">
                    {summary.split('\n').map((line, i) => {
                      if (line.startsWith('## ')) {
                        return (
                          <h2 key={i} className="text-lg font-bold text-foreground mt-4 mb-2 first:mt-0">
                            {line.replace('## ', '')}
                          </h2>
                        );
                      }
                      if (line.startsWith('- ')) {
                        return (
                          <p key={i} className="ml-4 my-1">
                            • {line.replace('- ', '')}
                          </p>
                        );
                      }
                      if (line.startsWith('**') && line.endsWith('**')) {
                        return (
                          <p key={i} className="font-semibold my-2">
                            {line.replace(/\*\*/g, '')}
                          </p>
                        );
                      }
                      return line ? <p key={i} className="my-1">{line}</p> : <br key={i} />;
                    })}
                  </div>
                </div>
              ) : (
                <div className="flex flex-col items-center justify-center min-h-[400px] text-muted-foreground">
                  <FileText className="w-12 h-12 mb-4 opacity-50" />
                  <p>Analysis results will appear here</p>
                  <p className="text-sm">Paste transcripts and click "Analyze Feedback"</p>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
        </main>

        <Footer />
      </div>
    </WorkspaceProvider>
  );
};

export default FeedbackAnalyzer;
