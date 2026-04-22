import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('users')
export class User {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 50 })
  username: string;

  @Column({ length: 50 })
  nickname: string;

  @Column({ length: 20 })
  userCode: string;

  @Column({ type: 'date' })
  registerDate: string;

  @Column({ length: 50 })
  loginType: string;

  @Column({ length: 100 })
  planName: string;

  @Column({ default: 0 })
  coins: number;

  @Column({ default: 240 })
  wordLimit: number;

  @Column({ default: 0 })
  limitUsed: number;
}
