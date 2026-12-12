import { Injectable, BadRequestException, ServiceUnavailableException } from '@nestjs/common';

@Injectable()
export class UsersClient {
  private readonly baseUrl = process.env.USER_SERVICE_URL ?? 'http://localhost:3001';

  async ensureUserExists(userId: number): Promise<void> {
    let status: number;
    try {
      const res = await fetch(`${this.baseUrl}/users/${userId}`);
      status = res.status;
    } catch {
      throw new ServiceUnavailableException('User Service tidak dapat dihubungi');
    }
    if (status === 404) {
      throw new BadRequestException(`User dengan ID ${userId} tidak valid`);
    }
    if (status >= 400) {
      throw new ServiceUnavailableException('User Service mengembalikan error');
    }
  }
}
