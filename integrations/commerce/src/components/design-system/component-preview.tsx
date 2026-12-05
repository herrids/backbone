"use client";
import { useState } from "react";
import { Check, Copy, Code2, Eye } from "lucide-react";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";

export function ComponentPreview({
  children,
  code,
  label,
}: {
  children: React.ReactNode;
  code: string;
  label: string;
}) {
  const [copied, setCopied] = useState(false);
  const [message, setMessage] = useState("");
  async function copyCode() {
    try {
      await navigator.clipboard.writeText(code);
      setCopied(true);
      setMessage("Code kopiert.");
      window.setTimeout(() => setCopied(false), 1800);
    } catch {
      setMessage(
        "Kopieren nicht möglich. Bitte den Code markieren und kopieren.",
      );
    }
  }
  return (
    <div className="component-preview">
      <Tabs defaultValue="preview">
        <div className="preview-toolbar">
          <TabsList aria-label={`${label}: Vorschau oder Code`}>
            <TabsTrigger value="preview">
              <Eye size={14} />
              Vorschau
            </TabsTrigger>
            <TabsTrigger value="code">
              <Code2 size={14} />
              Code
            </TabsTrigger>
          </TabsList>
          <span className="preview-tech">shadcn/ui</span>
        </div>
        <TabsContent value="preview" className="preview-content">
          {children}
        </TabsContent>
        <TabsContent value="code" className="code-content">
          <Button
            variant="outline"
            size="icon"
            aria-label="Code kopieren"
            onClick={copyCode}
          >
            {copied ? <Check /> : <Copy />}
          </Button>
          <pre>
            <code>{code}</code>
          </pre>
        </TabsContent>
      </Tabs>
      <span className="sr-only" role="status">
        {message}
      </span>
    </div>
  );
}
