"use client";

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
import { JobInfo, QuestionDifficulty } from "@prisma/client";
import { formatQuestionDifficulty } from "@/features/questions/formatters";
import { useState } from "react";
import { toast } from "sonner";

const questionDifficulties: QuestionDifficulty[] = ["easy", "medium", "hard"];

type Status = "awaiting-answer" | "awaiting-difficulty" | "init";

export function NewQuestionClientPage({
  jobInfo,
}: {
  jobInfo: Pick<JobInfo, "id" | "name" | "title">;
}) {
  const [status, setStatus] = useState<Status>("init");
  const [answer, setAnswer] = useState<string | null>(null);
  const [question, setQuestion] = useState<string>("");
  const [feedback, setFeedback] = useState<string>("");
  const [isGeneratingQuestion, setIsGeneratingQuestion] = useState(false);
  const [isGeneratingFeedback, setIsGeneratingFeedback] = useState(false);
  const [questionId, setQuestionId] = useState<string | null>(null);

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
    if (!res.ok || !res.body) {
      throw new Error(`Request failed: ${res.status}`);
    }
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
      setAnswer(null);
      setQuestionId(null);

      await streamTextResponse(
        "/api/ai/questions/generate-question",
        { prompt: difficulty, jobInfoId: jobInfo.id },
        (chunk) => setQuestion((prev) => prev + chunk)
      );

      // After streaming finishes, ask server for the latest question id for this job
      // (saved by onFinish in the service).
      const idRes = await fetch(
        `/api/ai/questions/latest?jobInfoId=${encodeURIComponent(jobInfo.id)}`,
        { method: "GET" }
      );
      if (idRes.ok) {
        const data: { questionId: string } = await idRes.json();
        setQuestionId(data.questionId ?? null);
      }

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

      // Send question text directly, so this works even if id lookup fails.
      await streamTextResponse(
        "/api/ai/questions/generate-feedback",
        { question, answer: answer.trim(), questionId },
        (chunk) => setFeedback((prev) => prev + chunk)
      );

      setStatus("awaiting-difficulty");
    } catch (e: any) {
      toast.error(e?.message ?? "Failed to generate feedback");
    } finally {
      setIsGeneratingFeedback(false);
    }
  }

  return (
    <div className="flex flex-col items-center gap-4 w-full max-w-[2000px] mx-auto flex-grow h-[calc(100vh-4rem)]">
      <div className="container flex gap-4 mt-4 items-center justify-between">
        <div className="flex-grow basis-0">
          <BackLink href={`/app/job-infos/${jobInfo.id}`}>{jobInfo.name}</BackLink>
        </div>
        <Controls
          reset={() => {
            setStatus("init");
            setQuestion("");
            setFeedback("");
            setAnswer(null);
            setQuestionId(null);
          }}
          disableAnswerButton={!answer || !answer.trim()}
          status={status}
          isLoading={isGeneratingFeedback || isGeneratingQuestion}
          generateFeedback={generateFeedback}
          generateQuestion={generateQuestion}
        />
        <div className="flex-grow hidden md:block basis-0" />
      </div>

      <QuestionContainer
        question={question || null}
        feedback={feedback || null}
        answer={answer}
        status={status}
        setAnswer={(v) => setAnswer(v)}
      />
    </div>
  );
}

function QuestionContainer({
  question,
  feedback,
  answer,
  status,
  setAnswer,
}: {
  question: string | null;
  feedback: string | null;
  answer: string | null;
  status: Status;
  setAnswer: (value: string) => void;
}) {
  return (
    <ResizablePanelGroup direction="horizontal" className="flex-grow border-t w-full">
      <ResizablePanel id="question-and-feedback" defaultSize={50} minSize={5}>
        <ResizablePanelGroup direction="vertical" className="flex-grow">
          <ResizablePanel id="question" defaultSize={25} minSize={5}>
            <ScrollArea className="h-full min-w-48">
              <div className="h-full">
                {status === "init" && !question ? (
                  <p className="text-base md:text-lg flex items-center justify-center h-full p-6 text-center">
                    Get started by selecting a question difficulty above.
                  </p>
                ) : (
                  question && (
                    <MarkdownRenderer className="p-6">{question}</MarkdownRenderer>
                  )
                )}
              </div>
            </ScrollArea>
          </ResizablePanel>
          {feedback && (
            <>
              <ResizableHandle withHandle />
              <ResizablePanel id="feedback" defaultSize={75} minSize={5}>
                <ScrollArea className="h-full min-w-48">
                  <div className="h-full">
                    <MarkdownRenderer className="p-6">{feedback}</MarkdownRenderer>
                  </div>
                </ScrollArea>
              </ResizablePanel>
            </>
          )}
        </ResizablePanelGroup>
      </ResizablePanel>
      <ResizableHandle withHandle />
      <ResizablePanel id="answer" defaultSize={50} minSize={5}>
        <ScrollArea className="h-full min-w-48">
          <div className="h-full">
            <Textarea
              disabled={status !== "awaiting-answer"}
              onChange={(e) => setAnswer(e.target.value)}
              value={answer ?? ""}
              placeholder="Type your answer here..."
              className="w-full h-full resize-none border-none rounded-none focus-visible:ring-0 focus-visible:ring-offset-0 !text-base p-6"
            />
          </div>
        </ScrollArea>
      </ResizablePanel>
    </ResizablePanelGroup>
  );
}

function Controls({
  status,
  isLoading,
  disableAnswerButton,
  generateQuestion,
  generateFeedback,
  reset,
}: {
  disableAnswerButton: boolean;
  status: Status;
  isLoading: boolean;
  generateQuestion: (difficulty: QuestionDifficulty) => void;
  generateFeedback: () => void;
  reset: () => void;
}) {
  return (
    <div className="flex gap-2">
      {status === "awaiting-answer" ? (
        <>
          <Button onClick={reset} disabled={isLoading} variant="outline" size="sm">
            <LoadingSwap isLoading={isLoading}>Skip</LoadingSwap>
          </Button>
          <Button onClick={generateFeedback} disabled={disableAnswerButton} size="sm">
            <LoadingSwap isLoading={isLoading}>Answer</LoadingSwap>
          </Button>
        </>
      ) : (
        questionDifficulties.map((difficulty) => (
          <Button
            key={difficulty}
            size="sm"
            disabled={isLoading}
            onClick={() => generateQuestion(difficulty)}
          >
            <LoadingSwap isLoading={isLoading}>{formatQuestionDifficulty(difficulty)}</LoadingSwap>
          </Button>
        ))
      )}
    </div>
  );
}
