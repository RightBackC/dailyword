export interface SavedPlan {
  id: string;
  dictionaryId: string;
  name: string;
  dailyWords: number;
  totalWords: number;
  /** 毫秒时间戳，用于排序与一年内活跃提示 */
  lastActiveAt: number;
}
