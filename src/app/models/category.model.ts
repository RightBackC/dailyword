export interface VocabItem {
  id: string;
  name: string;
  totalWords: number;
  categoryId?: string; // 后端字典表新增字段
}

export interface Category {
  id: string;
  name: string;
  listCount?: number;
  items: VocabItem[];
}
