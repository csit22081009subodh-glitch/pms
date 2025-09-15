import { TaskStatus } from 'src/common/enums/task.status.enum';
import { Task } from 'src/tasks/entities/task.entity';
import { User } from 'src/user/entities/user.entity';
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity({ name: 'subtasks' })
export class Subtask {
  @PrimaryGeneratedColumn('uuid')
  subtask_id: string;

  @ManyToOne(() => Task, (t) => t.subtasks, {
    nullable: true,
    onDelete: 'SET NULL',
  })
  @JoinColumn({ name: 'task_id' })
  task?: Task | null;

  @Column()
  title: string;

  @Column({ type: 'enum', enum: TaskStatus, default: TaskStatus.ON_PROGRESS })
  status: TaskStatus;

  @Column({ type: 'text', nullable: true })
  description: string | null;

  @Column({ type: 'date', nullable: true })
  start_date: Date | null;

  @Column({ type: 'date', nullable: true })
  end_date: Date | null;

  // reporter_id (fk) (user)
  @ManyToOne(() => User, (u) => u.reported_subtasks, { nullable: true })
  @JoinColumn({ name: 'reporter_id' })
  reporter?: User | null;

  // assignee_id (fk) (user)
  @ManyToOne(() => User, (u) => u.assigned_subtasks, { nullable: true })
  @JoinColumn({ name: 'assignee_id' })
  assignee?: User | null;

  @Column({ type: 'text', nullable: true })
  file_url: string | null;
}
