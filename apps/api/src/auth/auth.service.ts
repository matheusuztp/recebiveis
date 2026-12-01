import { ConflictException, Injectable, UnauthorizedException } from '@nestjs/common';
import { JwtService } from '@nestjs/jwt';
import { InjectRepository } from '@nestjs/typeorm';
import type { Repository } from 'typeorm';
import type { JwtPayload } from './auth-user.js';
import type { Credentials } from './auth.schemas.js';
import { hashPassword, verifyPassword } from './password.js';
import { User } from './user.entity.js';

export type AccessToken = { accessToken: string };

@Injectable()
export class AuthService {
  constructor(
    @InjectRepository(User) private readonly users: Repository<User>,
    private readonly jwtService: JwtService,
  ) {}

  async register({ email, password }: Credentials): Promise<AccessToken> {
    const exists = await this.users.existsBy({ email });
    if (exists) throw new ConflictException('E-mail já cadastrado');

    const user = await this.users.save(
      this.users.create({ email, passwordHash: await hashPassword(password) }),
    );
    return this.issueToken(user);
  }

  async login({ email, password }: Credentials): Promise<AccessToken> {
    const user = await this.users.findOneBy({ email });
    const isValid = user ? await verifyPassword(password, user.passwordHash) : false;
    if (!user || !isValid) throw new UnauthorizedException('E-mail ou senha inválidos');

    return this.issueToken(user);
  }

  private async issueToken(user: User): Promise<AccessToken> {
    const payload: JwtPayload = { sub: user.id, email: user.email };
    return { accessToken: await this.jwtService.signAsync(payload) };
  }
}
