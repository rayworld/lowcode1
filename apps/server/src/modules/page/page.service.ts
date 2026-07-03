import { Injectable, NotFoundException } from '@nestjs/common';
import { Prisma } from '@prisma/client';
import { PrismaService } from '../../database/prisma.service';

@Injectable()
export class PageService {
  constructor(private readonly prisma: PrismaService) {}

  async findAll(applicationId: string) {
    return this.prisma.page.findMany({
      where: { applicationId },
      orderBy: { updatedAt: 'desc' },
    });
  }

  async findOne(id: string) {
    const page = await this.prisma.page.findUnique({ where: { id } });
    if (!page) throw new NotFoundException('Page not found');
    return page;
  }

  async create(applicationId: string, dto: { name: string; path: string; config?: Record<string, unknown> }) {
    const page = await this.prisma.page.create({
      data: {
        applicationId,
        name: dto.name,
        path: dto.path,
        config: (dto.config ?? {}) as Prisma.InputJsonValue,
      },
    });

    // Create initial version
    await this.prisma.pageVersion.create({
      data: {
        pageId: page.id,
        version: 1,
        config: (dto.config ?? {}) as Prisma.InputJsonValue,
      },
    });

    return page;
  }

  async update(id: string, dto: Record<string, unknown>) {
    const page = await this.prisma.page.findUnique({ where: { id } });
    if (!page) throw new NotFoundException('Page not found');

    // If config is being updated, auto-create a new version snapshot
    if (dto.config) {
      const latestVersion = await this.prisma.pageVersion.findFirst({
        where: { pageId: id },
        orderBy: { version: 'desc' },
      });

      const newVersion = (latestVersion?.version ?? 0) + 1;

      await this.prisma.pageVersion.create({
        data: {
          pageId: id,
          version: newVersion,
          config: dto.config as Prisma.InputJsonValue,
        },
      });

      // Update page with new config, reset published state
      return this.prisma.page.update({
        where: { id },
        data: {
          config: dto.config as Prisma.InputJsonValue,
          published: false,
          publishedVersion: null,
        },
      });
    }

    return this.prisma.page.update({ where: { id }, data: dto });
  }

  async delete(id: string) {
    await this.prisma.pageVersion.deleteMany({ where: { pageId: id } });
    await this.prisma.page.delete({ where: { id } });
  }

  // --- Version Management ---

  async getVersions(pageId: string) {
    return this.prisma.pageVersion.findMany({
      where: { pageId },
      orderBy: { version: 'desc' },
    });
  }

  async getVersion(pageId: string, version: number) {
    const ver = await this.prisma.pageVersion.findUnique({
      where: { pageId_version: { pageId, version } },
    });
    if (!ver) throw new NotFoundException('Version not found');
    return ver;
  }

  async publishVersion(pageId: string, version: number) {
    const page = await this.prisma.page.findUnique({ where: { id: pageId } });
    if (!page) throw new NotFoundException('Page not found');

    const ver = await this.prisma.pageVersion.findUnique({
      where: { pageId_version: { pageId, version } },
    });
    if (!ver) throw new NotFoundException('Version not found');

    // Mark all versions as unpublished, then publish the target version
    await this.prisma.pageVersion.updateMany({
      where: { pageId },
      data: { published: false },
    });

    await this.prisma.pageVersion.update({
      where: { pageId_version: { pageId, version } },
      data: { published: true },
    });

    // Update the page to point to published version
    return this.prisma.page.update({
      where: { id: pageId },
      data: {
        published: true,
        publishedVersion: version,
        config: ver.config as Prisma.InputJsonValue,
      },
    });
  }

  async unpublish(pageId: string) {
    await this.prisma.pageVersion.updateMany({
      where: { pageId },
      data: { published: false },
    });

    return this.prisma.page.update({
      where: { id: pageId },
      data: { published: false, publishedVersion: null },
    });
  }
}
