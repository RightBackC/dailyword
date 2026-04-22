import { EBINGHAUS_INTERVALS } from '../constants/review-cycle';

export interface LearningProfile {
  dictionaryId: string;
  dailyWords: number;
  initialized: boolean;
  startDate: string;
  /** 复习间隔（天），如 [1,2,4,7,15]；缺省按艾宾浩斯 */
  reviewIntervals?: number[];
  /** 当前词库名称（由 HomeService 从 API 取到后缓存） */
  planName?: string;
}

export const DEFAULT_LEARNING_PROFILE: LearningProfile = {
  dictionaryId: '',
  dailyWords: 50,
  initialized: false,
  startDate: '',
  reviewIntervals: [...EBINGHAUS_INTERVALS]
};
