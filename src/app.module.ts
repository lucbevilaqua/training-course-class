import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { ThrottlerModule, ThrottlerGuard } from '@nestjs/throttler';
import { APP_GUARD } from '@nestjs/core';
import { DatabaseModule } from './database/database.module';
import { UsersModule } from './users/users.module';

@Module({
  imports: [
    // Environment variables — available everywhere
    ConfigModule.forRoot({ isGlobal: true }),

    // Rate limiting — globally applied via APP_GUARD below
    ThrottlerModule.forRootAsync({
      useFactory: () => ({
        throttlers: [
          {
            ttl: parseInt(process.env.THROTTLE_TTL ?? '60000'),
            limit: parseInt(process.env.THROTTLE_LIMIT ?? '20'),
          },
        ],
      }),
    }),

    DatabaseModule,
    UsersModule,
  ],
  providers: [
    // Applies rate limiting to every route globally
    { provide: APP_GUARD, useClass: ThrottlerGuard },
  ],
})
export class AppModule {}
