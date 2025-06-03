import { Module } from '@nestjs/common';
import { AppController } from './app.controller';
import { AppService } from './app.service';
import { AuthGuard, KeycloakConnectModule, ResourceGuard, RoleGuard } from 'nest-keycloak-connect';
import { keycloakConfig } from './keycloak/keycloak.config';
import { KeycloakConfigService } from './keycloak/keycloak.config.service';
import { APP_GUARD } from '@nestjs/core';
import { ProjectModule } from './project/project.module';

@Module({
  imports: [
    ProjectModule
    /*KeycloakConnectModule.registerAsync({
      useClass: KeycloakConfigService,
    }),*/
  ],
  controllers: [AppController],
  providers: [AppService, KeycloakConfigService]
})
export class AppModule {}
