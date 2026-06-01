import { PrismaClient } from '@prisma/client';
import { PrismaMariaDb } from '@prisma/adapter-mariadb';
import * as bcrypt from 'bcrypt';
import 'dotenv/config';

// As we are running seeds, we must use the MariaDB/MySQL adapter in Prisma 7
async function main() {
  const dbUrl = process.env.DATABASE_URL;
  if (!dbUrl) {
    throw new Error('DATABASE_URL environment variable is missing');
  }

  // Parse connection details
  const parsedUrl = new URL(dbUrl);
  const host = parsedUrl.hostname || 'localhost';
  const port = parsedUrl.port ? parseInt(parsedUrl.port, 10) : 3306;
  const user = parsedUrl.username || 'root';
  const password = parsedUrl.password ? decodeURIComponent(parsedUrl.password) : '';
  const database = parsedUrl.pathname.replace(/^\//, '') || '';

  const adapter = new PrismaMariaDb({
    host,
    port,
    user,
    password,
    database,
    connectionLimit: 2,
  });

  const prisma = new PrismaClient({ adapter });

  console.log('🌱 Starting database seeding...');

  try {
    // 1. Roles
    console.log('Seeding roles...');
    const rolesData = [
      { name: 'ADMIN', description: 'Administrador total del sistema' },
      { name: 'COORDINADOR', description: 'Coordinador de brigadas y gestor de bonos/casos' },
      { name: 'OPERADOR', description: 'Brigadista u operador en campo de primer contacto' },
      { name: 'FUNDACION', description: 'Representante de fundación aliada que redime bonos' },
      { name: 'CIUDADANO', description: 'Ciudadano general donante o informador' },
    ];

    const rolesMap: { [key: string]: bigint } = {};
    for (const role of rolesData) {
      const created = await prisma.role.upsert({
        where: { name: role.name },
        update: {},
        create: { name: role.name, description: role.description },
      });
      rolesMap[role.name] = created.id;
    }

    // 2. Document Types
    console.log('Seeding document types...');
    const docTypes = [
      { name: 'Cédula de Ciudadanía', code: 'CC' },
      { name: 'Cédula de Extranjería', code: 'CE' },
      { name: 'Pasaporte', code: 'PA' },
      { name: 'Registro Civil', code: 'RC' },
      { name: 'Tarjeta de Identidad', code: 'TI' },
    ];
    for (const dt of docTypes) {
      await prisma.documentType.upsert({
        where: { code: dt.code },
        update: {},
        create: { name: dt.name, code: dt.code },
      });
    }

    // 3. Genders
    console.log('Seeding genders...');
    const genders = ['Masculino', 'Femenino', 'No binario'];
    for (const gender of genders) {
      await prisma.gender.upsert({
        where: { name: gender },
        update: {},
        create: { name: gender },
      });
    }

    // 4. Health Statuses
    console.log('Seeding health statuses...');
    const healthStatuses = [
      { name: 'Estable', color_code: '#10B981' },
      { name: 'Crónico', color_code: '#F59E0B' },
      { name: 'Urgente', color_code: '#EF4444' },
    ];
    for (const hs of healthStatuses) {
      await prisma.healthStatus.upsert({
        where: { name: hs.name },
        update: {},
        create: { name: hs.name, color_code: hs.color_code },
      });
    }

    // 5. Case Statuses
    console.log('Seeding case statuses...');
    const caseStatuses = [
      { name: 'Primer Contacto', color_code: '#3B82F6', sort_order: 1 },
      { name: 'En Programa', color_code: '#8B5CF6', sort_order: 2 },
      { name: 'Egresado', color_code: '#10B981', sort_order: 3 },
      { name: 'Desertado', color_code: '#6B7280', sort_order: 4 },
    ];
    for (const cs of caseStatuses) {
      await prisma.caseStatus.upsert({
        where: { name: cs.name },
        update: {},
        create: { name: cs.name, color_code: cs.color_code, sort_order: cs.sort_order },
      });
    }

    // 6. Followup Types
    console.log('Seeding followup types...');
    const followupTypes = [
      'Visita médica',
      'Atención psicológica',
      'Visita familiar',
      'Control de adicciones',
      'Acompañamiento legal',
    ];
    for (const ft of followupTypes) {
      await prisma.followupType.upsert({
        where: { name: ft },
        update: {},
        create: { name: ft },
      });
    }

    // 7. Report Types
    console.log('Seeding report types...');
    const reportTypes = [
      { name: 'Consumo de Sustancias', icon_code: 'drugs' },
      { name: 'Basuras y Residuos', icon_code: 'trash' },
      { name: 'Conflicto Social', icon_code: 'users' },
      { name: 'Salud Mental', icon_code: 'brain' },
      { name: 'Habitabilidad Extrema', icon_code: 'home' },
    ];
    for (const rt of reportTypes) {
      await prisma.reportType.upsert({
        where: { name: rt.name },
        update: {},
        create: { name: rt.name, icon_code: rt.icon_code },
      });
    }

    // 8. Severity Levels
    console.log('Seeding severity levels...');
    const severityLevels = [
      { name: 'Baja', level: 1, color_code: '#10B981' },
      { name: 'Media', level: 2, color_code: '#F59E0B' },
      { name: 'Alta', level: 3, color_code: '#EF4444' },
    ];
    for (const sl of severityLevels) {
      await prisma.severityLevel.upsert({
        where: { level: sl.level },
        update: {},
        create: { name: sl.name, level: sl.level, color_code: sl.color_code },
      });
    }

    // 9. Foundation Statuses
    console.log('Seeding foundation statuses...');
    const foundationStatuses = ['Activa', 'En revisión', 'Inactiva'];
    for (const fs of foundationStatuses) {
      await prisma.foundationStatus.upsert({
        where: { name: fs },
        update: {},
        create: { name: fs },
      });
    }

    // 10. Voucher Statuses
    console.log('Seeding voucher statuses...');
    const voucherStatuses = ['Activo', 'Redimido', 'Vencido'];
    for (const vs of voucherStatuses) {
      await prisma.voucherStatus.upsert({
        where: { name: vs },
        update: {},
        create: { name: vs },
      });
    }

    // 11. Voucher Types
    console.log('Seeding voucher types...');
    const voucherTypes = [
      { name: 'Alimentación', description: 'Bono para comida', value: 25000 },
      { name: 'Hospedaje', description: 'Noche en albergue', value: 40000 },
    ];
    for (const vt of voucherTypes) {
      await prisma.voucherType.upsert({
        where: { name: vt.name },
        update: {},
        create: { name: vt.name, description: vt.description, value: vt.value },
      });
    }

    // 12. Initial Admin User
    console.log('Seeding initial administrator user...');
    const adminEmail = 'admin@redsolidariabrc.org';
    const hashedPassword = await bcrypt.hash('BRCadmin2026!', 10);
    const adminRoleId = rolesMap['ADMIN'];

    if (adminRoleId) {
      await prisma.user.upsert({
        where: { email: adminEmail },
        update: {},
        create: {
          first_name: 'Administrador',
          last_name: 'Principal',
          email: adminEmail,
          password: hashedPassword,
          role_id: adminRoleId,
          is_active: true,
        },
      });
      console.log(`✅ Default admin created successfully (Email: ${adminEmail})`);
    } else {
      console.warn('❌ Could not create initial admin because ADMIN role was not found.');
    }

    console.log('🎉 Database seeding completed successfully.');
  } catch (error) {
    console.error('❌ Error during database seeding:', error);
    throw error;
  } finally {
    // Adapter uses active pool, Prisma client handles the destruction of adapter
    await prisma.$disconnect();
  }
}

main();
