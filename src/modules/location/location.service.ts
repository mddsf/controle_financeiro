import { prisma } from '../../config/database.js';
import { CreateLocationInput, UpdateLocationInput } from './location.schema.js';
import { createAuditLog } from '../../shared/utils/audit.utils.js';
import { AuditAction } from '../../shared/types/index.js';

export class LocationService {
  async createLocation(
    workspaceId: string,
    userId: string,
    data: CreateLocationInput,
    auditInfo: { ipAddress: string; userAgent: string }
  ) {
    const location = await prisma.location.create({
      data: {
        workspaceId,
        name: data.name,
      },
    });

    await createAuditLog({
      userId,
      entity: 'Location',
      entityId: location.id,
      action: AuditAction.CREATE,
      oldData: null,
      newData: location,
      ...auditInfo,
    });

    return location;
  }

  async getLocationsByWorkspaceId(workspaceId: string) {
    return prisma.location.findMany({
      where: { workspaceId, isActive: true },
      orderBy: { name: 'asc' },
    });
  }

  async searchLocations(workspaceId: string, query: string) {
    return prisma.location.findMany({
      where: {
        workspaceId,
        isActive: true,
        name: {
          contains: query,
          mode: 'insensitive',
        },
      },
      orderBy: { name: 'asc' },
      take: 10,
    });
  }

  async getLocationById(id: string, workspaceId: string) {
    return prisma.location.findFirst({
      where: { id, workspaceId },
    });
  }

  async updateLocation(
    id: string,
    workspaceId: string,
    userId: string,
    data: UpdateLocationInput,
    auditInfo: { ipAddress: string; userAgent: string }
  ) {
    const oldLocation = await prisma.location.findFirst({
      where: { id, workspaceId },
    });

    if (!oldLocation) {
      throw new Error('Local não encontrado');
    }

    // If name is being updated, create a history entry
    if (data.name && data.name !== oldLocation.name) {
      await prisma.locationNameHistory.create({
        data: {
          locationId: id,
          oldName: oldLocation.name,
          newName: data.name,
        },
      });
    }

    const location = await prisma.location.update({
      where: { id },
      data,
    });

    await createAuditLog({
      userId,
      entity: 'Location',
      entityId: id,
      action: AuditAction.UPDATE,
      oldData: oldLocation,
      newData: location,
      ...auditInfo,
    });

    return location;
  }

  async deleteLocation(
    id: string,
    workspaceId: string,
    userId: string,
    auditInfo: { ipAddress: string; userAgent: string }
  ) {
    const location = await prisma.location.findFirst({
      where: { id, workspaceId },
    });

    if (!location) {
      throw new Error('Local não encontrado');
    }

    // Soft delete - mark as inactive instead of deleting
    await prisma.location.update({
      where: { id },
      data: { isActive: false },
    });

    await createAuditLog({
      userId,
      entity: 'Location',
      entityId: id,
      action: AuditAction.DELETE,
      oldData: location,
      newData: { ...location, isActive: false },
      ...auditInfo,
    });
  }

  async getLocationHistory(id: string, workspaceId: string) {
    const location = await prisma.location.findFirst({
      where: { id, workspaceId },
    });

    if (!location) {
      throw new Error('Local não encontrado');
    }

    return prisma.locationNameHistory.findMany({
      where: { locationId: id },
      orderBy: { changedAt: 'desc' },
    });
  }

  async getOrCreateLocation(workspaceId: string, name: string, userId: string, auditInfo: { ipAddress: string; userAgent: string }) {
    let location = await prisma.location.findFirst({
      where: {
        workspaceId,
        name: {
          equals: name,
          mode: 'insensitive',
        },
      },
    });

    if (!location) {
      location = await this.createLocation(workspaceId, userId, { name }, auditInfo);
    }

    return location;
  }
}
