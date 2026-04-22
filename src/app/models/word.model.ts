export interface WordItem {
  id: number;
  word: string;
  phonetic?: string;
  meaning?: string;

  // UI/runtime fields (组件可以使用，但后端也可存)
  showLeft?: boolean;
  showRight?: boolean;
  proficient?: number;  // 0..10
  // swipe 状态（UI only）
  translateX?: number;  // 当前 translateX（px）
  swiped?: boolean;     // 是否已完全打开动作面板
  listId:string;
  dictionaryId?: string;
  swipedLeft?: boolean;
  __startX?: number;
  isStarred?: boolean;  //是否加入了生词本
  isfamiliar?: boolean; //是否加入了熟词本
  swiping?: boolean; //是否在滑动中（用于区分点击和滑动）
  learned?: boolean  //是否已背过
}
