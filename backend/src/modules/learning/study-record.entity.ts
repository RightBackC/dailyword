import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('study_records')
export class StudyRecord {
  @PrimaryGeneratedColumn()
  id: number;

  @Column()
  wordId: number;

  @Column({ default: 0 })
  correct: number;

  @Column({ default: 0 })
  wrong: number;

  @Column({ type: 'bigint' })
  lastStudyAt: number;

  @Column({ default: false })
  learned: boolean;

  @Column({ default: false })
  isStarred: boolean;

  @Column({ default: false })
  isFamiliar: boolean;

  @Column({ default: 0 })
  proficient: number;
}
