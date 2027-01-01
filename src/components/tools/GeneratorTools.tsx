import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardFooter, CardHeader, CardTitle } from "@/components/ui/card";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Badge } from "@/components/ui/badge";
import { Download, FileText, Database, Copy, Wand2 } from "lucide-react";
import { useToast } from "@/hooks/use-toast";

interface GeneratorToolsProps {
  type: "prd" | "sql" | "kb";
}

export const GeneratorTools = React.memo(function GeneratorTools({ type }: GeneratorToolsProps) {
  const [idea, setIdea] = useState("");
  const [prd, setPrd] = useState("");
  const [sql, setSql] = useState("");
  const [kb, setKb] = useState("");
  const { toast } = useToast();

  const buildPRD = (projectIdea: string) => `# Product Requirements Document

## Project Overview
${projectIdea}

## User Stories
1. As a user, I want to view and manage my projects in one place
2. As a user, I want to track time while working on my projects
3. As a user, I want to record structured notes about my progress
4. As a user, I want to scaffold documentation from my ideas

## Technical Requirements
- Responsive design with WCAG 2.1 AA accessibility
- Secure authentication and server-side ownership checks
- Dark and light theme persistence
- Export functionality`;

  const buildSQL = (projectIdea: string) => `-- Schema scaffold for: ${projectIdea.replace(/\r?\n/g, " ").slice(0, 120)}
CREATE TABLE projects (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id),
  title VARCHAR(255) NOT NULL,
  description TEXT,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

CREATE TABLE notes (
  id UUID PRIMARY KEY DEFAULT uuid_generate_v4(),
  user_id UUID NOT NULL REFERENCES auth.users(id),
  project_id UUID REFERENCES projects(id) ON DELETE CASCADE,
  title VARCHAR(255) NOT NULL,
  content TEXT,
  category VARCHAR(50) NOT NULL,
  created_at TIMESTAMP WITH TIME ZONE DEFAULT NOW(),
  updated_at TIMESTAMP WITH TIME ZONE DEFAULT NOW()
);

ALTER TABLE projects ENABLE ROW LEVEL SECURITY;
ALTER TABLE notes ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users can only access their own projects"
  ON projects FOR ALL
  USING (user_id = auth.uid());

CREATE POLICY "Users can only access their own notes"
  ON notes FOR ALL
  USING (user_id = auth.uid());`;

  const buildKB = (projectIdea: string) => `# Project Knowledge Base

## Project Summary
${projectIdea}

## Core Architecture
- Split-panel workspace with live HTTPS project preview
- Time tracking tools (timer, stopwatch, alarm)
- Categorised local notes with JSON export
- Local template scaffolding (PRD, SQL schema, Knowledge Base)

## Security & Compliance Notes
- Enforce server-side identity derivation and RLS
- Keep private API keys strictly server-side
- Review all generated templates before production deployment`;

  const handleGenerate = () => {
    const trimmed = idea.trim();
    if (!trimmed) {
      toast({
        title: "Input Required",
        description: "Please enter your app idea before generating.",
        variant: "destructive",
      });
      return;
    }

    if (type === "prd") {
      setPrd(buildPRD(trimmed));
      toast({
        title: "PRD Template Generated",
        description: "Local PRD scaffold created. Review before use.",
      });
    } else if (type === "sql") {
      if (!prd) setPrd(buildPRD(trimmed));
      setSql(buildSQL(trimmed));
      toast({
        title: "SQL Template Generated",
        description: "Local SQL scaffold created. Review before use.",
      });
    } else {
      if (!prd) setPrd(buildPRD(trimmed));
      setKb(buildKB(trimmed));
      toast({
        title: "Knowledge Base Template Generated",
        description: "Local Knowledge Base scaffold created. Review before use.",
      });
    }
  };

  const copyToClipboard = (text: string) => {
    navigator.clipboard.writeText(text);
    toast({
      title: "Copied to clipboard",
      description: "Content has been copied to your clipboard.",
    });
  };

  const downloadFile = (content: string, fileName: string, contentType: string) => {
    const blob = new Blob([content], { type: contentType });
    const url = URL.createObjectURL(blob);

    const a = document.createElement("a");
    a.href = url;
    a.download = fileName;
    document.body.appendChild(a);
    a.click();

    document.body.removeChild(a);
    URL.revokeObjectURL(url);
  };

  const output = type === "prd" ? prd : type === "sql" ? sql : kb;
  const Icon = type === "prd" ? FileText : Database;
  const title =
    type === "prd"
      ? "PRD Template Generator"
      : type === "sql"
        ? "SQL Schema Template Generator"
        : "Knowledge Base Template Generator";
  const description =
    type === "prd"
      ? "Scaffold a structured Product Requirements Document"
      : type === "sql"
        ? "Scaffold a Supabase SQL schema with RLS policies"
        : "Scaffold a project Knowledge Base document";
  const fileName =
    type === "prd"
      ? "product-requirements-document.md"
      : type === "sql"
        ? "database-schema.sql"
        : "lovable-knowledge-base.md";
  const contentType = type === "sql" ? "text/plain" : "text/markdown";

  return (
    <div className="space-y-4 animate-fade-in">
      <Card className="glass">
        <CardHeader className="pb-2">
          <div className="flex items-center justify-between gap-2">
            <CardTitle className="text-base flex items-center gap-2">
              <Icon className="h-4 w-4" />
              <span>{title}</span>
            </CardTitle>
            <Badge variant="secondary" className="text-xs shrink-0">
              Local Template
            </Badge>
          </div>
          <p className="text-xs text-muted-foreground">{description}</p>
        </CardHeader>
        <CardContent className="space-y-3">
          <div className="space-y-1">
            <Label htmlFor={`idea-${type}`}>Your App Idea</Label>
            <Textarea
              id={`idea-${type}`}
              value={idea}
              onChange={(e) => setIdea(e.target.value)}
              placeholder="Describe your app idea here..."
              className="min-h-[100px]"
            />
          </div>
          <p className="text-xs text-muted-foreground">
            Generates deterministic local template scaffolding — review before production use.
          </p>
        </CardContent>
        <CardFooter>
          <Button
            onClick={handleGenerate}
            disabled={!idea.trim()}
            className="ml-auto gap-1"
          >
            <Wand2 className="h-4 w-4" /> Generate {type.toUpperCase()}
          </Button>
        </CardFooter>
      </Card>

      {output && (
        <Card className="glass">
          <CardHeader className="pb-2">
            <div className="flex items-center justify-between">
              <CardTitle className="text-base">Output</CardTitle>
              <div className="flex space-x-2">
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => copyToClipboard(output)}
                  className="h-8 gap-1"
                >
                  <Copy className="h-4 w-4" />
                  <span className="sr-only md:not-sr-only">Copy</span>
                </Button>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => downloadFile(output, fileName, contentType)}
                  className="h-8 gap-1"
                >
                  <Download className="h-4 w-4" />
                  <span className="sr-only md:not-sr-only">Download</span>
                </Button>
              </div>
            </div>
          </CardHeader>
          <ScrollArea className="h-[300px]">
            <CardContent>
              <pre className="text-sm whitespace-pre-wrap font-mono bg-accent/50 p-4 rounded-md">
                {output}
              </pre>
            </CardContent>
          </ScrollArea>
        </Card>
      )}
    </div>
  );
});
