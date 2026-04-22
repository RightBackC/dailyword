import { Entity, Column, PrimaryColumn } from 'typeorm';

@Entity('learning_profiles')
export class LearningProfile {
  @PrimaryColumn({ default: 1 })
  id: number;

  @Column({ length: 50, default: 'dict_ielts' })
  dictionaryId: string;

  @Column({ default: 10 })
  dailyWords: number;

  @Column({ default: false })
  initialized: boolean;

  @Column({ type: 'date', nullable: true })
  startDate: string;

  @Column({ type: 'json', nullable: true })
  reviewIntervals: number[];
}
