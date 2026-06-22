import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  OneToMany,
  JoinColumn,
} from 'typeorm';
import { Brand } from '../../brands/entities/brand.entity';
import { Car } from '../../cars/entities/car.entity';

@Entity('stores')
export class Store {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  name!: string;

  @Column({ name: 'brand_id' })
  brandId!: number;

  @ManyToOne(() => Brand, (brand) => brand.stores, { onDelete: 'CASCADE' })
  @JoinColumn({ name: 'brand_id' })
  brand!: Brand;

  @OneToMany(() => Car, (car) => car.store)
  cars!: Car[];
}
