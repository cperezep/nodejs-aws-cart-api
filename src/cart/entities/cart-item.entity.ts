import {
  Column,
  Entity,
  JoinColumn,
  ManyToOne,
  PrimaryGeneratedColumn,
} from 'typeorm';

import { CartEntity } from './cart.entity';

@Entity({ name: 'cart_items' })
export class CartItemEntity {
  @PrimaryGeneratedColumn('uuid')
  id: string;

  @Column({ name: 'product_id', type: 'varchar', nullable: false })
  productId: string;

  @Column({ name: 'product_title', type: 'varchar', nullable: false })
  productTitle: string;

  @Column({ name: 'product_description', type: 'varchar', nullable: false })
  productDescription: string;

  @Column({ name: 'product_price', type: 'double precision', nullable: false })
  productPrice: number;

  @Column({ type: 'integer', nullable: false })
  count: number;

  @ManyToOne(() => CartEntity, (cart) => cart.items, {
    onDelete: 'CASCADE',
    nullable: false,
  })
  @JoinColumn({ name: 'cart_id' })
  cart: CartEntity;
}