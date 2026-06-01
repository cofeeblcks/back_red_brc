import { Injectable, OnModuleInit, OnModuleDestroy } from '@nestjs/common';
import { PrismaClient } from '@prisma/client';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';

@Injectable()
export class PrismaService extends PrismaClient implements OnModuleInit, OnModuleDestroy {
  constructor() {
    const dbUrl = process.env.DATABASE_URL;
    if (!dbUrl) {
      throw new Error('DATABASE_URL environment variable is missing');
    }

    // Parse the DATABASE_URL connection string: mysql://user:pass@host:port/database
    let host = 'localhost';
    let port = 3306;
    let user = 'root';
    let password = '';
    let database = '';

    try {
      const parsedUrl = new URL(dbUrl);
      host = parsedUrl.hostname || 'localhost';
      port = parsedUrl.port ? parseInt(parsedUrl.port, 10) : 3306;
      user = parsedUrl.username || 'root';
      password = parsedUrl.password ? decodeURIComponent(parsedUrl.password) : '';
      database = parsedUrl.pathname.replace(/^\//, '') || '';
    } catch (error) {
      // Fallback parsing for simple formats or in case URL constructor fails
      const match = dbUrl.match(/mysql:\/\/([^:]+):([^@]+)@([^:]+):(\d+)\/(.+)/);
      if (match) {
        user = match[1];
        password = decodeURIComponent(match[2]);
        host = match[3];
        port = parseInt(match[4], 10);
        database = match[5];
      }
    }

    const adapter = new PrismaMariaDb({
      host,
      port,
      user,
      password,
      database,
      connectionLimit: 10,
    });

    super({ adapter });
  }

  async onModuleInit() {
    await this.$connect();
  }

  async onModuleDestroy() {
    await this.$disconnect();
  }
}
