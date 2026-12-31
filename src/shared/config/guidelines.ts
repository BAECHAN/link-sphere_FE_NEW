export interface GuidelineItem {
  /** 줄 맨 앞에 굵게 붙는 이름. "이름: 글"로 보인다 */
  name?: string;
  body: string;
}

export interface GuidelineContact {
  label: string;
  /** 안내 화면이 없는 곳은 비운다. 글자만 보인다 */
  href?: string;
}

export interface GuidelineContactGroup {
  when: string;
  contacts: GuidelineContact[];
}

export interface GuidelineSection {
  title: string;
  items?: GuidelineItem[];
  contactGroups?: GuidelineContactGroup[];
  /** 목록 아래에 놓는 문단 */
  paragraph?: string;
}

/** 시행일(YYYY-MM-DD). 신고를 연 날이다. null이면 화면에 그 줄이 없다 */
export const GUIDELINES_EFFECTIVE_DATE: string | null = '2026-12-31';

export const GUIDELINES_INTRO =
  'LinkSphere의 글과 댓글에 적용해요. 운영자 한 명이 글과 댓글의 앞뒤 맥락을 함께 보고 판단해요.';

/**
 * "운영 원칙" 화면의 글. 화면 청크에만 실리도록 GuidelinesPage만 import한다(whats-new-entries.ts와 같은 이유).
 * 고치기 전에 회원에게 미리 알려야 한다 - 며칠 전에 어떻게 알리는지는 맨 아래 "기록과 바뀐 내용"에 적혀 있다.
 */
