#!/usr/bin/env node
import 'source-map-support/register';
import * as path from 'node:path';
import * as dotenv from 'dotenv';
import * as cdk from 'aws-cdk-lib';

import { CartServiceStack } from '../lib/cart-service-stack';

dotenv.config({ path: path.join(__dirname, '..', '..', '.env') });

const app = new cdk.App();

new CartServiceStack(app, 'CartServiceStack', {
  env: {
    account: process.env.CDK_DEFAULT_ACCOUNT,
    region: process.env.CDK_DEFAULT_REGION || 'eu-west-1',
  },
  dbName: process.env.DB_NAME || 'cart',
  dbUsername: process.env.DB_USERNAME || 'postgres',
  productServiceUrl: process.env.PRODUCT_SERVICE_URL,
});
