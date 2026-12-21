// entities/account가 참조하는 auth의 공개 표면 (FSD @x 표기 — docs/FE-ARCHITECTURE.md 참고).
// auth.schema가 account.schema를 import하므로, 여기서 스키마를 내보내면 순환이 된다. import가 없는 상수 파일만 내보낸다
export { PASSWORD_ASCII_PATTERN } from '@/entities/auth/config/auth.contract';
