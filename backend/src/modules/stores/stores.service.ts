import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Store } from './entities/store.entity';

@Injectable()
export class StoresService {
  constructor(
    @InjectRepository(Store)
    private readonly storeRepository: Repository<Store>,
  ) {}

  // Retorna as concessionárias filtradas por marca em ordem alfabética para o select dinâmico
  async findByBrand(brandId: number) {
    return this.storeRepository.find({
      where: { brandId },
      order: { name: 'ASC' },
    });
  }

  // Utilizado para a validação cruzada de regras de negócio no gerenciamento de veículos
  async findOne(id: number) {
    return this.storeRepository.findOne({ where: { id } });
  }
}
