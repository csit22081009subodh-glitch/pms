import { Entity, PrimaryGeneratedColumn, Column } from 'typeorm';

@Entity({ name: 'project_targets' })
export class ProjectTarget {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ type: 'date' })
  month: Date; // e.g., 2022-01-01 to represent January 2022

  @Column({ type: 'int' })
  target_count: number;
}
