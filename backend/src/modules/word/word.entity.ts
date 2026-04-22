import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('words')
export class Word {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 100 })
  word: string;

  @Column({ length: 100 })
  phonetic: string;

  @Column({ type: 'text' })
  meaning: string;

  @Column({ default: false })
  showLeft: boolean;

  @Column({ default: false })
  showRight: boolean;

  @Column({ default: 0 })
  proficient: number;

  @Column({ length: 50 })
  listId: string;

  @Column({ length: 50 })
  dictionaryId: string;

  @Column({ default: false })
  isStarred: boolean;

  @Column({ default: false })
  isFamiliar: boolean;

  @Column({ default: false })
  learned: boolean;
}
