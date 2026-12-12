import { Module } from '@nestjs/common';
import { ProductsController } from './products.controller.js';
import { ProductsService } from './products.service.js';
import { UsersClient } from './users.client.js';

@Module({
  controllers: [ProductsController],
  providers: [ProductsService, UsersClient],
})
export class ProductsModule {}
