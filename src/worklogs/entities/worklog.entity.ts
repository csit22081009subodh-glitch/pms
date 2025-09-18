import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';
import { Task } from '../../tasks/entities/task.entity';
import { User } from '../../user/entities/user.entity';

@Entity({ name: 'worklogs' })
export class Worklog {
  @PrimaryGeneratedColumn('uuid')
  worklog_id: string;

  // task_id (fk)
  @ManyToOne(() => Task, (t) => t.worklogs, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'task_id' })
  task: Task;

  // user_id (fk)
  @ManyToOne(() => User, (u) => u.worklogs, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'user_id' })
  user: User;

  @Column({ type: 'date' })
  date: Date;

  @Column({ type: 'int' })
  minutes: number;

  @Column({ type: 'text', nullable: true })
  note: string | null;
}
