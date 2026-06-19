import { Entity, PrimaryGeneratedColumn, Column, OneToMany } from 'typeorm';
import { Store } from '../../stores/entities/store.entity';
import { Car } from '../../cars/entities/car.entity';

@Entity('brands')
export class Brand {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column({ unique: true })
  name!: string;

  @OneToMany(() => Store, (store) => store.brand)
  stores!: Store[];

  @OneToMany(() => Car, (car) => car.brand)
  cars!: Car[];
}
