import { Controller, Get, Post, Patch, Delete, Body, Param, UseGuards, Req } from '@nestjs/common';
import { ApiTags, ApiOperation, ApiBearerAuth } from '@nestjs/swagger';
import { JwtAuthGuard } from '../../common/guards/jwt-auth.guard';
import { WorkflowService } from './workflow.service';

@ApiTags('Workflows')
@ApiBearerAuth()
@UseGuards(JwtAuthGuard)
@Controller('applications/:appId/workflows')
export class WorkflowController {
  constructor(private readonly workflowService: WorkflowService) {}

  // --- Workflow Definitions ---

  @Get()
  @ApiOperation({ summary: 'List all workflows' })
  async findAll(@Param('appId') appId: string) {
    return { success: true, data: await this.workflowService.findAll(appId) };
  }

  @Get(':id')
  @ApiOperation({ summary: 'Get workflow by ID with recent instances' })
  async findOne(@Param('id') id: string) {
    return { success: true, data: await this.workflowService.findOne(id) };
  }

  @Post()
  @ApiOperation({ summary: 'Create a workflow' })
  async create(@Param('appId') appId: string, @Body() dto: { name: string; definition?: Record<string, unknown> }) {
    return { success: true, data: await this.workflowService.create(appId, dto) };
  }

  @Patch(':id')
  @ApiOperation({ summary: 'Update workflow' })
  async update(@Param('id') id: string, @Body() dto: Record<string, unknown>) {
    return { success: true, data: await this.workflowService.update(id, dto) };
  }

  @Post(':id/publish')
  @ApiOperation({ summary: 'Publish a workflow' })
  async publish(@Param('id') id: string) {
    return { success: true, data: await this.workflowService.publish(id) };
  }

  @Delete(':id')
  @ApiOperation({ summary: 'Delete workflow and all instances' })
  async delete(@Param('id') id: string) {
    await this.workflowService.delete(id);
    return { success: true, data: null };
  }

  // --- Instances ---

  @Post(':id/instances')
  @ApiOperation({ summary: 'Start a new workflow instance' })
  async startInstance(@Param('id') workflowId: string, @Body() dto: { data?: Record<string, unknown> }) {
    return { success: true, data: await this.workflowService.startInstance(workflowId, dto.data) };
  }

  @Get(':id/instances')
  @ApiOperation({ summary: 'List instances for a workflow' })
  async getInstances(@Param('id') workflowId: string) {
    return { success: true, data: await this.workflowService.getInstances(workflowId) };
  }

  @Get('instances')
  @ApiOperation({ summary: 'List all instances across workflows' })
  async getAllInstances() {
    return { success: true, data: await this.workflowService.getInstances() };
  }

  @Get('instances/:instanceId')
  @ApiOperation({ summary: 'Get instance details with logs' })
  async getInstance(@Param('instanceId') instanceId: string) {
    return { success: true, data: await this.workflowService.getInstance(instanceId) };
  }

  // --- Approval Actions ---

  @Post('instances/:instanceId/approve')
  @ApiOperation({ summary: 'Approve a workflow instance' })
  async approve(
    @Param('instanceId') instanceId: string,
    @Body() dto: { comment?: string },
    @Req() req: any,
  ) {
    const actor = req.user?.username || 'system';
    return { success: true, data: await this.workflowService.approve(instanceId, actor, dto.comment) };
  }

  @Post('instances/:instanceId/reject')
  @ApiOperation({ summary: 'Reject a workflow instance' })
  async reject(
    @Param('instanceId') instanceId: string,
    @Body() dto: { comment?: string },
    @Req() req: any,
  ) {
    const actor = req.user?.username || 'system';
    return { success: true, data: await this.workflowService.reject(instanceId, actor, dto.comment) };
  }

  // --- Logs ---

  @Get('instances/:instanceId/logs')
  @ApiOperation({ summary: 'Get workflow instance logs' })
  async getLogs(@Param('instanceId') instanceId: string) {
    return { success: true, data: await this.workflowService.getLogs(instanceId) };
  }
}
