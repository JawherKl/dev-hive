import {
  Controller,
  Post,
  Body,
  HttpCode,
  HttpStatus,
  UseGuards,
  Req,
} from '@nestjs/common';
import { UserService } from './user.service';
import { KeycloakService } from '../keycloak/keycloak.service';
import { CreateUserDto } from '../dto/create-user.dto';
import { JwtAuthGuard } from '../auth/guards/jwt-auth.guard';

@Controller('auth')
export class UserController {
  constructor(
    private readonly userService: UserService,
    private readonly keycloakService: KeycloakService
  ) {}

  @Post('register')
  async register(@Body() createUserDto: CreateUserDto) {
    const user = await this.userService.create(createUserDto);
    return { message: 'User registered successfully', user };
  }

  @Post('login')
  @HttpCode(HttpStatus.OK)
  async login(
    @Body() { email, password }: { email: string; password: string }
  ) {
    const tokens = await this.keycloakService.login(email, password);
    const user = await this.userService.findByEmail(email);
    return { tokens, user };
  }

  @Post('logout')
  @UseGuards(JwtAuthGuard)
  @HttpCode(HttpStatus.OK)
  async logout(@Body() { refreshToken }: { refreshToken: string }) {
    await this.keycloakService.logout(refreshToken);
    return { message: 'Logged out successfully' };
  }
}