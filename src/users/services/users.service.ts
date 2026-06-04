import { Injectable } from '@nestjs/common';
import { randomUUID } from 'node:crypto';
import { User } from '../models';

@Injectable()
export class UsersService {
  private readonly users: Record<string, User>;

  constructor() {
    this.users = {};
  }

  findOne(name: string): User | undefined {
    return Object.values(this.users).find(user => user.name === name);
  }

  createOne({ name, password }: User): User {
    const id = randomUUID();
    this.users[id] = { id, name, password };

    return this.users[id];
  }
}
