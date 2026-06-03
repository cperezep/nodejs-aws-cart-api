import { Test, TestingModule } from '@nestjs/testing';

import { CartController } from './cart.controller';
import { CartService } from './services';
import { OrderService } from '../order';

describe('CartController', () => {
  let controller: CartController;

  beforeEach(async () => {
    const module: TestingModule = await Test.createTestingModule({
      controllers: [CartController],
      providers: [
        {
          provide: CartService,
          useValue: {},
        },
        {
          provide: OrderService,
          useValue: {},
        },
      ],
    }).compile();

    controller = module.get<CartController>(CartController);
  });

  it('should be defined', () => {
    expect(controller).toBeDefined();
  });
});
