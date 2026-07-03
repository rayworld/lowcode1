import { Module } from '@nestjs/common';
import { DynamicSchemaModule } from '../../database/dynamic-schema.module';
import { DataModelController } from './data-model.controller';
import { DataModelService } from './data-model.service';

@Module({
  imports: [DynamicSchemaModule],
  controllers: [DataModelController],
  providers: [DataModelService],
  exports: [DataModelService],
})
export class DataModelModule {}
