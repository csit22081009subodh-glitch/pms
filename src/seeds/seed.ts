/* eslint-disable @typescript-eslint/no-unsafe-assignment */
/* eslint-disable @typescript-eslint/no-unsafe-member-access */
/* eslint-disable @typescript-eslint/no-unsafe-return */
import { faker } from '@faker-js/faker';
import * as bcrypt from 'bcryptjs';
import 'dotenv/config';
import { Repository } from 'typeorm';

import dataSource from 'src/database/data-source';

import { ProjectMember } from 'src/projects/entities/project-member.entity';
import { Project } from 'src/projects/entities/project.entity';
import { Subtask } from 'src/subtasks/entities/subtask.entity';
import { Task } from 'src/tasks/entities/task.entity';
import { User } from 'src/user/entities/user.entity';
import { Worklog } from 'src/worklogs/entities/worklog.entity';

import { ProjectStatus } from 'src/common/enums/project.status.enum';
import { TaskPriority } from 'src/common/enums/task.priority.enum';
import { TaskStatus } from 'src/common/enums/task.status.enum';
import { Role } from 'src/common/enums/user.role.enum';

// ----------------- Config -----------------
faker.seed(777);

// If your Project.project_roles column is TEXT (not array/json), set 'text' and it will join with commas.
const PROJECT_ROLES_MODE: 'array' | 'text' = 'array';

// ----------------- Helpers -----------------
const toE164 = (countryCode: string, local: string): string => {
  const cc = countryCode.startsWith('+') ? countryCode : `+${countryCode}`;
  const digits = local.replace(/\D+/g, '');
  return `${cc}${digits}`;
};

const hashPw = (plain: string): Promise<string> => bcrypt.hash(plain, 10);

function getProjectId(p: Project): string {
  if (!p.project_id) throw new Error('Project not persisted (missing id)');
  return p.project_id;
}
function getUserId(u: User): string {
  if (!u.user_id) throw new Error('User not persisted (missing id)');
  return u.user_id;
}

function assertMemberOfProject(
  membership: Map<string, Set<string>>,
  projectId: string,
  userId: string,
  msg: string,
) {
  const set = membership.get(projectId);
  if (!set || !set.has(userId)) throw new Error(msg);
}

function normalizeProjectRoles(roles: string[]) {
  return PROJECT_ROLES_MODE === 'array'
    ? (roles as unknown as any)
    : roles.join(',');
}

// ----------------- Purge (TRUNCATE … CASCADE) -----------------
async function purge(userRepo: Repository<User>) {
  await userRepo.manager.query(`
    TRUNCATE TABLE
      "project_members",
      "worklogs",
      "subtasks",
      "tasks",
      "projects",
      "user"
    RESTART IDENTITY CASCADE;
  `);
}

