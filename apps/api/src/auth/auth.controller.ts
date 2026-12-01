import { Body, Controller, Get, HttpCode, Post } from '@nestjs/common';
import type { AuthUser } from './auth-user.js';
import { credentialsSchema, type Credentials } from './auth.schemas.js';
import { AuthService } from './auth.service.js';
import { CurrentUser, Public } from './decorators.js';

@Controller('auth')
export class AuthController {
  constructor(private readonly authService: AuthService) {}

  @Public()
  @Post('register')
  register(@Body({ schema: credentialsSchema }) credentials: Credentials) {
    return this.authService.register(credentials);
  }

  @Public()
  @Post('login')
  @HttpCode(200)
  login(@Body({ schema: credentialsSchema }) credentials: Credentials) {
    return this.authService.login(credentials);
  }

  @Get('me')
  me(@CurrentUser() user: AuthUser) {
    return user;
  }
}
