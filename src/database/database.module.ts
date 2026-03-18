import { Module, Global } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { drizzle } from 'drizzle-orm/postgres-js';
import * as postgresDriver from 'postgres';
import * as schema from './schema';

const postgres = (postgresDriver as any).default ?? postgresDriver;
export const DATABASE_TOKEN = 'DATABASE';

@Global()
@Module({
  providers: [
    {
      provide: DATABASE_TOKEN,
      inject: [ConfigService],
      useFactory: (config: ConfigService) => {
        const connectionString = config.getOrThrow<string>('DATABASE_URL');

        // postgres-js client — swap this for any other pg driver in the future
        const client = postgres(connectionString, {
          max: 10,           // connection pool size
          idle_timeout: 30,  // close idle connections after 30s
          connect_timeout: 10,
        });

        return drizzle(client, { schema, logger: config.get('NODE_ENV') === 'development' });
      },
    },
  ],
  exports: [DATABASE_TOKEN],
})
export class DatabaseModule {}

