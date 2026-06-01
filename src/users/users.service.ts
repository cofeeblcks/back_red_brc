import { Injectable, ConflictException, NotFoundException } from '@nestjs/common';
import { PrismaService } from '../prisma/prisma.service';
import { Prisma } from '@prisma/client';
import * as bcrypt from 'bcrypt';

@Injectable()
export class UsersService {
  constructor(private readonly prisma: PrismaService) {}

  async create(data: Prisma.UserUncheckedCreateInput) {
    // Check if email already exists
    const existing = await this.prisma.user.findUnique({
      where: { email: data.email },
    });
    if (existing) {
      throw new ConflictException('El correo electrónico ya está registrado.');
    }

    // Encrypt password
    const hashedPassword = await bcrypt.hash(data.password, 10);

    const user = await this.prisma.user.create({
      data: {
        ...data,
        password: hashedPassword,
      },
    });

    // Don't return password in response
    const { password, ...result } = user;
    return result;
  }

  async findByEmail(email: string) {
    return this.prisma.user.findUnique({
      where: { email, deleted_at: null },
      include: { role: true },
    });
  }

  async findOne(id: number | bigint) {
    const user = await this.prisma.user.findUnique({
      where: { id: BigInt(id), deleted_at: null },
      include: { role: true },
    });
    if (!user) {
      throw new NotFoundException('Usuario no encontrado.');
    }
    const { password, ...result } = user;
    return result;
  }

  async findAll(roleId?: number | bigint) {
    const where: Prisma.UserWhereInput = { deleted_at: null };
    if (roleId) {
      where.role_id = BigInt(roleId);
    }

    const users = await this.prisma.user.findMany({
      where,
      include: { role: true },
    });

    return users.map(({ password, ...user }) => user);
  }

  async update(id: number | bigint, data: Prisma.UserUpdateInput) {
    const userId = BigInt(id);
    const existing = await this.prisma.user.findUnique({
      where: { id: userId, deleted_at: null },
    });
    if (!existing) {
      throw new NotFoundException('Usuario no encontrado.');
    }

    const updateData: Prisma.UserUpdateInput = { ...data };
    if (data.password && typeof data.password === 'string') {
      updateData.password = await bcrypt.hash(data.password, 10);
    }

    const updated = await this.prisma.user.update({
      where: { id: userId },
      data: updateData,
    });

    const { password, ...result } = updated;
    return result;
  }

  async remove(id: number | bigint) {
    const userId = BigInt(id);
    const existing = await this.prisma.user.findUnique({
      where: { id: userId, deleted_at: null },
    });
    if (!existing) {
      throw new NotFoundException('Usuario no encontrado.');
    }

    // Soft delete
    await this.prisma.user.update({
      where: { id: userId },
      data: { deleted_at: new Date() },
    });

    return { message: 'Usuario eliminado exitosamente.' };
  }
}
