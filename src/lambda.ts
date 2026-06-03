import 'reflect-metadata';
import { Handler, Context, Callback } from 'aws-lambda';
import { NestFactory } from '@nestjs/core';
import { ExpressAdapter } from '@nestjs/platform-express';
import serverlessExpress from '@vendia/serverless-express';
import express from 'express';
import helmet from 'helmet';

import { AppModule } from './app.module';

let server: Handler;

async function bootstrapServer(): Promise<Handler> {
  if (server) {
    return server;
  }

  const expressApp = express();
  const app = await NestFactory.create(AppModule, new ExpressAdapter(expressApp));

  app.enableCors({
    origin: (req, callback) => callback(null, true),
  });
  app.use(helmet());

  await app.init();

  server = serverlessExpress({ app: expressApp });
  return server;
}

export const handler: Handler = async (
  event: unknown,
  context: Context,
  callback: Callback,
) => {
  const currentServer = await bootstrapServer();
  return currentServer(event, context, callback);
};