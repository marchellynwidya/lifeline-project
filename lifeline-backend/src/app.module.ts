import { Module } from '@nestjs/common';
import { ConfigModule } from '@nestjs/config';
import { PrismaModule } from './prisma/prisma.module';
import { StorageModule } from './storage/storage.module';
import { AuthModule } from './auth/auth.module';
import { CategoriesModule } from './categories/categories.module';
import { EntitiesModule } from './entities/entities.module';
import { ResponsibilitiesModule } from './responsibilities/responsibilities.module';
import { AttachmentsModule } from './attachments/attachments.module';
@Module({
  imports: [
    ConfigModule.forRoot({ isGlobal: true }),
    PrismaModule,
    StorageModule,
    AuthModule,
    CategoriesModule,
    EntitiesModule,
    ResponsibilitiesModule,
    AttachmentsModule,
  ],
})
export class AppModule {}