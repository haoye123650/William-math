/**
 * Sitting state for 教资 slots.
 * Key prefix is `jiaozhi-sitting-v1:` and must stay off `pk-math-` and `re3:progress`.
 */

const EVENT = "jiaozhi-sitting-change";
const STORAGE_PREFIX = "jiaozhi-sitting-v1:";

export type JiaozhiSitting = {
  answers: Record<string, string>;
  submitted: boolean;
};

const serverSnapshot: JiaozhiSitting = { answers: {}, submitted: false };

const cache = new Map<string, { raw: string; value: JiaozhiSitting }>();

function storageKey(paperId: string) {
  return `${STORAGE_PREFIX}${paperId}`;
}

function normalize(parsed: unknown): JiaozhiSitting {
  if (!parsed || typeof parsed !== "object") {
    return { answers: {}, submitted: false };
  }
  const record = parsed as Partial<JiaozhiSitting>;
  const answers: Record<string, string> = {};
  if (record.answers && typeof record.answers === "object") {
    for (const [key, value] of Object.entries(record.answers)) {
      if (typeof value === "string") answers[key] = value;
    }
  }
  return { answers, submitted: record.submitted === true };
}

export function subscribeJiaozhi(onChange: () => void) {
  const handler = () => onChange();
  window.addEventListener(EVENT, handler);
  window.addEventListener("storage", handler);
  return () => {
    window.removeEventListener(EVENT, handler);
    window.removeEventListener("storage", handler);
  };
}

export function getJiaozhiSnapshot(paperId: string): JiaozhiSitting {
  const raw = localStorage.getItem(storageKey(paperId)) ?? "";
  const hit = cache.get(paperId);
  if (hit && hit.raw === raw) return hit.value;
  const value = raw ? normalize(safeParse(raw)) : serverSnapshot;
  cache.set(paperId, { raw, value });
  return value;
}

export function getServerJiaozhiSnapshot(): JiaozhiSitting {
  return serverSnapshot;
}

export function patchJiaozhi(paperId: string, partial: Partial<JiaozhiSitting>) {
  const current = getJiaozhiSnapshot(paperId);
  const next: JiaozhiSitting = {
    answers: partial.answers ?? current.answers,
    submitted: partial.submitted ?? current.submitted,
  };
  const raw = JSON.stringify(next);
  cache.set(paperId, { raw, value: next });
  localStorage.setItem(storageKey(paperId), raw);
  window.dispatchEvent(new Event(EVENT));
}

export function resetJiaozhi(paperId: string) {
  patchJiaozhi(paperId, { answers: {}, submitted: false });
}

function safeParse(raw: string): unknown {
  try {
    return JSON.parse(raw);
  } catch {
    return null;
  }
}
