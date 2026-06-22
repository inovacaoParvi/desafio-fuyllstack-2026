import { Injectable, OnModuleInit } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Brand } from './entities/brand.entity';
import { Store } from '../stores/entities/store.entity';

@Injectable()
export class BrandsService implements OnModuleInit {
  constructor(
    @InjectRepository(Brand)
    private readonly brandRepository: Repository<Brand>,
    @InjectRepository(Store)
    private readonly storeRepository: Repository<Store>,
  ) {}

  // Executa automaticamente a carga inicial assim que o módulo é inicializado pelo NestJS
  async onModuleInit() {
    await this.seedDatabase();
  }

  private async seedDatabase() {
    const defaultData = [
      {
        brand: 'BYD',
        stores: ['BYD Recife', 'BYD Salvador'],
      },
      {
        brand: 'Hyundai',
        stores: ['Pateo Afogados', 'Pateo São Luis'],
      },
      {
        brand: 'Toyota',
        stores: ['Toyolex Ibiribeira', 'Toyolex Natal'],
      },
      {
        brand: 'Volkswagen',
        stores: ['Bremen Recife', 'Bremen João Pessoa'],
      },
    ];

    // Evita a duplicação verificando se o banco já foi populado anteriormente
    const count = await this.brandRepository.count();
    if (count > 0) {
      console.log('🌱 Sistema Carregado com sucesso.');
      return;
    }

    console.log('🌱 Iniciando o carregamento dos dados padrões (Seed)...');

    for (const item of defaultData) {
      const brand = this.brandRepository.create({ name: item.brand });
      const savedBrand = await this.brandRepository.save(brand);

      // Instancia e vincula as concessionárias diretamente à marca criada
      for (const storeName of item.stores) {
        const store = this.storeRepository.create({
          name: storeName,
          brandId: savedBrand.id,
        });
        await this.storeRepository.save(store);
      }
    }

    console.log('🌱 Seed concluído com sucesso!');
  }

  // Retorna as marcas em ordem alfabética para alimentar o select do formulário
  async findAll() {
    return this.brandRepository.find({ order: { name: 'ASC' } });
  }
}
