import { Module } from '@nestjs/common';
import { WorkflowController } from './workflow.controller';
import { WorkflowService } from './workflow.service';
import { WorkflowGateway } from './workflow.gateway';

@Module({
  controllers: [WorkflowController],
  providers: [WorkflowService, WorkflowGateway],
  exports: [WorkflowService],
})
export class WorkflowModule {}
