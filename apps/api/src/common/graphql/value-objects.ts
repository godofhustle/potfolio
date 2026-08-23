import { Field, Int, ObjectType } from '@nestjs/graphql';
import { z } from 'zod';

/**
 * Метрики и буллеты живут внутри перевода (Json), потому что не имеют
 * самостоятельного жизненного цикла: их никогда не запрашивают отдельно от
 * родителя. Чтобы «Json» не превратился в «any», форма проверяется zod-схемой
 * на обеих границах — при засеве и при отдаче наружу.
 */

@ObjectType({ description: 'Витринная цифра проекта: «≈10 000» + «пользователей».' })
export class Metric {
  @Field(() => String, { description: 'Само число или диапазон в готовом к показу виде.' })
  value!: string;

  @Field(() => String, { description: 'Подпись под числом.' })
  label!: string;
}

@ObjectType({ description: 'Тезис исследования: заголовок и раскрытие.' })
export class Highlight {
  @Field(() => Int)
  order!: number;

  @Field(() => String)
  title!: string;

  @Field(() => String)
  body!: string;
}

export const metricSchema = z.object({
  value: z.string().min(1),
  label: z.string().min(1),
});

export const metricsSchema = z.array(metricSchema);

export const highlightSchema = z.object({
  title: z.string().min(1),
  body: z.string().min(1),
});

export const highlightsSchema = z.array(highlightSchema);

/**
 * Мягкий разбор: битая запись в одной строке не должна ронять всю страницу.
 * Проблему видно в логах, а посетитель получает остальную визитку.
 */
export function parseMetrics(raw: unknown, context: string): Metric[] {
  const result = metricsSchema.safeParse(raw);
  if (result.success) return result.data;

  console.warn(`[value-objects] Некорректные metrics для «${context}»: ${result.error.message}`);
  return [];
}

export function parseHighlights(raw: unknown, context: string): Highlight[] {
  const result = highlightsSchema.safeParse(raw);
  if (!result.success) {
    console.warn(
      `[value-objects] Некорректные highlights для «${context}»: ${result.error.message}`,
    );
    return [];
  }

  return result.data.map((item, index) => ({ order: index, ...item }));
}
