import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('coin_redeems')
export class CoinRedeem {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 100 })
  title: string;

  @Column({ default: 0 })
  cost: number;

  @Column({ default: true })
  active: boolean;
}
