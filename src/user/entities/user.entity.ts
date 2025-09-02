import { role } from 'src/common/interfaces/users/user.role.interface';
import { Column, Entity, PrimaryGeneratedColumn } from 'typeorm';

@Entity()
export class User {
  @PrimaryGeneratedColumn('uuid')
  _id: string;

  @Column()
  first_name: string;

  @Column()
  last_name: string;

  @Column({ select: false })
  password: string;

  @Column()
  country_code: string;

  @Column()
  phone_number: number;

  @Column()
  designation: string;

  @Column()
  avatar_url: string;

  @Column()
  department_name: string;

  @Column()
  user_role: role;

  @Column({ nullable: true })
  created_by: string;
}
