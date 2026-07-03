import { Module } from '@nestjs/common';
import { DynamicSchemaModule } from '../../database/dynamic-schema.module';
import { ApplicationController } from './application.controller';
import { ApplicationService } from './application.service';
import { TemplateService } from './template.service';

@Module({
  imports: [DynamicSchemaModule],
  controllers: [ApplicationController],
  providers: [ApplicationService, TemplateService],
  exports: [ApplicationService, TemplateService],
})
export class ApplicationModule {}
