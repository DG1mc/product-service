import { Injectable, ConflictException } from '@nestjs/common';
import { plainToInstance } from 'class-transformer';
import { CreateProductDto } from './dto/create-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';
import { FilterProductsDto } from './dto/filter-products.dto.js';
import { ProductResponseDto } from './dto/product-response.dto.js';
import { ResourceNotFoundException } from '../common/exceptions/resource-not-found.exception.js';

export interface Product {
  id: number;
  name: string;
  slug: string;
  category: string;
  price: number;
  stock: number;
  description?: string;
  createdBy: number;
  createdAt: Date;
}

@Injectable()
export class ProductsService {
  private products: Product[] = [
    {
      id: 1,
      name: 'Laptop',
      slug: 'laptop',
      category: 'electronics',
      price: 15000000,
      stock: 10,
      description: 'Laptop gaming',
      createdBy: 1,
      createdAt: new Date(),
    },
  ];
  private nextId = 2;

  private toResponse(product: Product): ProductResponseDto {
    return plainToInstance(ProductResponseDto, product, { excludeExtraneousValues: true });
  }

  private findProduct(id: number): Product {
    const product = this.products.find((p) => p.id === id);
    if (!product) {
      throw new ResourceNotFoundException('Produk', id);
    }
    return product;
  }

  async findAll(filter: FilterProductsDto): Promise<ProductResponseDto[]> {
    return this.products
      .filter(
        (p) =>
          (!filter.category || p.category.toLowerCase() === filter.category.toLowerCase()) &&
          (filter.minPrice === undefined || p.price >= filter.minPrice),
      )
      .map((p) => this.toResponse(p));
  }

  async findOne(id: number): Promise<ProductResponseDto> {
    return this.toResponse(this.findProduct(id));
  }

  async create(dto: CreateProductDto, createdBy: number): Promise<ProductResponseDto> {
    if (this.products.some((p) => p.slug === dto.slug)) {
      throw new ConflictException('Slug sudah dipakai');
    }
    const product: Product = { id: this.nextId++, ...dto, createdBy, createdAt: new Date() };
    this.products.push(product);
    return this.toResponse(product);
  }

  async update(id: number, dto: UpdateProductDto): Promise<ProductResponseDto> {
    const product = this.findProduct(id);
    if (dto.slug && this.products.some((p) => p.slug === dto.slug && p.id !== id)) {
      throw new ConflictException('Slug sudah dipakai');
    }
    Object.assign(product, dto);
    return this.toResponse(product);
  }

  async remove(id: number): Promise<void> {
    const product = this.findProduct(id);
    this.products.splice(this.products.indexOf(product), 1);
  }
}