export const GUIDELINE_SECTIONS: GuidelineSection[] = [
  {
    title: '이런 글과 댓글은 숨겨요',
    items: [
      {
        name: '광고·도배',
        body: '홍보가 목적인 글이나 같은 내용을 되풀이한 글이에요. 직접 만들거나 쓴 것을 소개하는 건 괜찮지만, 그것만 올리는 곳으로 쓰지는 말아 주세요.',
      },
      {
        name: '욕설·괴롭힘·혐오',
        body: '사람이나 집단을 모욕하거나 깎아내리거나, 따라다니며 괴롭히는 글이에요. 의견이 다른 건 괜찮아요.',
      },
      {
        name: '음란물',
        body: '성적인 내용이나 청소년에게 해로운 내용이에요. 그런 사이트로 가는 링크도 안 돼요.',
      },
      {
        name: '개인정보 노출',
        body: '다른 사람의 전화번호, 주소, 얼굴 사진, 대화 캡처를 허락 없이 올린 글이에요.',
      },
      {
        name: '사기·불법 정보',
        body: '가짜 로그인 화면, 악성 파일, 도박, 불법 복제물이에요. 링크는 눌렀을 때 어디로 가는지 짐작할 수 있어야 해요.',
      },
      {
        name: '자살·자해',
        body: '방법을 알리거나, 함께할 사람을 찾거나, 부추기는 글이에요. 힘든 마음을 털어놓는 글은 숨기지 않아요. 힘들 때는 자살예방 상담전화 109에 24시간 전화할 수 있어요.',
      },
    ],
    paragraph: '위의 내용에 준하는 글과 댓글도 같은 기준으로 봐요.',
  },
  {
    title: '불법촬영물은 숨기지 않고 완전히 지워요',
    paragraph:
      '동의 없이 찍었거나 퍼뜨린 성적인 사진과 영상이에요. 합성한 것도 같아요. 지우면 되돌릴 수 없어요.',
  },
  {
    title: '신고하면',
    items: [
      {
        body: '글이나 댓글의 ⋮에서 "신고하기"를 눌러 주세요. 이메일을 인증한 회원이 신고할 수 있어요.',
      },
      { body: '운영자가 직접 확인해요. 신고가 많다고 저절로 숨겨지지 않아요.' },
      { body: '결과는 알림함으로 알려 드려요. 누가 신고했는지는 글쓴이에게 알리지 않아요.' },
    ],
  },
  {
    title: '숨기면',
    items: [
      { body: '다른 사람에게는 보이지 않고, 쓴 사람에게는 이유와 함께 보여요.' },
      {
        body: '원칙에 어긋난 것이 분명하거나 그대로 두면 피해가 커질 때 숨기고, 바로 알려 드려요. 애매하면 숨기지 않아요.',
      },
      { body: '고치거나 지울 수 있어요. 고쳐도 저절로 다시 보이지는 않아요.' },
    ],
  },
  {
    title: '다시 봐 달라고 하기',
    items: [
      {
        body: '잘못 숨겼다고 생각하면 숨긴 글이나 댓글에 보이는 "다시 봐 달라고 하기"를 눌러 주세요. 숨겨져 있는 동안 한 번 보낼 수 있어요.',
      },
      {
        body: '운영자가 한 명이라 같은 사람이 처음부터 다시 봐요. 잘못 숨겼으면 바로 되돌리고, 그대로 두면 이유를 알려 드려요.',
      },
    ],
  },
  {
    title: '내 권리가 침해됐을 때',
    items: [
      {
        body: '내 저작물, 명예, 사생활을 침해한 글이나 댓글은 "신고하기"의 "내 권리 침해"에 어떤 권리인지 적어 주세요. 회원이 아니면 가입한 뒤 신고해 주세요.',
      },
      {
        body: '요청을 확인하면 먼저 숨기고 양쪽에 알려 드려요. 30일 안에 다시 보이게 할지 정하고, 다시 보이게 하면 알려 드려요.',
      },
    ],
  },
  {
    title: '도움받을 수 있는 곳',
    contactGroups: [
      { when: '지금 위험할 때', contacts: [{ label: '경찰 112' }, { label: '구급 119' }] },
      {
        when: '마음이 힘들 때',
        contacts: [
          {
            label: '자살예방 상담전화 109',
            href: 'https://www.mohw.go.kr/menu.es?mid=a10716040000',
          },
          { label: '청소년 상담 1388' },
          { label: '정신건강 상담 1577-0199', href: 'https://www.129.go.kr/109/' },
        ],
      },
      {
        when: '불법촬영물',
        contacts: [
          { label: '디지털성범죄 피해 상담 1366', href: 'https://d4u.stop.or.kr/' },
          {
            label: '방송미디어통신심의위원회 1377',
            href: 'https://report.kocsc.or.kr/guide/digitalSexualAssault',
          },
        ],
      },
      {
        when: '명예훼손·사생활 침해',
        contacts: [
          {
            label: '방송미디어통신심의위원회 1377',
            href: 'https://report.kocsc.or.kr/guide/faq',
          },
        ],
      },
      {
        when: '개인정보 침해',
        contacts: [
          {
            label: '개인정보침해 신고센터 118',
            href: 'https://www.pipc.go.kr/np/default/page.do?mCode=H040010000',
          },
        ],
      },
      {
        when: '사기·해킹',
        contacts: [{ label: '경찰 182', href: 'https://ecrm.police.go.kr/minwon/main' }],
      },
    ],
  },
  {
    title: '기록과 바뀐 내용',
    items: [
      {
        body: '신고 기록은 1년, 신고할 때 함께 저장한 글자는 90일 동안 보관한 뒤 지워요. 신고를 처리하고 비슷한 신고를 판단하는 데만 써요.',
      },
      {
        body: '숨긴 이유와 다시 봐 달라는 글은 숨겨져 있는 동안과 그 뒤 최대 1년 동안 보관해요.',
      },
      { body: '탈퇴해도 이 기록들은 정한 기간까지 남아 있어요.' },
      {
        body: '이 원칙이 바뀌면 7일 전에 "새로운 기능"으로 알려 드려요. 회원에게 불리하게 바뀌면 30일 전에 한 사람씩 알려 드려요.',
      },
    ],
  },
];
