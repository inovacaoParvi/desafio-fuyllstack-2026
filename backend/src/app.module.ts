import { Module } from '@nestjs/common';
import { TypeOrmModule } from '@nestjs/typeorm';
import { ServeStaticModule } from '@nestjs/serve-static';
import { join } from 'path';
import { BrandsModule } from './modules/brands/brands.module';
import { StoresModule } from './modules/stores/stores.module';
import { CarsModule } from './modules/cars/cars.module';
import { Brand } from './modules/brands/entities/brand.entity';
import { Store } from './modules/stores/entities/store.entity';
import { Car } from './modules/cars/entities/car.entity';

@Module({
  imports: [
    TypeOrmModule.forRoot({
      type: 'better-sqlite3',
      database: 'database.sqlite',
      entities: [Brand, Store, Car],
      synchronize: true,
    }),

    ServeStaticModule.forRoot({
      rootPath: join(process.cwd(), 'uploads'),
      serveRoot: '/uploads',
    }),

    BrandsModule,
    StoresModule,
    CarsModule,
  ],
})
export class AppModule {}
