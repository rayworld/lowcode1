import { Module } from '@nestjs/common';
import { DynamicDataController } from './dynamic-data.controller';
import { DynamicDataService } from './dynamic-data.service';
import { DynamicSchemaModule } from '../../database/dynamic-schema.module';

@Module({
  imports: [DynamicSchemaModule],
  controllers: [DynamicDataController],
  providers: [DynamicDataService],
  exports: [DynamicDataService],
})
export class DynamicDataModule {}
