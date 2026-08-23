import { createHash } from 'node:crypto';
import { Injectable, Logger } from '@nestjs/common';
import { ConfigService } from '@nestjs/config';
import { ContactStatus, Locale } from '../../common/enums/graphql-enums';
import type { AppConfig } from '../../config/app-config';
import { PrismaService } from '../../prisma/prisma.service';
import { ContactReceipt, SendMessageInput } from './contact.dto';

const CONFIRMATION: Record<Locale, string> = {
  RU: 'Сообщение получено. Отвечу в течение суток — обычно быстрее.',
  EN: 'Message received. I reply within a day — usually sooner.',
};

@Injectable()
export class ContactService {
  private readonly logger = new Logger(ContactService.name);
  private readonly salt: string;

  constructor(
    private readonly prisma: PrismaService,
    config: ConfigService<AppConfig, true>,
  ) {
    this.salt = config.get('contact', { infer: true }).hashSalt;
  }

  async send(
    input: SendMessageInput,
    meta: { ip?: string; userAgent?: string },
  ): Promise<ContactReceipt> {
    // Honeypot сработал — сохраняем как спам и отвечаем обычным успехом.
    // Бот не получает сигнала, что его раскусили, и не идёт подбирать обход.
    const isSpam = Boolean(input.website && input.website.trim().length > 0);

    const record = await this.prisma.contactMessage.create({
      data: {
        name: input.name.trim(),
        email: input.email.trim().toLowerCase(),
        company: input.company?.trim() || null,
        message: input.message.trim(),
        locale: input.locale,
        status: isSpam ? ContactStatus.SPAM : ContactStatus.NEW,
        senderKey: this.hashSender(meta.ip),
        userAgent: meta.userAgent?.slice(0, 400) ?? null,
      },
      select: { id: true, createdAt: true },
    });

    if (isSpam) {
      this.logger.warn(`Honeypot: сообщение ${record.id} помечено как спам.`);
    } else {
      this.logger.log(`Новое сообщение ${record.id} от ${input.email}`);
    }

    return {
      id: record.id,
      createdAt: record.createdAt,
      message: CONFIRMATION[input.locale] ?? CONFIRMATION.RU,
    };
  }

  /**
   * Храним не IP, а его соль-хеш: этого достаточно, чтобы поймать повторную
   * рассылку с одного адреса, и недостаточно, чтобы кого-то деанонимизировать.
   */
  private hashSender(ip?: string): string | null {
    if (!ip) return null;
    return createHash('sha256').update(`${this.salt}:${ip}`).digest('hex');
  }
}
