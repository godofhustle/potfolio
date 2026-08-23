import { BadRequestException } from '@nestjs/common';
import type { ValidationError } from 'class-validator';

export const VALIDATION_ERROR_CODE = 'VALIDATION_FAILED';

export interface ValidationErrorPayload {
  code: typeof VALIDATION_ERROR_CODE;
  message: string;
  /** Плоская карта «поле → сообщения», готовая к подсветке инпутов на клиенте. */
  fieldErrors: Record<string, string[]>;
}

/**
 * Стандартная фабрика ValidationPipe отдаёт наружу «Bad Request Exception» —
 * строку, из которой клиент не может понять, какое поле не понравилось.
 * Форма без подсветки конкретного поля заставляет пользователя гадать, поэтому
 * ошибки складываются в структуру и доезжают до инпута.
 */
export class ValidationException extends BadRequestException {
  constructor(fieldErrors: Record<string, string[]>) {
    const payload: ValidationErrorPayload = {
      code: VALIDATION_ERROR_CODE,
      message: 'Проверьте выделенные поля.',
      fieldErrors,
    };
    super(payload);
  }
}

/** Разворачивает дерево ошибок class-validator в «путь до поля → сообщения». */
export function flattenValidationErrors(
  errors: readonly ValidationError[],
  parentPath = '',
): Record<string, string[]> {
  const result: Record<string, string[]> = {};

  for (const error of errors) {
    const path = parentPath ? `${parentPath}.${error.property}` : error.property;
    const messages = Object.values(error.constraints ?? {});

    if (messages.length > 0) {
      result[path] = [...(result[path] ?? []), ...messages];
    }

    if (error.children?.length) {
      Object.assign(result, flattenValidationErrors(error.children, path));
    }
  }

  return result;
}

export const validationExceptionFactory = (errors: ValidationError[]): ValidationException =>
  new ValidationException(flattenValidationErrors(errors));

/**
 * Достаёт полевые ошибки из того, что доехало до formatError: Apollo заворачивает
 * исключение резолвера в GraphQLError, поэтому разворачиваем цепочку `originalError`.
 */
export function extractValidationPayload(error: unknown): ValidationErrorPayload | null {
  let candidate: unknown = error;

  for (let depth = 0; depth < 4 && candidate; depth += 1) {
    if (candidate instanceof ValidationException) {
      const response = candidate.getResponse();
      if (typeof response === 'object' && response !== null && 'fieldErrors' in response) {
        return response as ValidationErrorPayload;
      }
    }

    candidate = (candidate as { originalError?: unknown }).originalError;
  }

  return null;
}
