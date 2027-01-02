import dayjs, { Dayjs } from 'dayjs';
import 'dayjs/locale/ko';
import relativeTime from 'dayjs/plugin/relativeTime';
import customParseFormat from 'dayjs/plugin/customParseFormat';
import utc from 'dayjs/plugin/utc';
import timezone from 'dayjs/plugin/timezone';

// 플러그인 적용
dayjs.extend(relativeTime);
dayjs.extend(customParseFormat);
dayjs.extend(utc);
dayjs.extend(timezone);

dayjs.locale('ko');
dayjs.tz.setDefault('Asia/Seoul');

type DateInput = string | number | Date | Dayjs | null | undefined;

const MS_PER_MINUTE = 60 * 1000;
const MS_PER_HOUR = 60 * MS_PER_MINUTE;
const MS_PER_DAY = 24 * MS_PER_HOUR;

export class DateUtil {
  /**
   * dayjs 객체로 변환
   * @param date 날짜 입력값
   * @returns dayjs 객체
   */
  private static toDayjs(date: DateInput): Dayjs {
    // null은 허용
    if (date === undefined) {
      return dayjs().tz();
    }

    return dayjs(date).tz();
  }

  /**
   * epoch 밀리초로 변환 - 시간대 변환(.tz())을 거치지 않는다. 두 시각의 차이만 볼 때 쓴다
   * @returns 유효하지 않으면 NaN
   */
  private static toEpochMs(date: DateInput): number {
    if (date === undefined) {
      return dayjs().valueOf();
    }

    return dayjs(date).valueOf();
  }

  /**
   * 날짜가 유효한지 확인
   * @param date 날짜 입력값
   * @returns 유효 여부
   */
  static isValid(date: DateInput): boolean {
    return this.toDayjs(date).isValid();
  }

  /**
   * 기본 포맷: YYYY-MM-DD
   * @example '2025-01-20'
   */
  static formatDefault(date: DateInput): string {
    const d = this.toDayjs(date);

    return d.isValid() ? d.format('YYYY-MM-DD') : '';
  }

  /**
   * 점으로 나눈 날짜 포맷: YYYY.MM.DD
   * @example '2025.01.20'
   */
  static formatDotted(date: DateInput): string {
    const d = this.toDayjs(date);

    return d.isValid() ? d.format('YYYY.MM.DD') : '';
  }

  /**
   * 한국어 날짜 포맷: YYYY년 MM월 DD일
   * @example '2025년 1월 20일'
   */
  static formatKorean(date: DateInput): string {
    const d = this.toDayjs(date);

    return d.isValid() ? d.format('YYYY년 M월 D일') : '';
  }

  /**
   * 한국어 날짜 + 요일 포맷: YYYY년 MM월 DD일 dddd
   * @example '2025년 1월 20일 월요일'
   */
  static formatKoreanWithDay(date: DateInput): string {
    const d = this.toDayjs(date);

    return d.isValid() ? d.format('YYYY년 M월 D일 dddd') : '';
  }

  /**
   * 오전/오후 시간 포맷: 오전/오후 H시 mm분
   * @example '오후 3시 30분'
   */
  static formatKoreanTime(date: DateInput): string {
    const d = this.toDayjs(date);

    if (!d.isValid()) {
      return '';
    }

    const hour = d.hour();
    const minute = d.minute();
    const period = hour < 12 ? '오전' : '오후';
    const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;

    if (minute === 0) {
      return `${period} ${displayHour}시`;
    }

    return `${period} ${displayHour}시 ${minute}분`;
  }

  /**
   * 날짜 + 오전/오후 시간 포맷: YYYY년 MM월 DD일 오전/오후 H시 mm분
   * @example '2025년 1월 20일 오후 3시 30분'
   */
  static formatKoreanDateTime(date: DateInput): string {
    const d = this.toDayjs(date);

    if (!d.isValid()) {
      return '';
    }

    const dateStr = d.format('YYYY년 M월 D일');
    const timeStr = this.formatKoreanTime(date);

    return `${dateStr} ${timeStr}`;
  }

  /**
   * 날짜 + 요일 + 오전/오후 시간 포맷: YYYY년 MM월 DD일 dddd 오전/오후 H시 mm분
   * @example '2025년 1월 20일 월요일 오후 3시 30분'
   */
  static formatKoreanDateTimeWithDay(date: DateInput): string {
    const d = this.toDayjs(date);

    if (!d.isValid()) {
      return '';
    }

    const dateStr = d.format('YYYY년 M월 D일 dddd');
    const timeStr = this.formatKoreanTime(date);

    return `${dateStr} ${timeStr}`;
  }

  /**
   * 시간만 포맷: HH:mm
   * @example '15:30'
   */
  static formatTime(date: DateInput): string {
    const d = this.toDayjs(date);

    return d.isValid() ? d.format('HH:mm') : '';
  }

  /**
   * 오전/오후 시간 포맷 (간단): 오전/오후 hh:mm
   * @example '오후 3:30'
   */
  static formatTimeWithPeriod(date: DateInput): string {
    const d = this.toDayjs(date);

    if (!d.isValid()) {
      return '';
    }

    const hour = d.hour();
    const period = hour < 12 ? '오전' : '오후';

    return `${period} ${d.format('h:mm')}`;
  }

  /**
   * 월일만 포맷: MM월 DD일
   * @example '1월 20일'
   */
  static formatMonthDay(date: DateInput): string {
    const d = this.toDayjs(date);

    return d.isValid() ? d.format('M월 D일') : '';
  }

