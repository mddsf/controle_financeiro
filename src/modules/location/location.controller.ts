import { FastifyReply } from 'fastify';
import { LocationService } from './location.service.js';
import { createLocationSchema, updateLocationSchema, searchLocationSchema } from './location.schema.js';
import { WorkspaceRequest } from '../../shared/types/index.js';
import { getClientInfo } from '../../shared/utils/audit.utils.js';

export class LocationController {
  constructor(private locationService: LocationService) {}

  async create(request: WorkspaceRequest, reply: FastifyReply) {
    const data = createLocationSchema.parse(request.body);
    const auditInfo = getClientInfo(request);

    const location = await this.locationService.createLocation(
      request.workspaceId,
      request.user.id,
      data,
      auditInfo
    );

    return reply.status(201).send(location);
  }

  async list(request: WorkspaceRequest, reply: FastifyReply) {
    const locations = await this.locationService.getLocationsByWorkspaceId(request.workspaceId);
    return reply.send(locations);
  }

  async search(request: WorkspaceRequest, reply: FastifyReply) {
    const { q } = searchLocationSchema.parse(request.query);

    const locations = await this.locationService.searchLocations(request.workspaceId, q);
    return reply.send(locations);
  }

  async getById(request: WorkspaceRequest, reply: FastifyReply) {
    const { id } = request.params as { id: string };

    const location = await this.locationService.getLocationById(id, request.workspaceId);

    if (!location) {
      return reply.status(404).send({
        statusCode: 404,
        error: 'Not Found',
        message: 'Local não encontrado',
      });
    }

    return reply.send(location);
  }

  async update(request: WorkspaceRequest, reply: FastifyReply) {
    const { id } = request.params as { id: string };
    const data = updateLocationSchema.parse(request.body);
    const auditInfo = getClientInfo(request);

    try {
      const location = await this.locationService.updateLocation(
        id,
        request.workspaceId,
        request.user.id,
        data,
        auditInfo
      );
      return reply.send(location);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erro ao atualizar local';
      return reply.status(400).send({
        statusCode: 400,
        error: 'Bad Request',
        message,
      });
    }
  }

  async delete(request: WorkspaceRequest, reply: FastifyReply) {
    const { id } = request.params as { id: string };
    const auditInfo = getClientInfo(request);

    try {
      await this.locationService.deleteLocation(
        id,
        request.workspaceId,
        request.user.id,
        auditInfo
      );
      return reply.status(204).send();
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erro ao excluir local';
      return reply.status(400).send({
        statusCode: 400,
        error: 'Bad Request',
        message,
      });
    }
  }

  async getHistory(request: WorkspaceRequest, reply: FastifyReply) {
    const { id } = request.params as { id: string };

    try {
      const history = await this.locationService.getLocationHistory(id, request.workspaceId);
      return reply.send(history);
    } catch (error) {
      const message = error instanceof Error ? error.message : 'Erro ao buscar histórico';
      return reply.status(404).send({
        statusCode: 404,
        error: 'Not Found',
        message,
      });
    }
  }
}
