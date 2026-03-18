import { ConflictException, Inject, Injectable } from '@nestjs/common';
import { eq } from 'drizzle-orm';
import * as bcrypt from 'bcrypt';
import { DATABASE_TOKEN } from '@/database/database.module';
import { users, type User } from '@/database/schema';
import { CreateUserDto } from './dto/create-user.dto';

@Injectable()
export class UsersService {
  constructor(@Inject(DATABASE_TOKEN) private readonly db: any) {}

  async create(dto: CreateUserDto): Promise<Omit<User, 'passwordHash'>> {
    const existing = await this.db
      .select({ id: users.id })
      .from(users)
      .where(eq(users.email, dto.email.toLowerCase()))
      .limit(1);

    if (existing.length > 0) {
      throw new ConflictException('Email already in use');
    }

    const passwordHash = await bcrypt.hash(dto.password, 12);

    const [created] = await this.db
      .insert(users)
      .values({
        nome: dto.nome,
        email: dto.email.toLowerCase(),
        nascimento: dto.nascimento,
        cpf: dto.cpf,
        passwordHash,
      })
      .returning();

    const { passwordHash: _, ...safeUser } = created;
    return safeUser;
  }
}
