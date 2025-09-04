// src/app/app/job-infos/[jobInfoId]/questions/_NewQuestionClient.tsx
"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { BackLink } from "@/components/BackLink";
import { MarkdownRenderer } from "@/components/MarkdownRenderer";
import { Button } from "@/components/ui/button";
import { LoadingSwap } from "@/components/ui/loading-swap";
import {
  ResizableHandle,
  ResizablePanel,
  ResizablePanelGroup,
} from "@/components/ui/resizable";
import { ScrollArea } from "@/components/ui/scroll-area";
import { Textarea } from "@/components/ui/textarea";
import { QuestionDifficulty } from "@prisma/client";
import { formatQuestionDifficulty } from "@/features/questions/formatters";
import { toast } from "sonner";

type Status = "awaiting-answer" | "awaiting-difficulty" | "init";
const questionDifficulties: QuestionDifficulty[] = ["easy", "medium", "hard"];

export default function NewQuestionClient({ jobInfoId }: { jobInfoId: string }) {
  const [status, setStatus] = useState<Status>("init");
  const [answer, setAnswer] = useState<string | null>(null);
  const [question, setQuestion] = useState<string>("");
  const [feedback, setFeedback] = useState<string>("");
  const [isGeneratingQuestion, setIsGeneratingQuestion] = useState(false);
  const [isGeneratingFeedback, setIsGeneratingFeedback] = useState(false);

  const statusText = useMemo(() => {
    if (isGeneratingQuestion) return "Asking…";
    if (isGeneratingFeedback) return "Reviewing…";
    if (status === "awaiting-answer") return "Awaiting answer";
    if (status === "awaiting-difficulty") return "Pick a difficulty";
    return "Ready";
  }, [status, isGeneratingQuestion, isGeneratingFeedback]);

  const draftKey = useMemo(() => `prepai:answer-draft:${jobInfoId}`, [jobInfoId]);

  // Restore draft on mount
  useEffect(() => {
    const saved = typeof window !== "undefined" ? localStorage.getItem(draftKey) : null;
    if (saved) setAnswer(saved);
  }, [draftKey]);

  // Persist draft while typing
  useEffect(() => {
    if (typeof window === "undefined") return;
    if (answer !== null) localStorage.setItem(draftKey, answer);
  }, [answer, draftKey]);

  function wordCount(text: string) {
    return text.trim().length ? text.trim().split(/\s+/).length : 0;
  }

  async function streamTextResponse(
    url: string,
    body: any,
    onChunk: (chunk: string) => void
  ) {
    const res = await fetch(url, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(body),
    });
    if (!res.ok || !res.body) throw new Error(`Request failed: ${res.status}`);
    const reader = res.body.getReader();
    const decoder = new TextDecoder();
    let done = false;
    while (!done) {
      const { value, done: d } = await reader.read();
      done = d;
      if (value) onChunk(decoder.decode(value, { stream: !done }));
    }
  }

  async function generateQuestion(difficulty: QuestionDifficulty) {
    try {
      setIsGeneratingQuestion(true);
      setStatus("init");
      setQuestion("");
      setFeedback("");
      setAnswer((prev) => prev ?? ""); // keep existing draft if any

      await streamTextResponse(
        "/api/ai/questions/generate-question",
        { prompt: difficulty, jobInfoId },
        (chunk) => setQuestion((prev) => prev + chunk)
      );

      setStatus("awaiting-answer");
    } catch (e: any) {
      toast.error(e?.message ?? "Failed to generate question");
    } finally {
      setIsGeneratingQuestion(false);
    }
  }

  async function generateFeedback() {
    if (!answer || !answer.trim()) return;
    try {
      setIsGeneratingFeedback(true);
      setFeedback("");

      await streamTextResponse(
        "/api/ai/questions/generate-feedback",
        { question, answer: answer.trim() },
        (chunk) => setFeedback((prev) => prev + chunk)
      );

      setStatus("awaiting-difficulty");
    } catch (e: any) {
      toast.error(e?.message ?? "Failed to generate feedback");
    } finally {
      setIsGeneratingFeedback(false);
    }
  }

  // Editor shortcut: Ctrl/Cmd+Enter submits
  const onKeyDownEditor = useCallback(
    (e: React.KeyboardEvent<HTMLTextAreaElement>) => {
      if ((e.metaKey || e.ctrlKey) && e.key === "Enter") {
        e.preventDefault();
        if (status === "awaiting-answer" && !isGeneratingFeedback) {
          void generateFeedback();
        }
      }
    },
    [status, isGeneratingFeedback]
  );

  // Global shortcuts: 1/2/3 to choose difficulty when not answering
  useEffect(() => {
    function onGlobalKey(e: KeyboardEvent) {
      if (isGeneratingQuestion || isGeneratingFeedback) return;
      if (status !== "awaiting-answer") {
        if (e.key === "1") generateQuestion("easy");
        if (e.key === "2") generateQuestion("medium");
        if (e.key === "3") generateQuestion("hard");
      }
    }
    window.addEventListener("keydown", onGlobalKey);
    return () => window.removeEventListener("keydown", onGlobalKey);
  }, [status, isGeneratingQuestion, isGeneratingFeedback]);

  const isBusy = isGeneratingFeedback || isGeneratingQuestion;

  const resetAll = () => {
    setStatus("init");
    setQuestion("");
    setFeedback("");
    // keep draft
  };

  const tips = [
    "Outline first: approach → complexity → edge cases",
    "Use examples and test a tricky case",
    "State time and space complexity",
  ];

  return (
    <div className="flex flex-col items-center gap-4 w-full max-w-[2000px] mx-auto flex-grow h-[calc(100vh-4rem)]">
      {/* Header */}
      <div className="container mt-4 flex items-center gap-4">
        <div className="shrink-0">
          <BackLink href={`/app/job-infos/${jobInfoId}`}>Back</BackLink>
        </div>

        {/* Segmented control */}
        <div className="flex items-center gap-1 rounded-lg border border-border bg-card/60 p-1">
          {questionDifficulties.map((d) => (
            <Button
              key={d}
              size="sm"
              variant={status !== "awaiting-answer" ? "default" : "outline"}
              disabled={isBusy || status === "awaiting-answer"}
              onClick={() => generateQuestion(d)}
              className="min-w-[80px]"
            >
              <LoadingSwap isLoading={isBusy}>
                {formatQuestionDifficulty(d)}
              </LoadingSwap>
            </Button>
          ))}
        </div>

        {/* Status pill */}
        <div className="ml-auto">
          <span
            className={[
              "inline-flex items-center gap-2 rounded-full px-3 py-1 text-xs font-medium",
              isBusy ? "bg-primary/10 text-primary" : "bg-muted text-foreground/70",
            ].join(" ")}
            role="status"
            aria-live="polite"
          >
            {statusText}
          </span>
        </div>
      </div>

      {/* Helper tips */}
      <div className="container -mt-2">
        <div className="flex flex-wrap items-center gap-2 text-xs text-muted-foreground">
          {tips.map((t) => (
            <span key={t} className="rounded-full border border-border/60 bg-card/60 px-2 py-1">
              {t}
            </span>
          ))}
        </div>
      </div>

      {/* Workspace */}
      <QuestionContainer
        question={question || null}
        feedback={feedback || null}
        answer={answer}
        status={status}
        setAnswer={(v) => setAnswer(v)}
        onKeyDownEditor={onKeyDownEditor}
        isBusy={isBusy}
        generateFeedback={generateFeedback}
        wordCount={answer ? wordCount(answer) : 0}
      />

      {/* Footer controls */}
      <div className="container mb-4 flex justify-center gap-2">
        {status === "awaiting-answer" ? (
          <>
            <Button onClick={resetAll} disabled={isBusy} variant="outline" size="sm">
              <LoadingSwap isLoading={isBusy}>Reset</LoadingSwap>
            </Button>
            <Button
              onClick={generateFeedback}
              disabled={!answer || !answer.trim() || isBusy}
              size="sm"
            >
              <LoadingSwap isLoading={isBusy}>Submit Answer (⌘/Ctrl+Enter)</LoadingSwap>
            </Button>
          </>
        ) : null}
      </div>
    </div>
  );
}

