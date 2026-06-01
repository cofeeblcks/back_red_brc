import { Test, TestingModule } from '@nestjs/testing';
import { INestApplication } from '@nestjs/common';
import request from 'supertest';
import { App } from 'supertest/types';
import { AppModule } from '../src/app.module';

describe('Auth and RBAC (e2e)', () => {
  let app: INestApplication<App>;
  let adminToken: string;

  beforeAll(async () => {
    const moduleFixture: TestingModule = await Test.createTestingModule({
      imports: [AppModule],
    }).compile();

    app = moduleFixture.createNestApplication();
    app.setGlobalPrefix('api');
    await app.init();

    const loginRes = await request(app.getHttpServer())
      .post('/api/auth/login')
      .send({
        email: 'admin@redsolidariabrc.org',
        password: 'BRCadmin2026!',
      });

    if (loginRes.status === 200) {
      adminToken = loginRes.body.access_token;
    }
  });

  afterAll(async () => {
    await app.close();
  });

  it('GET /api/street-inhabitants without token returns 401', () => {
    return request(app.getHttpServer())
      .get('/api/street-inhabitants')
      .expect(401);
  });

  it('GET /api/brigades without token returns 401', () => {
    return request(app.getHttpServer())
      .get('/api/brigades')
      .expect(401);
  });

  it('GET /api/brigades with admin token succeeds when DB seeded', async () => {
    if (!adminToken) {
      console.warn('Skipping: admin login failed (run migrations and seed first)');
      return;
    }
    await request(app.getHttpServer())
      .get('/api/brigades')
      .set('Authorization', `Bearer ${adminToken}`)
      .expect(200);
  });
});
