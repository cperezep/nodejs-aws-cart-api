import { Injectable } from '@nestjs/common';
import { InjectRepository } from '@nestjs/typeorm';
import { Repository } from 'typeorm';
import { Cart, CartStatuses } from '../models';
import { PutCartPayload } from 'src/order/type';

import { CartEntity, CartItemEntity, CartStatus } from '../entities';

@Injectable()
export class CartService {
  constructor(
    @InjectRepository(CartEntity)
    private readonly cartsRepository: Repository<CartEntity>,
    @InjectRepository(CartItemEntity)
    private readonly cartItemsRepository: Repository<CartItemEntity>,
  ) {}

  private async getProductsByIds(productIds: string[]) {
    if (productIds.length === 0) {
      return new Map();
    }

    const baseUrl = process.env.PRODUCT_SERVICE_URL;
    if (!baseUrl) {
      return new Map();
    }

    const products = await Promise.all(
      productIds.map(async (productId) => {
        const response = await fetch(`${baseUrl}/products/${productId}`);
        if (!response.ok) {
          return null;
        }
        return response.json();
      }),
    );

    return new Map(
      products
        .filter((product) => Boolean(product?.id))
        .map((product) => [product.id, product]),
    );
  }

  private async toApiCart(cart: CartEntity): Promise<Cart> {
    const productIds = cart.items.map((item) => item.productId);
    const productsMap = await this.getProductsByIds(productIds);

    return {
      id: cart.id,
      user_id: cart.userId,
      created_at: cart.createdAt.getTime(),
      updated_at: cart.updatedAt.getTime(),
      status:
        cart.status === CartStatus.ORDERED
          ? CartStatuses.ORDERED
          : CartStatuses.OPEN,
      items: cart.items
        .map((item) => {
          const product = productsMap.get(item.productId) || {
            id: item.productId,
            title: item.productTitle,
            description: item.productDescription,
            price: item.productPrice,
          };
          return {
            product,
            count: item.count,
          };
        }),
    };
  }

  async findByUserId(userId: string): Promise<Cart | null> {
    const cart = await this.cartsRepository.findOne({
      where: {
        userId,
        status: CartStatus.OPEN,
      },
      relations: ['items'],
    });

    if (!cart) {
      return null;
    }

    return this.toApiCart(cart);
  }

  async createByUserId(userId: string): Promise<Cart> {
    const cart = this.cartsRepository.create({
      userId,
      status: CartStatus.OPEN,
      items: [],
    });

    const saved = await this.cartsRepository.save(cart);
    return this.toApiCart(saved);
  }

  async findOrCreateByUserId(userId: string): Promise<Cart> {
    const userCart = await this.findByUserId(userId);

    if (userCart) {
      return userCart;
    }

    return await this.createByUserId(userId);
  }

  async updateByUserId(userId: string, payload: PutCartPayload): Promise<Cart> {
    const cart = await this.cartsRepository.findOne({
      where: { userId, status: CartStatus.OPEN },
      relations: ['items'],
    });

    let currentCart = cart;
    if (!currentCart) {
      currentCart = await this.cartsRepository.save(
        this.cartsRepository.create({
          userId,
          status: CartStatus.OPEN,
        }),
      );
    }

    const existingItem = await this.cartItemsRepository.findOne({
      where: {
        cart: { id: currentCart.id },
        productId: payload.product.id,
      },
      relations: ['cart'],
    });

    if (!existingItem && payload.count > 0) {
      await this.cartItemsRepository.save(
        this.cartItemsRepository.create({
          cart: currentCart,
          productId: payload.product.id,
          productTitle: payload.product.title,
          productDescription: payload.product.description,
          productPrice: payload.product.price,
          count: payload.count,
        }),
      );
    }

    if (existingItem && payload.count <= 0) {
      await this.cartItemsRepository.remove(existingItem);
    }

    if (existingItem && payload.count > 0) {
      existingItem.productTitle = payload.product.title;
      existingItem.productDescription = payload.product.description;
      existingItem.productPrice = payload.product.price;
      existingItem.count = payload.count;
      await this.cartItemsRepository.save(existingItem);
    }

    const updatedCart = await this.cartsRepository.findOneOrFail({
      where: { id: currentCart.id },
      relations: ['items'],
    });

    return this.toApiCart(updatedCart);
  }

  async removeByUserId(userId: string): Promise<void> {
    const cart = await this.cartsRepository.findOne({
      where: {
        userId,
        status: CartStatus.OPEN,
      },
    });

    if (!cart) {
      return;
    }

    await this.cartsRepository.remove(cart);
  }

  async markOrdered(userId: string): Promise<void> {
    const cart = await this.cartsRepository.findOne({
      where: { userId, status: CartStatus.OPEN },
    });

    if (!cart) {
      return;
    }

    cart.status = CartStatus.ORDERED;
    await this.cartsRepository.save(cart);
  }

  async getCartTotalByUserId(userId: string): Promise<number> {
    const cart = await this.findByUserId(userId);
    if (!cart) {
      return 0;
    }

    return cart.items.reduce(
      (sum, item) => sum + item.product.price * item.count,
      0,
    );
  }
}
