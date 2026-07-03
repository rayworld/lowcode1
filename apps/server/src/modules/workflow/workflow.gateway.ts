import {
  WebSocketGateway,
  WebSocketServer,
  SubscribeMessage,
  OnGatewayConnection,
  OnGatewayDisconnect,
  type OnGatewayInit,
} from '@nestjs/websockets';
import { Server, Socket } from 'socket.io';
import { Logger } from '@nestjs/common';

@WebSocketGateway({
  namespace: '/ws/workflows',
  cors: { origin: '*' },
})
export class WorkflowGateway implements OnGatewayInit, OnGatewayConnection, OnGatewayDisconnect {
  private readonly logger = new Logger(WorkflowGateway.name);

  @WebSocketServer()
  server!: Server;

  afterInit() {
    this.logger.log('Workflow WebSocket gateway initialized');
  }

  handleConnection(client: Socket) {
    this.logger.log(`Client connected: ${client.id}`);
  }

  handleDisconnect(client: Socket) {
    this.logger.log(`Client disconnected: ${client.id}`);
  }

  @SubscribeMessage('subscribe')
  handleSubscribe(client: Socket, workflowId: string) {
    client.join(`workflow:${workflowId}`);
    this.logger.log(`Client ${client.id} subscribed to workflow:${workflowId}`);
  }

  // Send workflow instance status update to subscribers
  emitInstanceUpdate(instanceId: string, workflowId: string, event: string, data?: Record<string, unknown>) {
    this.server.to(`workflow:${workflowId}`).emit('workflow:update', {
      instanceId,
      workflowId,
      event,
      data,
      timestamp: new Date().toISOString(),
    });
  }
}
