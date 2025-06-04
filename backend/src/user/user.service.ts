import { Injectable } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { CreateUserDto } from '../dto/create-user.dto';
import { KeycloakService } from '../keycloak/keycloak.service';

@Injectable()
export class UserService {
  constructor(
    private prisma: PrismaService,
    private keycloakService: KeycloakService
  ) {}

  async create(createUserDto: CreateUserDto) {
    // First create user in Keycloak
    await this.keycloakService.createUser(createUserDto);

    // Then create user in local database
    return this.prisma.user.create({
      data: {
        name: createUserDto.name,
        email: createUserDto.email,
      },
    });
  }

  async findByEmail(email: string) {
    return this.prisma.user.findUnique({
      where: { email },
    });
  }
}