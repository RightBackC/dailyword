import { Entity, Column, PrimaryColumn } from 'typeorm';

@Entity('dictionary_categories')
export class DictionaryCategory {
  @PrimaryColumn({ length: 50 })
  id: string;

  @Column({ length: 100 })
  name: string;

  @Column({ default: 0 })
  listCount: number;

  @Column({ type: 'json' })
  items: { id: string; name: string; totalWords: number }[];
}
