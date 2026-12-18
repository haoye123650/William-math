"use client";

import { useEffect, useState, useSyncExternalStore } from "react";
import Link from "next/link";
import { Button } from "@/components/ui/button";
import { Textarea } from "@/components/ui/textarea";
import { jiaozhiFile } from "@/lib/jiaozhi/files";
import { loadJiaozhiAnswers } from "@/lib/jiaozhi/load-answers";
import {
  getJiaozhiSnapshot,
  getServerJiaozhiSnapshot,
  patchJiaozhi,
  resetJiaozhi,
  subscribeJiaozhi,
} from "@/lib/jiaozhi/store";
import {
  JIAOZHI_KIND_LABEL,
  type PaperAnswers,
  type PublicItem,
  type PublicPaper,
} from "@/lib/jiaozhi/types";

function TextWithLinks({ text }: { text: string }) {
  const parts = text.split(/(https?:\/\/[^\s]+)/g);
  return (
    <>
      {parts.map((part, index) =>
        part.startsWith("http") ? (
          <a
            key={index}
            href={part}
            target="_blank"
            rel="noopener noreferrer"
            className="break-all underline underline-offset-2"
          >
            {part}
          </a>
        ) : (
          <span key={index}>{part}</span>
        )
      )}
    </>
  );
}

function blockedHeading(item: PublicItem) {
  if (item.blocked === "missing-figure") return "不能完整作答";
  if (item.blocked === "no-section") return "来源页没有这一部分";
  return "不能试做";
}

export function JiaozhiTake({ paper }: { paper: PublicPaper }) {
  const sitting = useSyncExternalStore(
    subscribeJiaozhi,
    () => getJiaozhiSnapshot(paper.id),
    getServerJiaozhiSnapshot
  );
  const [answers, setAnswers] = useState<PaperAnswers | null>(null);
  const submitted = sitting.submitted;
  const answerable = paper.items.filter((item) => item.answerable);
  const filled = answerable.filter((item) => (sitting.answers[item.id] ?? "").trim()).length;

  useEffect(() => {
    if (!submitted) return;
    let cancel = false;
    loadJiaozhiAnswers(paper.id).then((key) => {
      if (!cancel) setAnswers(key);
    });
    return () => {
      cancel = true;
    };
  }, [paper.id, submitted]);

  function setAnswer(itemId: string, value: string) {
    const current = getJiaozhiSnapshot(paper.id);
    if (current.submitted) return;
    patchJiaozhi(paper.id, { answers: { ...current.answers, [itemId]: value } });
  }

  function submit() {
    const current = getJiaozhiSnapshot(paper.id);
    if (current.submitted) return;
    patchJiaozhi(paper.id, { submitted: true });
    const reduce = window.matchMedia("(prefers-reduced-motion: reduce)").matches;
    window.scrollTo({ top: 0, behavior: reduce ? "auto" : "smooth" });
  }

  return (
    <div className="flex min-h-full flex-1 flex-col bg-desk">
      <div className="sticky top-0 z-30 border-b border-border bg-sheet">
        <div className="mx-auto flex w-full max-w-3xl items-center justify-between gap-3 px-4 py-2.5">
          <div className="min-w-0">
            <Link
              href="/jiaozhi"
              className="text-xs text-muted-foreground underline-offset-4 hover:underline"
            >
              返回
            </Link>
            <p className="truncate font-serif text-base leading-tight font-semibold">{paper.title}</p>
            <p className="text-xs text-muted-foreground">
              {submitted ? "已提交" : `未提交 · ${filled}/${answerable.length} 已填写`}
            </p>
          </div>
          <div className="flex shrink-0 items-center gap-2">
            <a
              href={jiaozhiFile(paper.pdf)}
              target="_blank"
              rel="noopener noreferrer"
              className="text-xs text-muted-foreground underline underline-offset-2"
            >
              打开 PDF
            </a>
            {submitted ? (
              <Button
                type="button"
                variant="outline"
                onClick={() => {
                  resetJiaozhi(paper.id);
                  setAnswers(null);
                }}
              >
                重新作答
              </Button>
            ) : (
              <Button type="button" onClick={submit}>
                提交
              </Button>
            )}
          </div>
        </div>
      </div>

      <div className="mx-auto flex w-full max-w-3xl flex-col gap-4 px-4 py-6">
        <div className="space-y-3">
          {paper.notes.map((note) => (
            <p
              key={note.text}
              className={
                note.tone === "warn"
                  ? "rounded-lg border border-border bg-card px-3 py-3 text-sm leading-6"
                  : "text-sm leading-6 text-muted-foreground"
              }
            >
              <TextWithLinks text={note.text} />
            </p>
          ))}
        </div>

        {submitted && answers ? (
          <section className="rounded-lg border border-border bg-card px-4 py-4">
            <h2 className="font-serif text-lg font-semibold">提交后对照</h2>
            <div className="mt-2 space-y-3 text-sm leading-6">
              {answers.afterNotes.map((note) => (
                <p key={note} className="whitespace-pre-wrap">
                  {note}
                </p>
              ))}
              <p className="text-muted-foreground">主观题不自动评分，只对照来源页给出的参考答案或参考立意。</p>
            </div>
          </section>
        ) : null}

        <ol className="flex flex-col gap-5">
          {paper.items.map((item, index) => {
            const showSection = item.section !== paper.items[index - 1]?.section;
            return (
              <li key={item.id} id={`q-${item.id}`} className="scroll-mt-24">
                {showSection ? (
                  <h2 className="mb-3 font-serif text-lg font-semibold">{item.section}</h2>
                ) : null}
                <QuestionBlock
                  item={item}
                  value={sitting.answers[item.id] ?? ""}
                  submitted={submitted}
                  reference={submitted ? answers?.byId[item.id] : undefined}
                  onChange={(value) => setAnswer(item.id, value)}
                />
              </li>
            );
          })}
        </ol>
      </div>
    </div>
  );
}