// ----------------- Main -----------------
async function main() {
  await dataSource.initialize();
  await dataSource.runMigrations();

  const userRepo = dataSource.getRepository(User);

  // Optional reset (default true)
  if ((process.env.SEED_RESET ?? 'true') === 'true') {
    console.log('⚡ Purging existing data …');
    await purge(userRepo);
  }

  await dataSource.transaction(async (trx) => {
    const userR = trx.getRepository(User);
    const projectR = trx.getRepository(Project);
    const pmR = trx.getRepository(ProjectMember);
    const taskR = trx.getRepository(Task);
    const subtaskR = trx.getRepository(Subtask);
    const worklogR = trx.getRepository(Worklog);

    // ---------- USERS ----------
    const admin = await userR.save(
      userR.create({
        first_name: 'Admin',
        last_name: 'User',
        password: await hashPw('admin123'),
        phone: '+9779800000001',
        designation: 'Administrator',
        avatar: 'https://avatar.iran.liara.run/public/20',
        department_name: 'IT',
        user_role: Role.ADMIN,
      }),
    );

    const usedPhones = new Set<string>([admin.phone]);
    const genUniquePhone = (): string => {
      let phone = '';
      do {
        phone = toE164(
          '+977',
          `98${faker.number.int({ min: 10000000, max: 99999999 })}`,
        );
      } while (usedPhones.has(phone));
      usedPhones.add(phone);
      return phone;
    };

    // Create several regular users (Role.USER)
    const userPwd = await hashPw('user123');
    const regularUsers = await userR.save(
      Array.from({ length: 6 }).map(() =>
        userR.create({
          first_name: faker.person.firstName(),
          last_name: faker.person.lastName(),
          password: userPwd,
          phone: genUniquePhone(),
          designation: faker.person.jobTitle(),
          avatar: faker.image.avatarGitHub(),
          department_name: faker.helpers.arrayElement([
            'Engineering',
            'Product',
            'QA',
            'Design',
          ]),
          created_by: admin,
          user_role: Role.USER,
        }),
      ),
    );

    // ---------- PROJECTS ----------
    const projectRoles = [
      'Team Lead',
      'Manager',
      'Developer',
      'Designer',
      'QA',
    ];
    const projects = await projectR.save(
      Array.from({ length: 5 }).map(() =>
        projectR.create({
          title: `${faker.commerce.productAdjective()} ${faker.commerce.product()}`,
          description: faker.commerce.productDescription(),
          start_date: faker.date.past({ years: 1 }),
          end_date: null,
          project_roles: normalizeProjectRoles(projectRoles),
          project_status: faker.helpers.arrayElement<ProjectStatus>([
            ProjectStatus.PENDING,
            (ProjectStatus as any).ON_HOLD ?? ProjectStatus.PENDING,
            ProjectStatus.COMPLETED,
          ]),
          owner: admin, // ownerUserId (ManyToOne)
        }),
      ),
    );

    // ---------- PROJECT MEMBERS ----------
    // For each project: include admin + a random subset of regular users
    const allMembers: ProjectMember[] = [];
    for (const p of projects) {
      const pickedUsers = faker.helpers.arrayElements(regularUsers, {
        min: 3,
        max: Math.min(regularUsers.length, 5),
      });
      const members = [
        pmR.create({ project: p, user: admin }), // admin is member
        ...pickedUsers.map((u) => pmR.create({ project: p, user: u })),
      ];
      allMembers.push(...members);
    }
    const savedMembers = await pmR.save(allMembers);

    // Build quick membership structures
    const membership = new Map<string, Set<string>>();
    for (const m of savedMembers) {
      const pid = getProjectId(m.project);
      const uid = getUserId(m.user);
      if (!membership.has(pid)) membership.set(pid, new Set());
      membership.get(pid)!.add(uid);
    }

    // Map projectId -> User[] who are members of that project
    const membersByProject = new Map<string, User[]>();
    for (const p of projects) {
      const pid = getProjectId(p);
      const members = savedMembers
        .filter((m) => getProjectId(m.project) === pid)
        .map((m) => m.user);
      membersByProject.set(pid, members);
    }

    // ---------- TASKS ----------
    const tasks: Task[] = [];
    const taskStatusOptions: TaskStatus[] = [
      TaskStatus.ON_PROGRESS,
      TaskStatus.COMPLETED,
      (TaskStatus as any).PENDING ?? TaskStatus.ON_PROGRESS,
      (TaskStatus as any).ON_HOLD ?? TaskStatus.ON_PROGRESS,
    ];
    const priorityOptions: TaskPriority[] = [
      (TaskPriority as any).LOW ?? TaskPriority.MEDIUM,
      TaskPriority.MEDIUM,
      TaskPriority.HIGH,
    ];

    for (let i = 0; i < 5; i++) {
      const proj = faker.helpers.arrayElement(projects);
      const pid = getProjectId(proj);

      // Pick assignee **from actual members of this project**; prefer a non-admin user
      const projectMembers = membersByProject.get(pid) ?? [];
      const nonAdminMembers = projectMembers.filter(
        (u) => u.user_role !== Role.ADMIN,
      );
      const assignee: User =
        (nonAdminMembers.length
          ? faker.helpers.arrayElement(nonAdminMembers)
          : faker.helpers.arrayElement(projectMembers)) || admin;

      const assigneeId = getUserId(assignee);
      assertMemberOfProject(
        membership,
        pid,
        assigneeId,
        'Assignee must be a member of the project',
      );

      const projStart = proj.start_date;
      if (!projStart) throw new Error('Project start_date missing');

      const start = faker.date.between({ from: projStart, to: new Date() });
      const due = faker.date.soon({ days: 30, refDate: start });

      tasks.push(
        taskR.create({
          project: proj,
          owner: admin, // owner/creator
          assignee,
          priority: faker.helpers.arrayElement(priorityOptions),
          status: faker.helpers.arrayElement(taskStatusOptions),
          start_date: start,
          due_date: due,
          estimate_minutes: faker.number.int({ min: 60, max: 8 * 60 }),
          order_index: i + 1,
        }),
      );
    }
    const savedTasks = await taskR.save(tasks);

    // ---------- SUBTASKS ----------
    const subtaskStatusOptions: TaskStatus[] = [
      TaskStatus.ON_PROGRESS,
      TaskStatus.COMPLETED,
      (TaskStatus as any).ON_HOLD ?? TaskStatus.ON_PROGRESS,
    ];

    const subtasks: Subtask[] = [];
    for (let i = 0; i < 5; i++) {
      const task = savedTasks[i % savedTasks.length];
      const proj = task.project;
      const pid = getProjectId(proj);

      // Reporter: pick any member of the project
      const projectMembers = membersByProject.get(pid) ?? [admin];
      const reporter = faker.helpers.arrayElement(projectMembers);
      const reporterId = getUserId(reporter);
      const assigneeId = getUserId(task.assignee as User);

      assertMemberOfProject(
        membership,
        pid,
        reporterId,
        'Reporter must be a member of the project',
      );
      assertMemberOfProject(
        membership,
        pid,
        assigneeId,
        'Assignee must be a member of the project',
      );

      if (!task.start_date || !task.due_date)
        throw new Error('Task dates missing');

      const start = faker.date.between({
        from: task.start_date,
        to: task.due_date,
      });

      subtasks.push(
        subtaskR.create({
          task,
          title: `${faker.hacker.verb()} ${faker.hacker.noun()}`,
          status: faker.helpers.arrayElement(subtaskStatusOptions),
          description: faker.lorem.sentence(),
          start_date: start,
          end_date: null,
          reporter,
          assignee: task.assignee,
          file_url: faker.datatype.boolean() ? faker.internet.url() : null,
        }),
      );
    }
    const savedSubtasks = await subtaskR.save(subtasks);

    // ---------- WORKLOGS ----------
    const worklogs: Worklog[] = [];
    for (let i = 0; i < 5; i++) {
      const task = faker.helpers.arrayElement(savedTasks);
      const who = task.assignee as User;

      if (!task.start_date || !task.due_date)
        throw new Error('Task dates missing for worklog');

      worklogs.push(
        worklogR.create({
          task,
          user: who,
          date: faker.date.between({
            from: task.start_date,
            to: task.due_date,
          }),
          minutes: faker.number.int({ min: 30, max: 240 }),
          note: faker.hacker.phrase(),
        }),
      );
    }
    await worklogR.save(worklogs);

    if (!savedSubtasks.length) throw new Error('No subtasks saved');
  });

  console.log('Seed complete.');
  await dataSource.destroy();
}

// ----------------- Entry -----------------
void main().catch(async (err: unknown) => {
  if (err instanceof Error) {
    console.error('❌ Seed failed:', err.message);
    console.error(err.stack);
  } else {
    console.error('Seed failed with non-Error value:', err);
  }
  try {
    await dataSource.destroy();
  } catch {
    // ignore close errors
  }
  process.exit(1);
});
