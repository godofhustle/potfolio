import { type INestApplication, ValidationPipe } from '@nestjs/common';
import { Test } from '@nestjs/testing';
import request from 'supertest';
import { AppModule } from '../src/app.module';
import { validationExceptionFactory } from '../src/common/validation/validation.exception';

/**
 * Сквозные проверки поднимают настоящее приложение и настоящую базу.
 *
 * Мокать здесь нечего: ценность этих тестов ровно в том, что они проходят через
 * резолвер, Prisma и PostgreSQL — то есть по тем стыкам, где юнит-тесты слепы.
 * Перед запуском нужна засеянная база: `pnpm db:migrate && pnpm db:seed`.
 */
describe('API (e2e)', () => {
  let app: INestApplication;

  beforeAll(async () => {
    const moduleRef = await Test.createTestingModule({ imports: [AppModule] }).compile();

    app = moduleRef.createNestApplication();
    app.useGlobalPipes(
      new ValidationPipe({
        whitelist: true,
        forbidNonWhitelisted: true,
        transform: true,
        exceptionFactory: validationExceptionFactory,
      }),
    );
    await app.init();
  });

  afterAll(async () => {
    await app?.close();
  });

  const gql = (query: string, variables?: Record<string, unknown>) =>
    request(app.getHttpServer())
      .post('/graphql')
      .set('Content-Type', 'application/json')
      .send({ query, variables });

  describe('health', () => {
    it('отвечает ok и подтверждает связь с базой', async () => {
      const response = await request(app.getHttpServer()).get('/health').expect(200);

      expect(response.body.status).toBe('ok');
      expect(response.body.info.database.status).toBe('up');
    });
  });

  describe('cv', () => {
    it('отдаёт профиль и вычисляет возраст', async () => {
      const response = await gql(`
        query {
          cv(locale: RU) {
            locale
            profile { fullName headline age availability vcardUrl }
          }
        }
      `).expect(200);

      const { profile } = response.body.data.cv;
      expect(response.body.data.cv.locale).toBe('RU');
      expect(profile.fullName).toBeTruthy();
      expect(profile.age).toBeGreaterThan(0);
      expect(profile.vcardUrl).toContain('/card/ru/vcard.vcf');
    });

    it('отдаёт английскую версию того же профиля', async () => {
      const response = await gql(`query { cv(locale: EN) { profile { fullName headline } } }`);

      expect(response.body.data.cv.profile.headline).toMatch(/Developer/i);
    });

    it('не выполняет запросы за блоками, которые не запросили', async () => {
      // Косвенная проверка ленивости: запрос только за профилем валиден и
      // не требует ни одного поля из остальных разделов.
      const response = await gql(`query { cv(locale: RU) { profile { id } } }`).expect(200);

      expect(response.body.data.cv.profile.id).toBeTruthy();
      expect(response.body.data.cv.projects).toBeUndefined();
    });

    it('фильтрует витринные проекты', async () => {
      const response = await gql(`
        query { cv(locale: RU) { projects(featuredOnly: true) { slug featured } } }
      `).expect(200);

      const projects = response.body.data.cv.projects as Array<{ featured: boolean }>;
      expect(projects.length).toBeGreaterThan(0);
      expect(projects.every((project) => project.featured)).toBe(true);
    });
  });

  describe('sendMessage', () => {
    const mutation = `
      mutation Send($input: SendMessageInput!) {
        sendMessage(input: $input) { id message }
      }
    `;

    it('возвращает полевые ошибки, а не общий текст', async () => {
      const response = await gql(mutation, {
        input: { name: 'A', email: 'не-почта', message: 'коротко', locale: 'RU' },
      });

      const [error] = response.body.errors;
      expect(error.extensions.code).toBe('VALIDATION_FAILED');
      expect(Object.keys(error.extensions.fieldErrors)).toEqual(
        expect.arrayContaining(['name', 'email', 'message']),
      );
    });
  });

  describe('визитка', () => {
    it('отдаёт .vcf с правильными заголовками', async () => {
      const response = await request(app.getHttpServer())
        .get('/card/ru/vcard.vcf')
        .expect(200)
        .expect('Content-Type', /text\/vcard/);

      expect(response.headers['content-disposition']).toContain('attachment');
      expect(response.text.startsWith('BEGIN:VCARD\r\nVERSION:3.0')).toBe(true);
      expect(response.text.trimEnd().endsWith('END:VCARD')).toBe(true);

      for (const line of response.text.split('\r\n')) {
        expect(Buffer.byteLength(line, 'utf8')).toBeLessThanOrEqual(75);
      }
    });

    it('отвергает неизвестную локаль', async () => {
      await request(app.getHttpServer()).get('/card/de/vcard.vcf').expect(400);
    });

    it('рисует QR как SVG', async () => {
      const response = await request(app.getHttpServer())
        .get('/card/qr.svg?locale=ru')
        // supertest не разбирает image/* как текст — просим отдать сырые байты
        .buffer(true)
        .parse((res, callback) => {
          const chunks: Buffer[] = [];
          res.on('data', (chunk: Buffer) => chunks.push(chunk));
          res.on('end', () => callback(null, Buffer.concat(chunks).toString('utf8')));
        })
        .expect(200)
        .expect('Content-Type', /image\/svg\+xml/);

      const svg = response.body as string;
      expect(svg).toContain('<svg');
      // Код без текстовой альтернативы для скринридера — просто пятно на странице
      expect(svg).toContain('aria-label');
    });
  });
});
