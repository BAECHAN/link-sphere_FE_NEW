import * as z from 'zod/mini';
import { APPEAL_MESSAGE_MAX_LENGTH } from '@/entities/appeal/config/appeal.contract';
import { TEXTS } from '@/shared/config/texts';

/** "다시 봐 달라고 하기" 창. 서버처럼 앞뒤 공백을 떼고 본다 */
export const createAppealSchema = z.object({
  message: z
    .string()
    .check(
      z.trim(),
      z.minLength(1, TEXTS.validation.appealMessageRequired),
      z.maxLength(
        APPEAL_MESSAGE_MAX_LENGTH,
        TEXTS.validation.appealMessageTooLong(APPEAL_MESSAGE_MAX_LENGTH)
      )
    ),
});

export type CreateAppeal = z.infer<typeof createAppealSchema>;
