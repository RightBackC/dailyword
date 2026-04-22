import { Entity, Column, PrimaryGeneratedColumn } from 'typeorm';

@Entity('profs')
export class Prof {
  @PrimaryGeneratedColumn()
  id: number;

  @Column({ length: 50 })
  listId: string;

  @Column({ length: 50 })
  dictionaryId: string;

  @Column({ type: 'json' })
  data: number[];
}
