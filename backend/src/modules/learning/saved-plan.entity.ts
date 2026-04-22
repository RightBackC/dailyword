import { Entity, Column, PrimaryColumn } from 'typeorm';

@Entity('saved_plans')
export class SavedPlan {
  @PrimaryColumn({ length: 100 })
  id: string;

  @Column({ length: 50 })
  dictionaryId: string;

  @Column({ length: 100 })
  name: string;

  @Column({ default: 10 })
  dailyWords: number;

  @Column({ default: 0 })
  totalWords: number;

  @Column({ type: 'bigint' })
  lastActiveAt: number;
}
