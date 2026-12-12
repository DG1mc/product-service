import {
  Controller, Get, Post, Put, Delete,
  Param, Body, Query, Headers, HttpCode, HttpStatus,
  UseInterceptors, UseGuards, ParseIntPipe, BadRequestException,
} from '@nestjs/common';
import { ProductsService } from './products.service.js';
import { UsersClient } from './users.client.js';
import { CreateProductDto } from './dto/create-product.dto.js';
import { UpdateProductDto } from './dto/update-product.dto.js';
import { FilterProductsDto } from './dto/filter-products.dto.js';
import { ProductResponseDto } from './dto/product-response.dto.js';
import { TransformInterceptor } from '../common/interceptors/transform.interceptor.js';
import { RolesGuard } from '../common/guards/roles.guard.js';
import { Roles } from '../common/decorators/roles.decorator.js';

@Controller('products')
@UseInterceptors(TransformInterceptor)
export class ProductsController {
  constructor(
    private readonly productsService: ProductsService,
    private readonly usersClient: UsersClient,
  ) { }

  @Get()
  async findAll(@Query() filter: FilterProductsDto): Promise<ProductResponseDto[]> {
    return this.productsService.findAll(filter);
  }

  @Get(':id')
  async findOne(@Param('id', ParseIntPipe) id: number): Promise<ProductResponseDto> {
    return this.productsService.findOne(id);
  }

  @Post()
  @UseGuards(RolesGuard)
  @Roles('admin')
  @HttpCode(HttpStatus.CREATED)
  async create(
    @Body() dto: CreateProductDto,
    @Headers('x-user-id') userIdHeader: string,
  ): Promise<ProductResponseDto> {
    const userId = Number(userIdHeader);
    if (!Number.isInteger(userId) || userId <= 0) {
      throw new BadRequestException('Header x-user-id wajib berupa angka');
    }
    // Validasi ke User Service lewat HTTP call
    await this.usersClient.ensureUserExists(userId);
    return this.productsService.create(dto, userId);
  }

  @Put(':id')
  @UseGuards(RolesGuard)
  @Roles('admin')
  async update(
    @Param('id', ParseIntPipe) id: number,
    @Body() dto: UpdateProductDto,
  ): Promise<ProductResponseDto> {
    return this.productsService.update(id, dto);
  }

  @Delete(':id')
  @UseGuards(RolesGuard)
  @Roles('admin')
  @HttpCode(HttpStatus.NO_CONTENT)
  async remove(@Param('id', ParseIntPipe) id: number): Promise<void> {
    return this.productsService.remove(id);
  }
}