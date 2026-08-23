import { Controller, Get, Header, Param, Query, Res, StreamableFile } from '@nestjs/common';
import type { Response } from 'express';
import { CardEventType, Locale } from '../../common/enums/graphql-enums';
import { ParseLocalePipe } from '../../common/pipes/parse-locale.pipe';
import { CardService } from './card.service';

/**
 * Файлы отдаются обычным HTTP, а не GraphQL.
 *
 * GraphQL прекрасно описывает граф данных и ужасно — «нажми и сохрани в
 * контакты»: base64 в JSON нельзя ни отдать браузеру напрямую, ни закэшировать
 * на CDN, ни открыть по ссылке из мессенджера. Поэтому граница проведена по
 * природе ресурса: данные — в GraphQL, файлы — в REST.
 */
@Controller('card')
export class CardController {
  constructor(private readonly cards: CardService) {}

  /**
   * Главная кнопка визитки: «Сохранить в контакты».
   * Content-Disposition: attachment заставляет iOS и Android открыть карточку
   * в системном приложении «Контакты», а не показать текст в браузере.
   */
  @Get(':locale/vcard.vcf')
  @Header('Content-Type', 'text/vcard; charset=utf-8')
  @Header('Cache-Control', 'public, max-age=300')
  async vcard(
    @Param('locale', ParseLocalePipe) locale: Locale,
    @Query('utm_source') source: string | undefined,
    @Res({ passthrough: true }) res: Response,
  ): Promise<string> {
    const { filename, body } = await this.cards.buildVcard(locale);

    res.setHeader('Content-Disposition', `attachment; filename="${filename}"`);
    void this.cards.recordEvent(CardEventType.VCARD_DOWNLOAD, locale, source);

    return body;
  }

  @Get('qr.svg')
  @Header('Content-Type', 'image/svg+xml; charset=utf-8')
  @Header('Cache-Control', 'public, max-age=3600')
  qr(
    @Query('locale', ParseLocalePipe) locale: Locale,
    @Query('utm_source') source: string | undefined,
  ): Promise<string> {
    return this.cards.buildQrSvg(locale, source);
  }

  @Get('portrait.jpg')
  @Header('Content-Type', 'image/jpeg')
  @Header('Cache-Control', 'public, max-age=86400, immutable')
  async portrait(): Promise<StreamableFile> {
    const asset = await this.cards.openPortrait();
    return new StreamableFile(asset.stream, { length: asset.size });
  }

  @Get(':locale/resume.pdf')
  @Header('Content-Type', 'application/pdf')
  @Header('Cache-Control', 'public, max-age=3600')
  async resume(
    @Param('locale', ParseLocalePipe) locale: Locale,
    @Query('utm_source') source: string | undefined,
    @Res({ passthrough: true }) res: Response,
  ): Promise<StreamableFile> {
    const asset = await this.cards.openResume(locale);

    // inline: PDF открывается во встроенном просмотрщике — рекрутеру не нужно
    // сначала скачивать файл, чтобы решить, интересно ли ему.
    res.setHeader('Content-Disposition', `inline; filename="${asset.filename}"`);
    void this.cards.recordEvent(CardEventType.RESUME_DOWNLOAD, locale, source);

    return new StreamableFile(asset.stream, { length: asset.size });
  }
}
