import { Injectable, NestInterceptor, ExecutionContext, CallHandler } from '@nestjs/common';
import { Observable } from 'rxjs';
import { map } from 'rxjs/operators';

export interface ApiResponse<T = any> {
  success: boolean;
  data?: T;
  message?: string;
  error?: string;
}

@Injectable()
export class ResponseFormatInterceptor implements NestInterceptor {
  intercept(context: ExecutionContext, next: CallHandler): Observable<any> {
    return next.handle().pipe(
      map((data: any) => {
        // 如果已经是 ApiResponse 格式，直接返回
        if (data && typeof data === 'object' && 'success' in data) {
          return data;
        }

        // 包装成统一格式
        return {
          success: true,
          data,
          message: '操作成功'
        };
      }),
    );
  }
}
