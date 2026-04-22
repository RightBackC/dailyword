import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('punch_dates')
export class PunchDate {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'date', unique: true })
  date: string;

  @Column({ default: 0 })
  streak: number;

  @Column({ type: 'timestamp', default: () => 'CURRENT_TIMESTAMP' })
  createdAt: Date;
}
