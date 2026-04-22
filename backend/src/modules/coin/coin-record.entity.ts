import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('coin_records')
export class CoinRecord {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ type: 'date' })
  date: string;

  @Column({ default: 0 })
  coins: number;

  @Column({ length: 100 })
  reason: string;

  @Column({ default: 0 })
  streak: number;
}
