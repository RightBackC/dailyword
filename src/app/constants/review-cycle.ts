/** 艾宾浩斯默认间隔（与「艾宾浩斯记忆法」展示对应） */
export const EBINGHAUS_INTERVALS: number[] = [1, 2, 4, 7, 15];

export interface ReviewCyclePresetRow {
  pickerText: string;
  /** 非自定义时为固定间隔；自定义行为 null */
  intervals: number[] | null;
}

export const REVIEW_CYCLE_PRESETS: ReviewCyclePresetRow[] = [
  { pickerText: '1,3,7', intervals: [1, 3, 7] },
  { pickerText: '1,3,6,11', intervals: [1, 3, 6, 11] },
  { pickerText: '1,2,4,7,15', intervals: [1, 2, 4, 7, 15] },
  { pickerText: '1,2,4,7,11,16', intervals: [1, 2, 4, 7, 11, 16] },
  { pickerText: '自定义', intervals: null }
];

export function intervalsEqual(a: number[], b: number[]): boolean {
  if (a.length !== b.length) return false;
  const sa = [...a].sort((x, y) => x - y);
  const sb = [...b].sort((x, y) => x - y);
  return sa.every((v, i) => v === sb[i]);
}

export function isEbbinghausIntervalSet(intervals: number[]): boolean {
  return intervalsEqual(intervals, EBINGHAUS_INTERVALS);
}

/** 说明文案：单词记忆后，将在1天后，2天后…复习 */
export function formatAfterMemoryReviewSentence(intervals: number[]): string {
  if (!intervals.length) return '';
  return `单词记忆后，将在${intervals.map(d => `${d}天后`).join('，')}复习`;
}
