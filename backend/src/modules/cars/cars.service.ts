import {
  BadRequestException,
  Injectable,
  NotFoundException,
} from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Car } from './entities/car.entity';
import { CreateCarDto } from './dto/create-car.dto';
import { StoresService } from '../stores/stores.service';

@Injectable()
export class CarsService {
  constructor(
    @InjectRepository(Car)
    private readonly carRepository: Repository<Car>,
    private readonly storesService: StoresService, // Serviço injetado para cross-validation de regras de negócio
  ) {}

  async findAll() {
    return this.carRepository.find({
      relations: {
        brand: true,
        store: true,
      },
      order: { id: 'DESC' }, // Traz os lançamentos mais recentes primeiro na vitrine
    });
  }

  async create(createCarDto: CreateCarDto) {
    await this.validateBrandAndStore(
      createCarDto.brandId,
      createCarDto.storeId,
    );

    const car = this.carRepository.create(createCarDto);
    return this.carRepository.save(car);
  }

  // Faz a mesclagem explícita de propriedades para assegurar a persistência limpa das strings JSON de imagens
  async update(id: number, updateCarDto: CreateCarDto) {
    const car = await this.carRepository.findOne({ where: { id } });
    if (!car) {
      throw new NotFoundException('Carro não encontrado.');
    }

    await this.validateBrandAndStore(
      updateCarDto.brandId,
      updateCarDto.storeId,
    );

    const dadosAtualizados = {
      ...car,
      model: updateCarDto.model,
      version: updateCarDto.version,
      year: updateCarDto.year,
      mileage: updateCarDto.mileage,
      price: updateCarDto.price,
      description: updateCarDto.description,
      brandId: updateCarDto.brandId,
      storeId: updateCarDto.storeId,
      images: updateCarDto.images,
    };

    return this.carRepository.save(dadosAtualizados);
  }

  async remove(id: number) {
    const car = await this.carRepository.findOne({ where: { id } });
    if (!car) {
      throw new NotFoundException('Carro não encontrado.');
    }
    await this.carRepository.remove(car);
    return { message: 'Carro removido com sucesso!' };
  }

  // Intercepta e valida se a concessionária existe e se é vinculada de fato à marca selecionada
  private async validateBrandAndStore(brandId: number, storeId: number) {
    const store = await this.storesService.findOne(storeId);

    if (!store) {
      throw new BadRequestException('A loja informada não existe.');
    }

    if (store.brandId !== brandId) {
      throw new BadRequestException(
        'Regra de Negócio: A loja selecionada não pertence à marca informada.',
      );
    }
  }
}
