import { Entity, Column, PrimaryColumn } from 'typeorm';

@Entity('lists')
export class WordList {
  @PrimaryColumn({ length: 50 })
  id: string;

  @Column({ length: 100 })
  name: string;
}
