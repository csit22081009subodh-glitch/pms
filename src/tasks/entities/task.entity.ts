import { TaskPriority } from 'src/common/enums/task.priority.enum';
import { TaskStatus } from 'src/common/enums/task.status.enum';
import { Project } from 'src/projects/entities/project.entity';
import { Subtask } from 'src/subtasks/entities/subtask.entity';
import { User } from 'src/user/entities/user.entity';
import { Worklog } from 'src/worklogs/entities/worklog.entity';
import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  OneToMany,
  PrimaryGeneratedColumn,
} from 'typeorm';

@Entity({ name: 'tasks' })
export class Task {
  @PrimaryGeneratedColumn('uuid')
  task_id: string;

  // project_id (fk)
  @ManyToOne(() => Project, (p) => p.tasks, {
    nullable: false,
    onDelete: 'CASCADE',
  })
  @JoinColumn({ name: 'project_id' })
  project: Project;

  // owner_id (fk) (user)
  @ManyToOne(() => User, (u) => u.owned_tasks, { nullable: false })
  @JoinColumn({ name: 'owner_id' })
  owner: User;

  // assignee_id (fk) (user)
  @ManyToOne(() => User, (u) => u.assigned_tasks, { nullable: true })
  @JoinColumn({ name: 'assignee_id' })
  assignee?: User | null;

  @Column({ type: 'enum', enum: TaskPriority, default: TaskPriority.MEDIUM })
  priority: TaskPriority;

  @Column({ type: 'enum', enum: TaskStatus, default: TaskStatus.ON_PROGRESS })
  status: TaskStatus;

  @Column({ type: 'date', nullable: true })
  start_date: Date | null;

  @Column({ type: 'date', nullable: true })
  due_date: Date | null;

  @Column({ type: 'int', nullable: true })
  estimate_minutes: number | null;

  @Column({ type: 'int', default: 0 })
  order_index: number;

  @OneToMany(() => Subtask, (s) => s.task)
  subtasks?: Subtask[];

  @OneToMany(() => Worklog, (w) => w.task)
  worklogs?: Worklog[];
}