  /**
   * 년월만 포맷: YYYY년 MM월
   * @example '2025년 1월'
   */
  static formatYearMonth(date: DateInput): string {
    const d = this.toDayjs(date);

    return d.isValid() ? d.format('YYYY년 M월') : '';
  }

  /**
   * ISO 포맷: YYYY-MM-DDTHH:mm:ss.SSSZ
   * @example '2025-01-20T15:30:00.000Z'
   */
  static formatISO(date: DateInput): string {
    const d = this.toDayjs(date);

    return d.isValid() ? d.toISOString() : '';
  }

  /**
   * 상대 시간 포맷 (오늘/어제/상대시간)
   * @example '방금 전', '3일 전', '오늘 오후 3시 30분', '어제 오후 3시 30분'
   */
  static formatRelative(date: DateInput): string {
    const d = this.toDayjs(date);

    if (!d.isValid()) {
      return '';
    }

    const now = dayjs().tz();
    const diffMinutes = now.diff(d, 'minute');

    // 1분 미만: 방금 전
    if (diffMinutes < 1) {
      return '방금 전';
    }

    // 1시간 미만: X분 전
    if (diffMinutes < 60) {
      return `${diffMinutes}분 전`;
    }

    const diffHours = now.diff(d, 'hour');

    // 24시간 미만: X시간 전
    if (diffHours < 24) {
      return `${diffHours}시간 전`;
    }

    // 오늘: 오늘 오전/오후 시간
    if (d.isSame(now, 'day')) {
      return `오늘 ${this.formatKoreanTime(date)}`;
    }

    // 어제: 어제 오전/오후 시간
    if (d.isSame(now.subtract(1, 'day'), 'day')) {
      return `어제 ${this.formatKoreanTime(date)}`;
    }

    const diffDays = now.diff(d, 'day');

    // 7일 미만: X일 전
    if (diffDays < 7) {
      return `${diffDays}일 전`;
    }

    // 그 외: 날짜 + 시간
    return this.formatKoreanDateTime(date);
  }

  /**
   * 상대 시간 포맷 (간단 버전)
   * @param baseTime 기준 시각. 생략하면 부른 순간의 시각이다. 화면에 그릴 때는 RelativeTime이 넘겨 주는
   *   값을 그대로 넘긴다 - 렌더가 시계를 직접 읽지 않아야 시간이 지났을 때 다시 그릴 수 있다
   * @example '방금 전', '3분 전', '2시간 전', '3일 전', '2025년 1월 20일'
   */
  static formatRelativeShort(date: DateInput, baseTime?: DateInput): string {
    // 차이는 시간대와 상관없어 .tz()를 거치지 않는다. 화면의 글자마다 1분에 한 번 불리는데, 변환 두 번이
    // 한 번 부를 때 약 60µs라 글자 201개면 약 12ms였다(2026-11-24 Node 측정, 변환 없이는 0.1ms 미만)
    const dateMs = this.toEpochMs(date);

    if (Number.isNaN(dateMs)) {
      return '';
    }

    const elapsedMs = this.toEpochMs(baseTime) - dateMs;
    const diffMinutes = Math.trunc(elapsedMs / MS_PER_MINUTE);

    if (diffMinutes < 1) {
      return '방금 전';
    }

    if (diffMinutes < 60) {
      return `${diffMinutes}분 전`;
    }

    const diffHours = Math.trunc(elapsedMs / MS_PER_HOUR);

    if (diffHours < 24) {
      return `${diffHours}시간 전`;
    }

    const diffDays = Math.trunc(elapsedMs / MS_PER_DAY);

    if (diffDays < 7) {
      return `${diffDays}일 전`;
    }

    if (diffDays < 30) {
      const diffWeeks = Math.floor(diffDays / 7);

      return `${diffWeeks}주 전`;
    }

    if (diffDays < 365) {
      const diffMonths = Math.floor(diffDays / 30);

      return `${diffMonths}개월 전`;
    }

    return this.formatKorean(date);
  }

  /**
   * 게시판 스타일 포맷
   * - 오늘: 오전/오후 시간
   * - 어제: 어제
   * - 이번 주: 요일
   * - 그 외: 월일
   * @example '오후 3시 30분', '어제', '월요일', '1월 20일'
   */
  static formatBoard(date: DateInput): string {
    const d = this.toDayjs(date);

    if (!d.isValid()) {
      return '';
    }

    const now = dayjs().tz();

    if (d.isSame(now, 'day')) {
      return this.formatKoreanTime(date);
    }

    if (d.isSame(now.subtract(1, 'day'), 'day')) {
      return '어제';
    }

    const diffDays = now.diff(d, 'day');

    if (diffDays < 7) {
      return d.format('dddd');
    }

    return this.formatMonthDay(date);
  }

  /**
   * 날짜 범위 포맷: 시작일 ~ 종료일
   * @example '2025년 1월 20일 ~ 2025년 1월 25일'
   */
  static formatDateRange(startDate: DateInput, endDate: DateInput, separator = ' ~ '): string {
    const start = this.toDayjs(startDate);
    const end = this.toDayjs(endDate);

    if (!start.isValid() && !end.isValid()) {
      return '';
    }

    if (!start.isValid()) {
      return this.formatKorean(endDate);
    }

    if (!end.isValid()) {
      return this.formatKorean(startDate);
    }

    return `${this.formatKorean(startDate)}${separator}${this.formatKorean(endDate)}`;
  }
}
