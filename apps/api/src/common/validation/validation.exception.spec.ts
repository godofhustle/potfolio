import type { ValidationError } from 'class-validator';
import {
  extractValidationPayload,
  flattenValidationErrors,
  ValidationException,
} from './validation.exception';

const error = (property: string, constraints: Record<string, string>): ValidationError => ({
  property,
  constraints,
});

describe('flattenValidationErrors', () => {
  it('превращает дерево в карту «поле → сообщения»', () => {
    expect(
      flattenValidationErrors([
        error('email', { isEmail: 'Похоже, в адресе опечатка.' }),
        error('name', { length: 'Слишком коротко.' }),
      ]),
    ).toEqual({
      email: ['Похоже, в адресе опечатка.'],
      name: ['Слишком коротко.'],
    });
  });

  it('разворачивает вложенные объекты через точку', () => {
    const parent = {
      property: 'input',
      children: [error('email', { isEmail: 'Неверно.' })],
    } as ValidationError;

    expect(flattenValidationErrors([parent])).toEqual({ 'input.email': ['Неверно.'] });
  });
});

describe('extractValidationPayload', () => {
  it('достаёт полевые ошибки из обёрнутой ошибки резолвера', () => {
    const wrapped = { originalError: new ValidationException({ email: ['Неверно.'] }) };

    expect(extractValidationPayload(wrapped)?.fieldErrors).toEqual({ email: ['Неверно.'] });
  });

  it('возвращает null для посторонних ошибок', () => {
    expect(extractValidationPayload(new Error('boom'))).toBeNull();
  });
});
