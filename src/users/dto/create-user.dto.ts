import { IsEmail, IsString, MinLength, MaxLength } from 'class-validator';

export class CreateUserDto {
  @IsString()
  @MinLength(2)
  @MaxLength(255)
  nome: string;

  @IsEmail()
  email: string;

  @IsString()
  @MinLength(6)
  @MaxLength(72) // bcrypt limit
  password: string;

  @IsString()
  @MinLength(10)
  @MaxLength(255)
  nascimento: string;

  @IsString()
  @MinLength(11)
  @MaxLength(20)
  cpf: string;
}
