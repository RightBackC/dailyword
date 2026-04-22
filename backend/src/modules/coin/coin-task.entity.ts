import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('coin_tasks')
export class CoinTask {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 100 })
  title: string;

  @Column({ length: 50 })
  reward: string;

  @Column({ default: true })
  active: boolean;
}
