import { Module } from '@nestjs/common';
import { PrismaModule } from './database/prisma.module';
import { DynamicSchemaModule } from './database/dynamic-schema.module';
import { AuthModule } from './modules/auth/auth.module';
import { ApplicationModule } from './modules/application/application.module';
import { DataModelModule } from './modules/data-model/data-model.module';
import { PageModule } from './modules/page/page.module';
import { FormModule } from './modules/form/form.module';
import { WorkflowModule } from './modules/workflow/workflow.module';
import { PermissionModule } from './modules/permission/permission.module';
import { DynamicDataModule } from './modules/dynamic-data/dynamic-data.module';

@Module({
  imports: [
    PrismaModule,
    DynamicSchemaModule,
    AuthModule,
    ApplicationModule,
    DataModelModule,
    PageModule,
    FormModule,
    WorkflowModule,
    PermissionModule,
    DynamicDataModule,
  ],
})
export class AppModule {}
