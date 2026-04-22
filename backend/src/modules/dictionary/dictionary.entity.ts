import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('dictionaries')
export class Dictionary {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 50 })
  code: string;  // 前端使用的 ID，如 'dict_ielts'

  @Column({ length: 50 })
  categoryId: string;

  @Column({ length: 100 })
  name: string;

  @Column({ default: 0 })
  totalWords: number;
}
