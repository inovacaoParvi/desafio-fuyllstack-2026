import {
  IsNotEmpty,
  IsString,
  IsNumber,
  IsOptional,
  IsPositive,
} from 'class-validator';
import { Transform } from 'class-transformer';

export class CreateCarDto {
  @IsString()
  @IsNotEmpty()
  model!: string;

  @IsString()
  @IsNotEmpty()
  version!: string;

  @IsString()
  @IsNotEmpty()
  year!: string;

  @IsString()
  @IsNotEmpty()
  mileage!: string;

  // Converte o valor recebido da requisição HTTP para Number antes de rodar as validações
  @Transform(({ value }) => Number(value))
  @IsNumber()
  @IsPositive()
  @IsNotEmpty()
  price!: number;

  @IsString()
  @IsOptional()
  description?: string;

  @IsString()
  @IsOptional()
  images?: string;

  @Transform(({ value }) => Number(value))
  @IsNumber()
  @IsNotEmpty()
  brandId!: number;

  @Transform(({ value }) => Number(value))
  @IsNumber()
  @IsNotEmpty()
  storeId!: number;
}