function QuestionContainer({
  question,
  feedback,
  answer,
  status,
  setAnswer,
  onKeyDownEditor,
  isBusy,
  generateFeedback,
  wordCount,
}: {
  question: string | null;
  feedback: string | null;
  answer: string | null;
  status: Status;
  setAnswer: (value: string) => void;
  onKeyDownEditor: (e: React.KeyboardEvent<HTMLTextAreaElement>) => void;
  isBusy: boolean;
  generateFeedback: () => void;
  wordCount: number;
}) {
  return (
    <ResizablePanelGroup
      direction="horizontal"
      className="flex-grow border-t w-full min-h-0"
    >
      {/* Left: Question + Feedback */}
      <ResizablePanel id="question-and-feedback" defaultSize={50} minSize={20} className="min-h-0">
        <ResizablePanelGroup direction="vertical" className="flex-grow min-h-0">
          {/* Question */}
          <ResizablePanel id="question" defaultSize={35} minSize={20} className="min-h-0">
            <ScrollArea className="h-full min-w-48 overscroll-contain">
              <div className="h-full" aria-live="polite">
                {status === "init" && !question ? (
                  <div className="flex h-full items-center justify-center p-8 text-center">
                    <div className="space-y-3">
                      <p className="text-base md:text-lg">
                        Get started by choosing a difficulty to generate a role‑specific question.
                      </p>
                      <p className="text-sm text-muted-foreground">
                        Tip: Outline your approach first, then refine details before submitting.
                      </p>
                    </div>
                  </div>
                ) : (
                  question && (
                    <MarkdownRenderer className="p-6">{question}</MarkdownRenderer>
                  )
                )}
              </div>
            </ScrollArea>
          </ResizablePanel>

          {/* Feedback (visible when present) */}
          {feedback && (
            <>
              <ResizableHandle withHandle />
              <ResizablePanel id="feedback" defaultSize={65} minSize={20} className="min-h-0">
                {/* Toolbar + scrollable content ensure full fit */}
                <div className="flex h-full min-w-48 flex-col overflow-hidden">
                  {/* Feedback toolbar */}
                  <div className="flex items-center justify-between gap-2 border-b px-3 py-2">
                    <span className="inline-flex items-center rounded-full bg-primary/10 text-primary px-2 py-0.5 text-xs font-medium">
                      Feedback
                    </span>
                    <div className="flex items-center gap-2">
                      <Button
                        size="sm"
                        className="h-7 px-2 text-xs"
                        variant="outline"
                        onClick={() => navigator.clipboard.writeText(feedback ?? "")}
                        aria-label="Copy feedback"
                      >
                        Copy all
                      </Button>
                    </div>
                  </div>

                  {/* ScrollArea must have a real height: h-full + overscroll-contain */}
                  <ScrollArea className="h-full flex-1 overscroll-contain">
                    <div className="h-full" aria-live="polite">
                      <MarkdownRenderer className="p-4 text-sm leading-6">
                        {feedback}
                      </MarkdownRenderer>
                    </div>
                  </ScrollArea>
                </div>
              </ResizablePanel>
            </>
          )}
        </ResizablePanelGroup>
      </ResizablePanel>

      <ResizableHandle withHandle />

      {/* Right: Answer editor */}
      <ResizablePanel id="answer" defaultSize={50} minSize={20} className="min-h-0">
        <ScrollArea className="h-full min-w-48 overscroll-contain">
          <div className="h-full flex flex-col">
            <Textarea
              disabled={status !== "awaiting-answer"}
              onChange={(e) => setAnswer(e.target.value)}
              value={answer ?? ""}
              onKeyDown={onKeyDownEditor}
              placeholder="Type your answer here… Outline → approach → complexity → edge cases. Submit with ⌘/Ctrl+Enter."
              className="w-full flex-1 resize-none border-none rounded-none focus-visible:ring-0 focus-visible:ring-offset-0 !text-base p-6"
            />
            {/* Editor footer: word count and quick submit */}
            <div className="flex items-center justify-between border-t px-4 py-2 text-xs text-muted-foreground">
              <span>Word count: {wordCount}</span>
              <Button
                size="sm"
                onClick={generateFeedback}
                disabled={status !== "awaiting-answer" || isBusy || !answer || !answer.trim()}
              >
                Submit (⌘/Ctrl+Enter)
              </Button>
            </div>
          </div>
        </ScrollArea>
      </ResizablePanel>
    </ResizablePanelGroup>
  );
}
