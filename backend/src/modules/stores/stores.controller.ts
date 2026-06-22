import { Controller, Get, Query, ParseIntPipe } from '@nestjs/common';
import { StoresService } from './stores.service';

@Controller('stores')
export class StoresController {
  constructor(private readonly storesService: StoresService) {}

  @Get()
  findByBrand(@Query('brandId', ParseIntPipe) brandId: number) {
    return this.storesService.findByBrand(brandId);
  }
}
