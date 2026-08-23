import { createReadStream } from 'node:fs';
import { readFile, stat } from 'node:fs/promises';
import { basename, join } from 'node:path';
import { Injectable, Logger, NotFoundException } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import * as QRCode from 'qrcode';
import { CardEventType, Locale } from '../../common/enums/graphql-enums';
import type { AppConfig } from '../../config/app-config';
import { PrismaService } from '../../prisma/prisma.service';
import { ProfileService } from '../profile/profile.service';
import { CardStats } from './card.model';
import { buildVCard } from './vcard.builder';

export interface CardAsset {
  stream: ReturnType<typeof createReadStream>;
  size: number;
  filename: string;
}

@Injectable()
export class CardService {
  private readonly logger = new Logger(CardService.name);
  private readonly assetsDir: string;
  private readonly publicWebUrl: string;

  constructor(
    private readonly prisma: PrismaService,
    private readonly profiles: ProfileService,
    config: ConfigService<AppConfig, true>,
  ) {
    this.assetsDir = config.get('assets', { infer: true }).dir;
    this.publicWebUrl = config.get('http', { infer: true }).publicWebUrl;
  }

  // ── vCard ──────────────────────────────────────────────────────────────────

  async buildVcard(locale: Locale): Promise<{ filename: string; body: string }> {
    const profile = await this.profiles.getRawProfile(locale);
    const t = profile.translation;

    const [firstName = t.fullName, ...restOfName] = t.fullName.split(' ');
    const lastName = restOfName.join(' ');

    const photo = await this.readPhotoBase64(profile.photoFileVcard);

    const body = buildVCard({
      uid: `urn:uuid:cv-${profile.slug}-${locale.toLowerCase()}`,
      firstName,
      lastName,
      fullName: t.fullName,
      title: t.headline,
      note: `${t.tagline}\n${this.publicWebUrl}`,
      email: profile.email,
      telegram: profile.telegram,
      city: t.city,
      country: t.country,
      urls: [
        { label: 'website', url: this.publicWebUrl },
        ...profile.socials
          .filter((social) => social.inVcard)
          .map((social) => ({ label: social.label, url: social.url })),
      ],
      photo: photo ? { type: 'JPEG', base64: photo } : undefined,
      revision: profile.updatedAt,
    });

    const slug = locale === Locale.EN ? 'aleksandr-lukin' : 'aleksandr-lukin-ru';
    return { filename: `${slug}.vcf`, body };
  }

  // ── QR ─────────────────────────────────────────────────────────────────────

  /**
   * В QR кладём ссылку на страницу визитки, а не сам vCard: контакт остаётся
   * редактируемым после печати кода, а плотность узора — низкой, поэтому он
   * читается даже с маленькой наклейки.
   */
  async buildQrSvg(locale: Locale, source?: string): Promise<string> {
    const target = new URL(`${this.publicWebUrl}/${locale.toLowerCase()}/card`);
    target.searchParams.set('utm_source', source ?? 'qr');

    const svg = await QRCode.toString(target.toString(), {
      type: 'svg',
      errorCorrectionLevel: 'M',
      margin: 1,
      color: { dark: '#000000', light: '#00000000' },
    });

    void this.recordEvent(CardEventType.QR_RENDER, locale, source);

    return svg.replace(
      '<svg ',
      '<svg role="img" aria-label="QR-код со ссылкой на цифровую визитку" ',
    );
  }

  // ── Файлы ──────────────────────────────────────────────────────────────────

  async openPortrait(): Promise<CardAsset> {
    const profile = await this.profiles.getRawProfile(Locale.RU);
    return this.openAsset(profile.photoFile);
  }

  async openResume(locale: Locale): Promise<CardAsset> {
    const profile = await this.profiles.getRawProfile(locale);
    const file =
      locale === Locale.EN ? (profile.resumeFileEn ?? profile.resumeFileRu) : profile.resumeFileRu;
    return this.openAsset(file);
  }

  // ── Аналитика ──────────────────────────────────────────────────────────────

  /**
   * Пишем событие, но никогда не роняем из-за него ответ: скачивание визитки
   * важнее счётчика.
   */
  async recordEvent(type: CardEventType, locale: Locale, source?: string): Promise<void> {
    try {
      await this.prisma.cardEvent.create({
        data: { type, locale, source: source?.slice(0, 120) ?? null },
      });
    } catch (error) {
      this.logger.warn(`Не удалось записать событие ${type}: ${(error as Error).message}`);
    }
  }

  async getStats(): Promise<CardStats> {
    const grouped = await this.prisma.cardEvent.groupBy({
      by: ['type'],
      _count: { _all: true },
    });

    const countOf = (type: CardEventType): number =>
      grouped.find((row) => row.type === type)?._count._all ?? 0;

    return {
      vcardDownloads: countOf(CardEventType.VCARD_DOWNLOAD),
      resumeDownloads: countOf(CardEventType.RESUME_DOWNLOAD),
      qrRenders: countOf(CardEventType.QR_RENDER),
      views: countOf(CardEventType.VIEW),
    };
  }

  // ── Внутреннее ─────────────────────────────────────────────────────────────

  /** basename обрезает любые «../» — имя приходит из базы, но доверять ему не обязательно. */
  private resolveAssetPath(file: string): string {
    return join(this.assetsDir, basename(file));
  }

  private async openAsset(file: string): Promise<CardAsset> {
    const path = this.resolveAssetPath(file);

    try {
      const info = await stat(path);
      return { stream: createReadStream(path), size: info.size, filename: basename(file) };
    } catch {
      throw new NotFoundException(`Файл «${basename(file)}» отсутствует в сборке API.`);
    }
  }

  private async readPhotoBase64(file: string): Promise<string | null> {
    try {
      const buffer = await readFile(this.resolveAssetPath(file));
      return buffer.toString('base64');
    } catch (error) {
      this.logger.warn(`Портрет для vCard недоступен: ${(error as Error).message}`);
      return null;
    }
  }
}