function QuestionBlock({
  item,
  value,
  submitted,
  reference,
  onChange,
}: {
  item: PublicItem;
  value: string;
  submitted: boolean;
  reference?: { label: string; text: string };
  onChange: (value: string) => void;
}) {
  const fieldId = `jiaozhi-answer-${item.id}`;

  return (
    <article className="rounded-xl border border-border bg-sheet px-4 py-4 shadow-sm">
      <p className="text-xs text-muted-foreground">
        {item.no ? `${item.no} · ` : ""}
        {item.answerable ? JIAOZHI_KIND_LABEL[item.kind] : blockedHeading(item)}
      </p>
      <div className="mt-2 text-sm leading-7 whitespace-pre-wrap">{item.stem}</div>
      {item.notes?.map((note) => (
        <p key={note} className="mt-2 text-sm leading-6 text-muted-foreground">
          {note}
        </p>
      ))}

      {item.answerable && item.kind === "choice" ? (
        <div role="group" aria-label={`${item.no} 选择题`} className="mt-3 flex flex-col gap-2">
          {(item.options ?? []).map((option) => {
            const selected = value === option.key;
            return (
              <button
                key={option.key}
                type="button"
                aria-pressed={selected}
                onClick={() => {
                  if (submitted) return;
                  onChange(option.key);
                }}
                className={
                  selected
                    ? "rounded-lg border border-primary bg-primary/10 px-3 py-2 text-left text-sm leading-6"
                    : submitted
                      ? "rounded-lg border border-border bg-card px-3 py-2 text-left text-sm leading-6"
                      : "rounded-lg border border-border bg-card px-3 py-2 text-left text-sm leading-6 hover:bg-muted"
                }
              >
                {option.text}
              </button>
            );
          })}
        </div>
      ) : null}

      {!item.answerable && item.options && item.options.length > 0 ? (
        <div className="mt-3 space-y-1 text-sm leading-6 text-muted-foreground">
          {item.options.map((option) => (
            <p key={option.key}>{option.text}</p>
          ))}
        </div>
      ) : null}

      {item.answerable && item.kind !== "choice" ? (
        <div className="mt-3">
          <label htmlFor={fieldId} className="text-xs text-muted-foreground">
            作答
          </label>
          <Textarea
            id={fieldId}
            value={value}
            readOnly={submitted}
            rows={item.kind === "writing" ? 8 : item.kind === "material" ? 6 : 4}
            onChange={(event) => onChange(event.target.value)}
            placeholder="在这里填写"
            className="mt-1 bg-card"
          />
        </div>
      ) : null}

      {submitted && reference ? (
        <div className="mt-3 rounded-lg border border-border bg-muted/60 px-3 py-3">
          <p className="text-xs font-medium text-muted-foreground">{reference.label}</p>
          <p className="mt-1 text-sm leading-6 whitespace-pre-wrap">{reference.text}</p>
          {item.kind !== "choice" && item.answerable ? (
            <p className="mt-2 text-xs leading-5 text-muted-foreground">主观题不自动评分。</p>
          ) : null}
        </div>
      ) : null}
    </article>
  );
}
