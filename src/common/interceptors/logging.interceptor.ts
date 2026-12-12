import { Injectable, NestInterceptor, ExecutionContext, CallHandler, Logger } from '@nestjs/common';
import { Observable } from 'rxjs';
import { tap } from 'rxjs/operators';

@Injectable()
export class LoggingInterceptor implements NestInterceptor {
  private readonly logger = new Logger('HTTP');

  intercept(context: ExecutionContext, next: CallHandler): Observable<unknown> {
    const req = context.switchToHttp().getRequest();
    const start = Date.now();

    return next.handle().pipe(
      tap({
        next: () => {
          const status = context.switchToHttp().getResponse().statusCode;
          this.logger.log(`${req.method} ${req.url} ${status} - ${Date.now() - start}ms`);
        },
        error: (err) => {
          this.logger.warn(`${req.method} ${req.url} ${err.status ?? 500} - ${Date.now() - start}ms`);
        },
      }),
    );
  }
}
