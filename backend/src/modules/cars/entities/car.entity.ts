import {
  Entity,
  PrimaryGeneratedColumn,
  Column,
  ManyToOne,
  JoinColumn,
} from 'typeorm';
import { Brand } from '../../brands/entities/brand.entity';
import { Store } from '../../stores/entities/store.entity';

@Entity('cars')
export class Car {
  @PrimaryGeneratedColumn()
  id!: number;

  @Column()
  model!: string;

  @Column()
  version!: string;

  @Column()
  year!: string; // Mantido como string para suportar formatos compostos (Ex: "2018/2019")

  @Column()
  mileage!: string;

  @Column('decimal', { precision: 10, scale: 2 })
  price!: number;

  @Column('text', { nullable: true })
  description!: string;

  @Column('text', { nullable: true })
  images!: string; // Armazena as referências de imagem serializadas em formato string/JSON

  @Column({ name: 'brand_id' })
  brandId!: number;

  @ManyToOne(() => Brand, (brand) => brand.cars)
  @JoinColumn({ name: 'brand_id' })
  brand!: Brand;

  @Column({ name: 'store_id' })
  storeId!: number;

  @ManyToOne(() => Store, (store) => store.cars)
  @JoinColumn({ name: 'store_id' })
  store!: Store;
}
