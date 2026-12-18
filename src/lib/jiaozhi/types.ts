export type JiaozhiKind =
  | "choice"
  | "discrimination"
  | "short"
  | "material"
  | "writing"
  | "blocked";

export type JiaozhiOption = {
  key: string;
  text: string;
};

/** Shown on the exam page before submit. Must not contain answer text. */
export type PublicNote = {
  tone: "note" | "warn";
  text: string;
};

export type PublicItem = {
  id: string;
  no: string;
  section: string;
  kind: JiaozhiKind;
  answerable: boolean;
  stem: string;
  options?: JiaozhiOption[];
  notes?: string[];
  blocked?: "missing-options" | "missing-stem" | "no-stem" | "missing-figure" | "no-section";
};

export type PublicPaper = {
  id: string;
  title: string;
  pdf: string;
  pdfTitle: string;
  notes: PublicNote[];
  items: PublicItem[];
};

export type AnswerEntry = {
  label: string;
  text: string;
};

/** Loaded only after submit. Not imported by the exam page module. */
export type PaperAnswers = {
  afterNotes: string[];
  byId: Record<string, AnswerEntry>;
};

export const JIAOZHI_KIND_LABEL: Record<JiaozhiKind, string> = {
  choice: "选择题",
  discrimination: "辨析",
  short: "简答",
  material: "材料分析",
  writing: "写作",
  blocked: "不能试做",
};
