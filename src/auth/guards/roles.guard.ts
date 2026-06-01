import { Injectable, CanActivate, ExecutionContext, ForbiddenException } from '@nestjs/common';
import { Reflector } from '@nestjs/core';
import { ROLES_KEY } from '../decorators/roles.decorator';

@Injectable()
export class RolesGuard implements CanActivate {
  constructor(private reflector: Reflector) {}

  canActivate(context: ExecutionContext): boolean {
    const requiredRoles = this.reflector.getAllAndOverride<string[]>(ROLES_KEY, [
      context.getHandler(),
      context.getClass(),
    ]);

    // If no roles are required on the endpoint, allow access
    if (!requiredRoles || requiredRoles.length === 0) {
      return true;
    }

    const { user } = context.switchToHttp().getRequest();
    
    // Safety check: ensure user object is present (requires JwtAuthGuard to have run before RolesGuard)
    if (!user || !user.role) {
      throw new ForbiddenException('No tiene permisos para acceder a este recurso.');
    }

    const hasRole = requiredRoles.includes(user.role);
    if (!hasRole) {
      throw new ForbiddenException(
        `Permiso denegado. Este recurso requiere uno de los siguientes roles: [${requiredRoles.join(', ')}]. Su rol actual es: ${user.role}`
      );
    }

    return true;
  }
}
