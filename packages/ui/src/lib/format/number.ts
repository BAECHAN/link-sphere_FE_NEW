/**
 * 주어진 숫자를 콤마로 구분. 앱 공용 유틸(CommonUtil.commaizeNumber)에서 옮겼다(3a단계 PR 2)
 * @example
 * commaizeNumber(13209802) -> '13,209,802'
 * commaizeNumber('13209802') -> '13,209,802'
 *
 * @param value 숫자 또는 숫자 문자열
 * @returns 콤마로 구분된 문자열
 */
export function commaizeNumber(value: number | string): string {
  return String(value).replace(/\B(?=(\d{3})+(?!\d))/g, ',');
}
