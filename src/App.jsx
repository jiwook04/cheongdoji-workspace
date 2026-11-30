import React, { useEffect, useMemo, useRef, useState } from 'react';
import { createClient } from '@supabase/supabase-js';
import {
  LayoutDashboard,
  CalendarDays,
  Users,
  ClipboardCheck,
  GraduationCap,
  Link2,
  ChartNoAxesCombined,
  Plus,
  Search,
  RefreshCw,
  Menu,
  X,
  ChevronLeft,
  ChevronRight,
  Clock3,
  UserRound,
  UserCheck,
  MapPin,
  Settings,
  AlertCircle,
  Megaphone,
  Pin,
  ArrowUp,
  ArrowDown,
  Trash2,
  ArrowUpDown,
  LogOut,
  Pencil,
  FileText,
  Clock,
  CheckCircle2,
  Sparkles,
  Award
} from 'lucide-react';
import AuthScreen from './AuthScreen';

const url = import.meta.env.VITE_SUPABASE_URL;
const anon = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase = url && anon ? createClient(url, anon) : null;

const nav = [
  ['dashboard', '대시보드', LayoutDashboard],
  ['schedules', '사업단 일정', CalendarDays],
  ['participants', '참여자 관리', Users],
  ['attendance', '출결 관리', ClipboardCheck],
  ['consultations', '사후연계', Link2],
  ['followups', '사후관리', GraduationCap],
  ['managers', '담당자 관리', UserCheck],
  ['stats', '성과 통계', ChartNoAxesCombined],
  ['settings', '사이트 설정', Settings]
];

const DEFAULT_MENU_ORDER = nav.filter(([id]) => id !== 'settings').map(([id]) => id);

const SCHEDULE_CATEGORIES = ['프로그램', '사후관리', '행사', '기타'];
const MANAGER_ROLES = ['선임 매니저', '매니저'];

const DEFAULT_COHORT_OPTIONS = ['1기', '2기', '3기', '4기'];

const LINKAGE_PROGRAM_NONE = '없음';
const LINKAGE_PROGRAM_PRESETS = [
  '없음',
  '국민취업지원제도',
  '미래내일 일경험',
  '직업훈련',
  '구직자 도약 패키지'
];
const LINKAGE_SELECTABLE_PROGRAMS = [
  '국민취업지원제도',
  '미래내일 일경험',
  '직업훈련',
  '구직자 도약 패키지'
];

const LINKAGE_DOC_STATUSES = ['서류 제출전', '서류 제출완료'];

const COHORT_EXACT_PALETTE = {
  '1기': { bg: '#DCEBFA', text: '#1E3A8A', border: '#93C5FD' },
  '2기': { bg: '#F8DEDC', text: '#881337', border: '#FDA4AF' },
  '3기': { bg: '#D9F0EC', text: '#115E59', border: '#5EEAD4' },
  '4기': { bg: '#FCE6D5', text: '#9A3412', border: '#FDBA74' },
  '5기': { bg: '#E2F0D9', text: '#166534', border: '#86EFAC' },
  '6기': { bg: '#F0E1F2', text: '#6B21A8', border: '#D8B4FE' },
  '7기': { bg: '#F8F0C9', text: '#854D0E', border: '#FDE047' }
};

const COHORT_PALETTE = Object.values(COHORT_EXACT_PALETTE);

const PROGRAM_PALETTE = {
  '없음': { bg: '#DFE7EC', text: '#334155', border: '#CBD5E1' },
  '국민취업지원제도': { bg: '#E4E8FA', text: '#1E40AF', border: '#A5B4FC' },
  '미래내일 일경험': { bg: '#F9E8C7', text: '#92400E', border: '#FCD34D' },
  '직업훈련': { bg: '#DDF1DF', text: '#166534', border: '#86EFAC' },
  '구직자 도약 패키지': { bg: '#F4DDE2', text: '#9F1239', border: '#FDA4AF' }
};

const DOC_STATUS_PALETTE = {
  '서류 제출전': { bg: '#EADFF0', text: '#6B21A8', border: '#D8B4FE' },
  '서류 제출완료': { bg: '#E9EBCF', text: '#3F6212', border: '#BEF264' }
};

const getDocStatusStyle = (statusVal) =>
  DOC_STATUS_PALETTE[String(statusVal || '').trim()] || {
    bg: '#EADFF0',
    text: '#6B21A8',
    border: '#D8B4FE'
  };

const MANAGER_ROLE_PALETTE = {
  '선임매니저': { bg: '#F5DFE9', text: '#9D174D', border: '#F9A8D4' },
  '선임 매니저': { bg: '#F5DFE9', text: '#9D174D', border: '#F9A8D4' },
  '매니저': { bg: '#DDF0F8', text: '#0369A1', border: '#7DD3FC' }
};

const getManagerRoleStyle = (roleVal) => {
  const key = String(roleVal || '').trim();
  const compactKey = key.replace(/\s+/g, '');
  return (
    MANAGER_ROLE_PALETTE[key] ||
    MANAGER_ROLE_PALETTE[compactKey] || {
      bg: '#DDF0F8',
      text: '#0369A1',
      border: '#7DD3FC'
    }
  );
};

const TYPE_ORDER_SHORT_FIRST = { '단기': 1, '중기': 2, '장기': 3 };
const TYPE_ORDER_LONG_FIRST = { '장기': 1, '중기': 2, '단기': 3 };

const extractCohortNumber = (cohortStr) => {
  const match = String(cohortStr || '').match(/(\d+)/);
  return match ? Number(match[1]) : Number.MAX_SAFE_INTEGER;
};

const getCohortStyle = (cohort) => {
  const str = String(cohort || '').trim();
  if (!str) return { bg: '#f1f5f9', text: '#475569', border: '#cbd5e1' };
  if (COHORT_EXACT_PALETTE[str]) return COHORT_EXACT_PALETTE[str];
  let hash = 0;
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash * 31 + str.charCodeAt(i)) >>> 0;
  }
  return COHORT_PALETTE[hash % COHORT_PALETTE.length];
};

const getProgramStyle = (program) => {
  const key = String(program || '').trim();
  if (PROGRAM_PALETTE[key]) return PROGRAM_PALETTE[key];
  if (!key) return { bg: '#f1f5f9', text: '#64748b', border: '#cbd5e1' };
  let hash = 0;
  for (let i = 0; i < key.length; i += 1) {
    hash = (hash * 37 + key.charCodeAt(i)) >>> 0;
  }
  return COHORT_PALETTE[hash % COHORT_PALETTE.length];
};

// 다중 선택 프로그램 배열 파싱/정규화 유틸리티
const parseProgramsList = (rawVal) => {
  if (Array.isArray(rawVal)) {
    const cleaned = rawVal
      .map((item) => String(item || '').trim())
      .filter((item) => item && item !== LINKAGE_PROGRAM_NONE);
    return Array.from(new Set(cleaned));
  }
  const str = String(rawVal || '').trim();
  if (!str || str === LINKAGE_PROGRAM_NONE) return [];
  const parts = str
    .split(',')
    .map((s) => s.trim())
    .filter((s) => s && s !== LINKAGE_PROGRAM_NONE);
  return Array.from(new Set(parts));
};

const formatProgramsDisplay = (rawVal) => {
  const list = parseProgramsList(rawVal);
  return list.length > 0 ? list.join(', ') : LINKAGE_PROGRAM_NONE;
};

const CATEGORY_STYLES = {
  '프로그램': {
    bg: '#eef2f7',
    border: '#64748b',
    text: '#1e293b',
    badgeBg: '#e2e8f0',
    badgeText: '#1e293b'
  },
  '사후관리': {
    bg: '#edf4f0',
    border: '#5f7d6e',
    text: '#243b30',
    badgeBg: '#dceae2',
    badgeText: '#243b30'
  },
  '행사': {
    bg: '#f5f0e8',
    border: '#8c6d46',
    text: '#4a371e',
    badgeBg: '#eae1d2',
    badgeText: '#4a371e'
  },
  '기타': {
    bg: '#f1f5f9',
    border: '#64748b',
    text: '#334155',
    badgeBg: '#e2e8f0',
    badgeText: '#334155'
  }
};

const getCategoryStyle = (category) =>
  CATEGORY_STYLES[category] || CATEGORY_STYLES['기타'];

const HALF_HOUR_TIMES = Array.from({ length: 48 }, (_, idx) => {
  const h = String(Math.floor(idx / 2)).padStart(2, '0');
  const m = idx % 2 === 0 ? '00' : '30';
  return `${h}:${m}`;
});

const KR_HOLIDAYS = {
  '2026-01-01': '신정',
  '2026-02-16': '설날 연휴',
  '2026-02-17': '설날',
  '2026-02-18': '설날 연휴',
  '2026-03-01': '3·1절',
  '2026-03-02': '대체공휴일',
  '2026-05-01': '노동절',
  '2026-05-05': '어린이날',
  '2026-05-24': '부처님오신날',
  '2026-05-25': '대체공휴일',
  '2026-06-03': '지방선거일',
  '2026-06-06': '현충일',
  '2026-07-17': '제헌절',
  '2026-08-15': '광복절',
  '2026-08-17': '대체공휴일',
  '2026-09-24': '추석 연휴',
  '2026-09-25': '추석',
  '2026-09-26': '추석 연휴',
  '2026-10-03': '개천절',
  '2026-10-05': '대체공휴일',
  '2026-10-09': '한글날',
  '2026-12-25': '성탄절',
  '2027-01-01': '신정',
  '2027-02-06': '설날 연휴',
  '2027-02-07': '설날',
  '2027-02-08': '설날 연휴',
  '2027-02-09': '대체공휴일',
  '2027-03-01': '3·1절',
  '2027-05-01': '노동절',
  '2027-05-03': '대체공휴일',
  '2027-05-05': '어린이날',
  '2027-05-13': '부처님오신날',
  '2027-06-06': '현충일',
  '2027-07-17': '제헌절',
  '2027-07-19': '대체공휴일',
  '2027-08-15': '광복절',
  '2027-08-16': '대체공휴일',
  '2027-09-14': '추석 연휴',
  '2027-09-15': '추석',
  '2027-09-16': '추석 연휴',
  '2027-10-03': '개천절',
  '2027-10-04': '대체공휴일',
  '2027-10-09': '한글날',
  '2027-10-11': '대체공휴일',
  '2027-12-25': '성탄절',
  '2027-12-27': '대체공휴일'
};

const getHolidayName = (dateStr) => KR_HOLIDAYS[dateStr] || '';

const parseScheduleStartDate = (schedule, fallbackDateStr = '') => {
  const raw = schedule?.start_at;
  if (!raw) {
    if (!fallbackDateStr) return null;
    const [y, m, d] = fallbackDateStr.split('-').map(Number);
    return new Date(y, m - 1, d, 0, 0, 0, 0);
  }
  const s = String(raw).trim();
  if (/^\d{4}-\d{2}-\d{2}$/.test(s)) {
    const [y, m, d] = s.split('-').map(Number);
    return new Date(y, m - 1, d, 0, 0, 0, 0);
  }
  const match = s.match(/^(\d{4})-(\d{2})-(\d{2})[T ](\d{2}):(\d{2})/);
  if (match) {
    return new Date(
      Number(match[1]),
      Number(match[2]) - 1,
      Number(match[3]),
      Number(match[4]),
      Number(match[5]),
      0,
      0
    );
  }
  const parsed = new Date(s);
  return Number.isNaN(parsed.getTime()) ? null : parsed;
};

const snapToHalfHour = (timeStr) => {
  if (!timeStr || !/^\d{2}:\d{2}$/.test(timeStr)) return '09:00';
  const [hh, mm] = timeStr.split(':').map(Number);
  const totalMinutes = Math.min(23 * 60 + 30, Math.max(0, hh * 60 + mm));
  const rounded = Math.round(totalMinutes / 30) * 30;
  const clamped = Math.min(23 * 60 + 30, rounded);
  const outH = String(Math.floor(clamped / 60)).padStart(2, '0');
  const outM = String(clamped % 60).padStart(2, '0');
  return `${outH}:${outM}`;
};

const addHalfHour = (timeStr) => {
  const snapped = snapToHalfHour(timeStr);
  const idx = HALF_HOUR_TIMES.indexOf(snapped);
  if (idx === -1 || idx >= HALF_HOUR_TIMES.length - 1) return '23:30';
  return HALF_HOUR_TIMES[idx + 1];
};

const hasExplicitTime = (rawStr) => {
  if (!rawStr) return false;
  const s = String(rawStr);
  if (!s.includes('T')) return false;
  const timePart = s.split('T')[1] || '';
  return /^\d{2}:\d{2}/.test(timePart);
};

const pad2 = (n) => String(n).padStart(2, '0');
const formatLocalDate = (d) => `${d.getFullYear()}-${pad2(d.getMonth() + 1)}-${pad2(d.getDate())}`;
const today = formatLocalDate(new Date());

const PARTICIPANT_COHORT_OPTIONS = ['1기', '2기', '3기', '4기', '5기', '6기', '7기'];
const PARTICIPANT_TYPE_OPTIONS = ['단기', '중기', '장기'];
const PARTICIPANT_STATUS_OPTIONS = ['참여중', '수료', '중도탈락', '조기 수료'];
const PARTICIPANT_YEAR_OPTIONS = ['2026', '2027', '2028'];
const ATTENDANCE_STATUS_OPTIONS = ['출석', '지각', '조퇴', '결석', '공결'];

const PARTICIPANT_TYPE_PALETTE = {
  '단기': { bg: '#EADFD2', text: '#6B4226', border: '#D4BFA8' },
  '중기': { bg: '#EAF2D0', text: '#3F6212', border: '#C5D88A' },
  '장기': { bg: '#E8E3F8', text: '#5B21B6', border: '#C4B5FD' }
};

const PARTICIPANT_STATUS_PALETTE = {
  '수료': { bg: '#E2E8F0', text: '#334155', border: '#CBD5E1' },
  '참여중': { bg: '#F7E2D2', text: '#9A3412', border: '#FDBA74' },
  '중도탈락': { bg: '#F6E6E5', text: '#9F1239', border: '#FDA4AF' },
  '조기 수료': { bg: '#DCFCE7', text: '#166534', border: '#86EFAC' },
  '대기': { bg: '#DCFCE7', text: '#166534', border: '#86EFAC' }
};

const normalizeParticipantStatus = (rawStatus) => {
  const s = String(rawStatus || '').trim();
  if (!s) return '참여중';
  if (s === '대기') return '조기 수료';
  return s;
};

const getParticipantTypeStyle = (typeVal) =>
  PARTICIPANT_TYPE_PALETTE[String(typeVal || '').trim()] || {
    bg: '#f1f5f9',
    text: '#475569',
    border: '#cbd5e1'
  };

const getParticipantStatusStyle = (statusVal) => {
  const normalized = normalizeParticipantStatus(statusVal);
  return (
    PARTICIPANT_STATUS_PALETTE[normalized] || {
      bg: '#f1f5f9',
      text: '#475569',
      border: '#cbd5e1'
    }
  );
};

const parseParticipantMeta = (record) => {
  let parsed = {};
  if (record?.memo && typeof record.memo === 'string') {
    const trimmed = record.memo.trim();
    if (trimmed.startsWith('{')) {
      try {
        parsed = JSON.parse(trimmed);
      } catch (_) {
        parsed = { note: trimmed };
      }
    } else if (trimmed) {
      parsed = { note: trimmed };
    }
  }

  const createdYear = record?.created_at
    ? String(new Date(record.created_at).getFullYear())
    : today.slice(0, 4);

  const rawYear = String(record?.year || parsed.year || createdYear || today.slice(0, 4)).trim();
  const year = /^\d{4}$/.test(rawYear) ? rawYear : today.slice(0, 4);
  const rawType = String(record?.program_type || parsed.program_type || parsed.type || '단기').trim();
  const program_type = PARTICIPANT_TYPE_OPTIONS.includes(rawType) ? rawType : '단기';
  const note =
    parsed.note !== undefined
      ? String(parsed.note)
      : record?.memo && !String(record.memo).trim().startsWith('{')
      ? String(record.memo)
      : '';

  return {
    year,
    program_type,
    note
  };
};

const buildParticipantPayload = (srcForm, existingRow = null) => {
  const yearVal = /^\d{4}$/.test(String(srcForm.year || '').trim())
    ? String(srcForm.year).trim()
    : today.slice(0, 4);
  const typeVal = PARTICIPANT_TYPE_OPTIONS.includes(srcForm.program_type)
    ? srcForm.program_type
    : '단기';
  const noteVal = String(srcForm.memo ?? '').trim();

  const memoJson = JSON.stringify({
    year: yearVal,
    program_type: typeVal,
    note: noteVal
  });

  return {
    name: String(srcForm.name || '').trim(),
    phone: String(srcForm.phone || existingRow?.phone || '').trim(),
    cohort: String(srcForm.cohort || '1기').trim(),
    manager: String(srcForm.manager || existingRow?.manager || '').trim(),
    status: normalizeParticipantStatus(srcForm.status || '참여중'),
    memo: memoJson
  };
};

const normalizeDateInput = (val) => {
  if (!val) return '';
  if (val instanceof Date && !Number.isNaN(val.getTime())) {
    return formatLocalDate(val);
  }
  const s = String(val).trim().replace(/\./g, '-').replace(/\//g, '-');
  const match = s.match(/^(\d{4})-(\d{1,2})-(\d{1,2})/);
  if (match) {
    return `${match[1]}-${pad2(Number(match[2]))}-${pad2(Number(match[3]))}`;
  }
  return '';
};

const parseRangeFromSchedule = (record) => {
  const fallbackDate = today;
  const startRaw = record?.start_at || `${fallbackDate}T09:00`;
  const [rawStartDate = fallbackDate, rawStartTimePart = '09:00'] = String(startRaw).split('T');
  const startDate = /^\d{4}-\d{2}-\d{2}$/.test(rawStartDate) ? rawStartDate : fallbackDate;
  const startTime = snapToHalfHour(rawStartTimePart.slice(0, 5));

  const endRaw = record?.end_at || `${startDate}T${addHalfHour(startTime)}`;
  const [rawEndDate = startDate, rawEndTimePart = addHalfHour(startTime)] = String(endRaw).split('T');
  const endDate = /^\d{4}-\d{2}-\d{2}$/.test(rawEndDate) ? rawEndDate : startDate;
  const endTime = snapToHalfHour(rawEndTimePart.slice(0, 5));

  const timeEnabled = record?.all_day === true ? false : hasExplicitTime(record?.start_at);

  return { startDate, startTime, endDate, endTime, timeEnabled };
};

const DEFAULT_RECRUIT_COHORTS = {
  '1기': { short: '2026.12.01 ~ 2026.12.14', mid: '2026.12.01 ~ 2026.12.20', long: '2026.12.01 ~ 2026.12.28' },
  '2기': { short: '', mid: '', long: '' },
  '3기': { short: '', mid: '', long: '' },
  '4기': { short: '', mid: '', long: '' }
};

const DEFAULT_DASHBOARD_CONFIG = {
  notices: [
    {
      id: 'n1',
      title: '이번 주 프로그램 운영 안내',
      content: '각 기수별 출결 및 상담 일지를 금요일 오후 5시까지 등록해 주세요.',
      pinned: true
    }
  ],
  banner_image: '',
  today_section_title: '오늘의 일정',
  today_section_sub: '당일 예정된 세부 일정 및 건수',
  week_section_title: '이번주 주요 일정',
  week_section_sub: '이번 주 예정 프로그램 및 세부 일정',
  followup_section_title: '사후관리 활동 현황',
  followup_target: 20,
  followup_schedule_keyword: '사후관리',
  recruit_section_title: '참여자 모집 일정',
  recruit_default_cohort: '1기',
  recruit_cohorts: DEFAULT_RECRUIT_COHORTS
};

const DEFAULT_SETTINGS = {
  id: 'default',
  brand_title: '청도지 WORKSPACE',
  brand_subtitle: 'TEAM MANAGEMENT',
  welcome_title: '안녕하세요, 오늘도 함께 시작해요.',
  welcome_subtitle: '청도지 사업단의 주요 현황을 한눈에 확인할 수 있습니다.',
  hidden_menus: [],
  custom_labels: {},
  menu_order: DEFAULT_MENU_ORDER,
  dashboard_config: DEFAULT_DASHBOARD_CONFIG
};

const getWeekRange = () => {
  const now = new Date();
  const day = now.getDay();
  const diffToMon = (day + 6) % 7;
  const mon = new Date(now.getFullYear(), now.getMonth(), now.getDate() - diffToMon);
  const sun = new Date(mon.getFullYear(), mon.getMonth(), mon.getDate() + 6);
  return {
    start: formatLocalDate(mon),
    end: formatLocalDate(sun)
  };
};

const formatKoreanDateShort = (isoStr) => {
  if (!isoStr) return '';
  const datePart = String(isoStr).slice(0, 10);
  if (/^\d{4}-\d{2}-\d{2}$/.test(datePart)) {
    const [y, m, d] = datePart.split('-').map(Number);
    const dt = new Date(y, m - 1, d);
    const days = ['일', '월', '화', '수', '목', '금', '토'];
    return `${m}월 ${d}일(${days[dt.getDay()]})`;
  }
  const d = new Date(isoStr);
  if (Number.isNaN(d.getTime())) return datePart;
  const days = ['일', '월', '화', '수', '목', '금', '토'];
  return `${d.getMonth() + 1}월 ${d.getDate()}일(${days[d.getDay()]})`;
};

const formatTimeShort = (schedule) => {
  if (!schedule) return '';
  if (schedule.all_day === true) return '';
  const isoStr = typeof schedule === 'string' ? schedule : schedule.start_at;
  if (!isoStr) return '';
  const s = String(isoStr);
  if (!s.includes('T')) return '';
  const part = s.split('T')[1];
  if (part && /^\d{2}:\d{2}/.test(part)) return part.slice(0, 5);
  const d = new Date(s);
  if (Number.isNaN(d.getTime())) return '';
  return `${pad2(d.getHours())}:${pad2(d.getMinutes())}`;
};

const formatScheduleTimeRange = (schedule) => {
  if (!schedule) return '';
  if (schedule.all_day === true || !hasExplicitTime(schedule.start_at)) {
    return '';
  }
  const startT = formatTimeShort(schedule.start_at);
  const endT = schedule.end_at && hasExplicitTime(schedule.end_at) ? formatTimeShort(schedule.end_at) : '';
  return startT ? (endT ? `${startT}~${endT}` : startT) : '';
};

const normalizeMenuOrder = (rawOrder) => {
  const base = Array.isArray(rawOrder) ? rawOrder.filter((id) => DEFAULT_MENU_ORDER.includes(id)) : [];
  const missing = DEFAULT_MENU_ORDER.filter((id) => !base.includes(id));
  return [...base, ...missing];
};

const normalizeDashboardConfig = (raw) => {
  const incoming = raw && typeof raw === 'object' ? raw : {};
  const cohorts = { ...DEFAULT_RECRUIT_COHORTS };
  if (incoming.recruit_cohorts && typeof incoming.recruit_cohorts === 'object') {
    Object.entries(incoming.recruit_cohorts).forEach(([k, v]) => {
      cohorts[k] = {
        short: v?.short || '',
        mid: v?.mid || '',
        long: v?.long || ''
      };
    });
  } else if (incoming.recruit_short || incoming.recruit_mid || incoming.recruit_long) {
    cohorts['1기'] = {
      short: (incoming.recruit_short || '').replace(/\s*\([^)]*\)/g, '').trim(),
      mid: (incoming.recruit_mid || '').replace(/\s*\([^)]*\)/g, '').trim(),
      long: (incoming.recruit_long || '').replace(/\s*\([^)]*\)/g, '').trim()
    };
  }

  return {
    ...DEFAULT_DASHBOARD_CONFIG,
    ...incoming,
    banner_image: typeof incoming.banner_image === 'string' ? incoming.banner_image : '',
    notices: Array.isArray(incoming.notices)
      ? incoming.notices.map((n, i) => ({
          id: n.id || 'n_' + i,
          title: n.title || '',
          content: n.content || '',
          pinned: Boolean(n.pinned)
        }))
      : DEFAULT_DASHBOARD_CONFIG.notices,
    recruit_cohorts: cohorts
  };
};

const parseLinkageMeta = (record) => {
  let meta = {};
  if (record?.next_action && typeof record.next_action === 'string') {
    const trimmed = record.next_action.trim();
    if (trimmed.startsWith('{')) {
      try {
        meta = JSON.parse(trimmed);
      } catch (_) {
        meta = { note: trimmed };
      }
    } else if (trimmed) {
      meta = { note: trimmed };
    }
  }
  const participantName = record?.participant_name || meta.participant_name || '';
  const cohort = record?.cohort || meta.cohort || '1기';
  const program_type = PARTICIPANT_TYPE_OPTIONS.includes(meta.program_type)
    ? meta.program_type
    : '단기';
  const rawProgramSource =
    meta.programs !== undefined
      ? meta.programs
      : record?.category && record.category !== '기타'
      ? record.category
      : meta.program !== undefined
      ? meta.program
      : record?.category || LINKAGE_PROGRAM_NONE;
  const programs = parseProgramsList(rawProgramSource);
  const program = formatProgramsDisplay(programs);
  const docStatus = LINKAGE_DOC_STATUSES.includes(meta.doc_status)
    ? meta.doc_status
    : '서류 제출전';
  const completed = Boolean(meta.completed);
  const note =
    record?.content !== undefined && record?.content !== null
      ? String(record.content)
      : String(meta.note || '');

  return {
    participant_name: participantName,
    cohort,
    program_type,
    programs,
    program,
    doc_status: docStatus,
    completed,
    note
  };
};

const parseFollowupDates = (record) => {
  let parsed = {};
  if (record?.memo && typeof record.memo === 'string') {
    const trimmed = record.memo.trim();
    if (trimmed.startsWith('{')) {
      try {
        parsed = JSON.parse(trimmed);
      } catch (_) {
        parsed = { note: trimmed };
      }
    } else if (trimmed) {
      parsed = { note: trimmed };
    }
  }
  const program_type = PARTICIPANT_TYPE_OPTIONS.includes(parsed.program_type)
    ? parsed.program_type
    : '단기';
  const rawProgSource = parsed.programs !== undefined ? parsed.programs : parsed.program || '';
  const programs = parseProgramsList(rawProgSource);
  const program = formatProgramsDisplay(programs);

  return {
    participant_name: record?.participant_name || parsed.participant_name || '',
    cohort: record?.cohort || parsed.cohort || '1기',
    program_type,
    programs,
    program,
    round1_date: normalizeDateInput(parsed.round1_date || ''),
    round2_date: normalizeDateInput(parsed.round2_date || ''),
    round3_date: normalizeDateInput(parsed.round3_date || ''),
    note: parsed.note !== undefined ? String(parsed.note) : String(record?.activity_name || '')
  };
};

const emptyForms = {
  participants: { name: '', year: today.slice(0, 4), cohort: '1기', program_type: '단기', status: '참여중', memo: '' },
  schedules: {
    title: '',
    category: '프로그램',
    timeEnabled: true,
    startDate: today,
    startTime: '09:00',
    endDate: today,
    endTime: '10:00',
    start_at: today + 'T09:00',
    end_at: today + 'T10:00',
    location: '',
    expected_count: 0,
    managers: [],
    description: ''
  },
  attendance: { participant_id: '', attend_date: today, status: '출석', memo: '' },
  consultations: {
    participant_id: '',
    participant_name: '',
    cohort: '1기',
    program_type: '단기',
    programs: [],
    program: LINKAGE_PROGRAM_NONE,
    customProgram: '',
    doc_status: '서류 제출전',
    completed: false,
    note: ''
  },
  followups: {
    participant_id: '',
    participant_name: '',
    cohort: '1기',
    program_type: '단기',
    programs: [],
    program: LINKAGE_PROGRAM_NONE,
    round1_date: '',
    round2_date: '',
    round3_date: '',
    note: ''
  },
  managers: { name: '', role: '매니저', memo: '' }
};

const tableByPage = {
  participants: 'participants',
  schedules: 'schedules',
  attendance: 'attendance',
  consultations: 'consultations',
  followups: 'followups',
  managers: 'managers'
};

const titles = {
  participants: '참여자 관리',
  schedules: '사업단 일정',
  attendance: '출결 관리',
  consultations: '사후연계',
  followups: '사후관리',
  managers: '담당자 관리',
  settings: '사이트 설정'
};

const stripRolePrefix = (rawName) =>
  String(rawName || '')
    .replace(/^\[(선임\s*매니저|매니저)\]\s*/g, '')
    .trim();

const extractScheduleManagers = (schedule) => {
  if (!schedule) return [];
  if (Array.isArray(schedule.managers)) {
    return schedule.managers
      .map((item) => (typeof item === 'string' ? item : item?.name))
      .map(stripRolePrefix)
      .filter(Boolean);
  }
  if (typeof schedule.managers === 'string' && schedule.managers.trim()) {
    try {
      const parsed = JSON.parse(schedule.managers);
      if (Array.isArray(parsed)) {
        return parsed.map((v) => stripRolePrefix(v)).filter(Boolean);
      }
    } catch (_) {
      return schedule.managers
        .split(',')
        .map((s) => stripRolePrefix(s))
        .filter(Boolean);
    }
  }
  if (typeof schedule.manager === 'string' && schedule.manager.trim()) {
    return schedule.manager
      .split(',')
      .map((s) => stripRolePrefix(s))
      .filter(Boolean);
  }
  return [];
};

function App() {
  const [page, setPage] = useState('dashboard');
  const [session, setSession] = useState(null);
  const [authReady, setAuthReady] = useState(false);

  useEffect(() => {
    if (!supabase) {
      setAuthReady(true);
      return;
    }
    supabase.auth.getSession().then(({ data }) => {
      setSession(data?.session || null);
      setAuthReady(true);
    });

    const { data: listener } = supabase.auth.onAuthStateChange((_event, nextSession) => {
      setSession(nextSession);
    });

    return () => {
      listener?.subscription?.unsubscribe();
    };
  }, []);

  const currentUserId = session?.user?.id || null;

  const handleLogout = async () => {
    if (!supabase) return;
    await supabase.auth.signOut();
  };

  const [rows, setRows] = useState({
    participants: [],
    schedules: [],
    attendance: [],
    consultations: [],
    followups: [],
    managers: []
  });
  const [siteConfig, setSiteConfig] = useState(DEFAULT_SETTINGS);
  const [savedNotice, setSavedNotice] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [modal, setModal] = useState(false);

  const [form, setForm] = useState({});
  const [editing, setEditing] = useState(null);
  const [mobileNav, setMobileNav] = useState(false);
  const [month, setMonth] = useState(new Date());

  // 열 일괄 정렬 패널 토글 (닫아도 설정값 유지)
  const [batchSortOpen, setBatchSortOpen] = useState({
    participants: false,
    consultations: false,
    followups: false,
    managers: false
  });

  // 참여자 관리 정렬 (priorityRules: [{ key, direction }])
  const [participantSort, setParticipantSort] = useState({ key: 'name', direction: 'asc' });
  const [participantBatchRules, setParticipantBatchRules] = useState([
    { key: 'name', direction: 'asc' }
  ]);
  const [participantBatchSortActive, setParticipantBatchSortActive] = useState(false);

  // 사후연계 정렬
  const [linkageSort, setLinkageSort] = useState({ key: 'name', direction: 'asc' });
  const [linkageBatchRules, setLinkageBatchRules] = useState([
    { key: 'name', direction: 'asc' }
  ]);
  const [linkageBatchSortActive, setLinkageBatchSortActive] = useState(false);

  // 사후관리 정렬
  const [followupSort, setFollowupSort] = useState({ key: 'name', direction: 'asc' });
  const [followupBatchRules, setFollowupBatchRules] = useState([
    { key: 'name', direction: 'asc' }
  ]);
  const [followupBatchSortActive, setFollowupBatchSortActive] = useState(false);

  // 담당자 관리 정렬
  const [managerSort, setManagerSort] = useState({ key: 'name', direction: 'asc' });
  const [managerBatchRules, setManagerBatchRules] = useState([
    { key: 'name', direction: 'asc' }
  ]);
  const [managerBatchSortActive, setManagerBatchSortActive] = useState(false);

  // 체크박스 일괄 삭제 선택 상태
  const [selectMode, setSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);
  const [showNameSuggestions, setShowNameSuggestions] = useState(false);

  const resetRowSelection = () => {
    setSelectMode(false);
    setSelectedIds([]);
  };

  const cohortOptions = useMemo(() => {
    const set = new Set(PARTICIPANT_COHORT_OPTIONS);
    (rows.participants || []).forEach((p) => {
      if (p.cohort) set.add(String(p.cohort).trim());
    });
    Object.keys(siteConfig?.dashboard_config?.recruit_cohorts || {}).forEach((ck) => {
      if (ck) set.add(String(ck).trim());
    });
    return Array.from(set);
  }, [rows.participants, siteConfig?.dashboard_config?.recruit_cohorts]);

  const findParticipantRecord = (nameInput) => {
    const clean = String(nameInput || '').trim().toLowerCase();
    if (!clean) return null;
    return (rows.participants || []).find(
      (p) => String(p?.name || '').trim().toLowerCase() === clean
    ) || null;
  };

  const getParticipantTypeForName = (nameInput, fallbackType = '') => {
    const matched = findParticipantRecord(nameInput);
    if (matched) {
      return parseParticipantMeta(matched).program_type;
    }
    if (PARTICIPANT_TYPE_OPTIONS.includes(fallbackType)) {
      return fallbackType;
    }
    return '단기';
  };

  const getParticipantCohortForName = (nameInput, fallbackCohort = '1기') => {
    const matched = findParticipantRecord(nameInput);
    if (matched?.cohort) {
      return String(matched.cohort).trim();
    }
    return fallbackCohort || '1기';
  };

  const loadSettings = async () => {
    if (!supabase) return;
    const { data, error: settingsError } = await supabase
      .from('site_settings')
      .select('*')
      .eq('id', 'default')
      .maybeSingle();

    if (!settingsError && data) {
      const normalizedDash = normalizeDashboardConfig(data.dashboard_config);
      const savedOrder = data.menu_order || normalizedDash.menu_order;
      setSiteConfig({
        ...DEFAULT_SETTINGS,
        ...data,
        hidden_menus: Array.isArray(data.hidden_menus) ? data.hidden_menus : [],
        custom_labels: data.custom_labels && typeof data.custom_labels === 'object' ? data.custom_labels : {},
        menu_order: normalizeMenuOrder(savedOrder),
        dashboard_config: normalizedDash
      });
    }
  };

  const load = async (uid = currentUserId) => {
    if (!supabase) return;
    setLoading(true);
    setError('');
    const names = ['participants', 'schedules', 'attendance', 'consultations', 'followups', 'managers'];
    const results = await Promise.all(
      names.map((n) => {
        if (n === 'managers') {
          return supabase.from(n).select('*').order('name', { ascending: true }).limit(500);
        }
        const orderCol =
          n === 'schedules'
            ? 'start_at'
            : n === 'participants'
            ? 'created_at'
            : n === 'attendance'
            ? 'attend_date'
            : n === 'consultations'
            ? 'consulted_at'
            : 'activity_date';
        let q = supabase.from(n).select('*').order(orderCol, { ascending: false }).limit(500);
        if ((n === 'consultations' || n === 'followups') && uid) {
          q = q.eq('user_id', uid);
        }
        return q;
      })
    );

    const nextRows = {
      participants: [],
      schedules: [],
      attendance: [],
      consultations: [],
      followups: [],
      managers: []
    };
    const errors = [];

    names.forEach((n, idx) => {
      if (results[idx].error) {
        if (n === 'managers' && /does not exist|schema cache/i.test(results[idx].error.message)) {
          nextRows.managers = [];
        } else {
          errors.push(`${n}: ${results[idx].error.message}`);
        }
      } else {
        nextRows[n] = results[idx].data || [];
      }
    });

    if (errors.length) {
      setError(errors.join(' / '));
    }
    setRows(nextRows);
    await loadSettings();
    setLoading(false);
  };

  useEffect(() => {
    if (!authReady) return;
    load(currentUserId);
  }, [authReady, currentUserId]);

  useEffect(() => {
    if (!supabase) return;
    const ch = supabase
      .channel('workspace-live')
      .on('postgres_changes', { event: '*', schema: 'public' }, () => load(currentUserId))
      .subscribe();
    return () => {
      supabase.removeChannel(ch);
    };
  }, [currentUserId]);

  const saveSettings = async (nextConfig) => {
    if (!supabase) return;
    setError('');
    setSavedNotice('');
    const orderedMenus = normalizeMenuOrder(nextConfig.menu_order);
    const mergedDash = {
      ...normalizeDashboardConfig(nextConfig.dashboard_config),
      menu_order: orderedMenus
    };
    const dbPayload = {
      id: 'default',
      brand_title: nextConfig.brand_title,
      brand_subtitle: nextConfig.brand_subtitle,
      welcome_title: nextConfig.welcome_title,
      welcome_subtitle: nextConfig.welcome_subtitle,
      hidden_menus: nextConfig.hidden_menus || [],
      custom_labels: nextConfig.custom_labels || {},
      dashboard_config: mergedDash,
      updated_at: new Date().toISOString()
    };

    const { error: saveError } = await supabase
      .from('site_settings')
      .upsert(dbPayload, { onConflict: 'id' });
    if (saveError) {
      setError(saveError.message);
      return;
    }
    setSiteConfig({
      ...dbPayload,
      menu_order: orderedMenus
    });
    setSavedNotice('설정이 저장되었습니다.');
  };

  const resolveParticipantName = (record) => {
    if (record?.participant_id) {
      const found = rows.participants.find((p) => p.id === record.participant_id);
      if (found?.name) return found.name;
    }
    if (record?.participant_name) return record.participant_name;
    if (record?.memo) {
      const trimmed = String(record.memo).trim();
      if (trimmed.startsWith('{')) {
        try {
          const parsed = JSON.parse(trimmed);
          if (parsed.participant_name) return parsed.participant_name;
        } catch (_) {}
      }
    }
    if (record?.next_action) {
      const trimmed = String(record.next_action).trim();
      if (trimmed.startsWith('{')) {
        try {
          const parsed = JSON.parse(trimmed);
          if (parsed.participant_name) return parsed.participant_name;
        } catch (_) {}
      }
    }
    return '참여자 정보 없음';
  };

  // 사후연계 DB에서 입력된 [사후연계 프로그램] 목록을 가져와 사후관리와 연동
  const getLinkedProgramsForParticipant = (participantName, fallbackProg = '') => {
    const cleanName = String(participantName || '').trim().toLowerCase();
    if (cleanName) {
      const match = (rows.consultations || []).find((c) => {
        const m = parseLinkageMeta(c);
        const cName = String(m.participant_name || resolveParticipantName(c) || '')
          .trim()
          .toLowerCase();
        return cName === cleanName;
      });
      if (match) {
        return parseLinkageMeta(match).programs;
      }
    }
    return parseProgramsList(fallbackProg);
  };

  const getLinkedProgramForParticipant = (participantName, fallbackProg = '') => {
    return formatProgramsDisplay(getLinkedProgramsForParticipant(participantName, fallbackProg));
  };

  const applyParticipantAutoFill = (rawName, baseForm) => {
    const matched = findParticipantRecord(rawName);
    if (!matched) {
      return {
        ...baseForm,
        participant_name: rawName,
        participant_id: null
      };
    }
    const pMeta = parseParticipantMeta(matched);
    return {
      ...baseForm,
      participant_name: matched.name,
      participant_id: matched.id,
      cohort: matched.cohort || baseForm.cohort || '1기',
      program_type: pMeta.program_type || '단기'
    };
  };

  const openNew = () => {
    const targetTable = tableByPage[page] || 'schedules';
    setEditing(null);
    setShowNameSuggestions(false);

    if (targetTable === 'schedules') {
      setForm({
        ...emptyForms.schedules,
        category: SCHEDULE_CATEGORIES[0],
        timeEnabled: true,
        startDate: today,
        startTime: '09:00',
        endDate: today,
        endTime: '10:00',
        managers: []
      });
    } else if (targetTable === 'managers') {
      setForm({
        ...emptyForms.managers,
        role: '매니저'
      });
    } else if (targetTable === 'consultations') {
      setForm({
        ...emptyForms.consultations,
        cohort: '1기',
        program_type: '단기',
        programs: [],
        program: LINKAGE_PROGRAM_NONE,
        customProgram: '',
        doc_status: '서류 제출전',
        completed: false,
        note: ''
      });
    } else if (targetTable === 'followups') {
      setForm({
        ...emptyForms.followups,
        cohort: '1기',
        program_type: '단기',
        programs: [],
        program: LINKAGE_PROGRAM_NONE,
        round1_date: '',
        round2_date: '',
        round3_date: '',
        note: ''
      });
    } else if (targetTable === 'participants') {
      setForm({
        ...emptyForms.participants,
        year: today.slice(0, 4),
        cohort: '1기',
        program_type: '단기',
        status: '참여중',
        memo: ''
      });
    } else {
      setForm({ ...(emptyForms[targetTable] || {}) });
    }
    setModal(true);
  };

  const openNewOnDate = (dateStr) => {
    const safeDate = /^\d{4}-\d{2}-\d{2}$/.test(dateStr) ? dateStr : today;
    setPage('schedules');
    resetRowSelection();
    setEditing(null);
    setForm({
      ...emptyForms.schedules,
      category: SCHEDULE_CATEGORIES[0],
      timeEnabled: true,
      startDate: safeDate,
      startTime: '09:00',
      endDate: safeDate,
      endTime: '10:00',
      managers: []
    });
    setModal(true);
  };

  const openEdit = (r, explicitPage = null) => {
    const activePage = explicitPage || page;
    const targetTable = tableByPage[activePage] || 'schedules';
    setEditing(r.id);
    setShowNameSuggestions(false);

    if (targetTable === 'schedules') {
      const range = parseRangeFromSchedule(r);
      const safeCategory = SCHEDULE_CATEGORIES.includes(r.category) ? r.category : SCHEDULE_CATEGORIES[0];
      setForm({
        ...emptyForms.schedules,
        ...r,
        category: safeCategory,
        timeEnabled: range.timeEnabled,
        startDate: range.startDate,
        startTime: range.startTime,
        endDate: range.endDate,
        endTime: range.endTime,
        managers: extractScheduleManagers(r)
      });
    } else if (targetTable === 'managers') {
      const safeRole = MANAGER_ROLES.includes(r.role) ? r.role : '매니저';
      setForm({
        ...emptyForms.managers,
        ...r,
        role: safeRole
      });
    } else if (targetTable === 'consultations') {
      const meta = parseLinkageMeta(r);
      const pName = meta.participant_name || resolveParticipantName(r);
      const customOnes = meta.programs.filter((p) => !LINKAGE_SELECTABLE_PROGRAMS.includes(p));
      setForm({
        ...emptyForms.consultations,
        ...r,
        participant_name: pName,
        cohort: getParticipantCohortForName(pName, meta.cohort || '1기'),
        program_type: getParticipantTypeForName(pName, meta.program_type),
        programs: meta.programs,
        program: meta.program,
        customProgram: customOnes.join(', '),
        doc_status: meta.doc_status,
        completed: meta.completed,
        note: meta.note
      });
    } else if (targetTable === 'followups') {
      const fu = parseFollowupDates(r);
      const pName = fu.participant_name || resolveParticipantName(r);
      const syncedProgs = getLinkedProgramsForParticipant(pName, fu.programs);
      setForm({
        ...emptyForms.followups,
        ...r,
        participant_name: pName,
        cohort: getParticipantCohortForName(pName, fu.cohort || '1기'),
        program_type: getParticipantTypeForName(pName, fu.program_type),
        programs: syncedProgs,
        program: formatProgramsDisplay(syncedProgs),
        round1_date: fu.round1_date,
        round2_date: fu.round2_date,
        round3_date: fu.round3_date,
        note: fu.note
      });
    } else if (targetTable === 'participants') {
      const pMeta = parseParticipantMeta(r);
      setForm({
        ...emptyForms.participants,
        ...r,
        year: pMeta.year,
        cohort: r.cohort || '1기',
        program_type: pMeta.program_type,
        status: normalizeParticipantStatus(r.status || '참여중'),
        memo: pMeta.note
      });
    } else {
      setForm({ ...r });
    }
    setModal(true);
  };

  const buildLinkagePayload = (srcForm, actorName, ownerId = currentUserId) => {
    const baseList = parseProgramsList(
      srcForm.programs !== undefined ? srcForm.programs : srcForm.program
    );
    const extraCustom = parseProgramsList(srcForm.customProgram || '');
    const mergedPrograms = Array.from(new Set([...baseList, ...extraCustom]));
    const chosenProgram = formatProgramsDisplay(mergedPrograms);

    const docStatus = LINKAGE_DOC_STATUSES.includes(srcForm.doc_status)
      ? srcForm.doc_status
      : '서류 제출전';

    const completed = Boolean(srcForm.completed);
    const participantName = String(srcForm.participant_name || '').trim();
    const matchedParticipant = findParticipantRecord(participantName);
    const cohort = matchedParticipant?.cohort
      ? String(matchedParticipant.cohort).trim()
      : String(srcForm.cohort || '1기').trim();
    const program_type = matchedParticipant
      ? parseParticipantMeta(matchedParticipant).program_type
      : PARTICIPANT_TYPE_OPTIONS.includes(srcForm.program_type)
      ? srcForm.program_type
      : '단기';
    const note = String(srcForm.note || '').trim();

    const metaJson = JSON.stringify({
      participant_name: participantName,
      cohort,
      program_type,
      programs: mergedPrograms,
      program: chosenProgram,
      doc_status: docStatus,
      completed,
      note
    });

    const base = {
      participant_id: matchedParticipant?.id || srcForm.participant_id || null,
      consulted_at: srcForm.consulted_at || today,
      manager: srcForm.manager || actorName || '담당자',
      category: chosenProgram,
      content: note,
      next_action: metaJson
    };

    if (ownerId) {
      base.user_id = srcForm.user_id || ownerId;
    }
    return base;
  };

  const buildFollowupPayload = (srcForm, actorName, ownerId = currentUserId) => {
    const participantName = String(srcForm.participant_name || '').trim();
    const matchedParticipant = findParticipantRecord(participantName);
    const cohort = matchedParticipant?.cohort
      ? String(matchedParticipant.cohort).trim()
      : String(srcForm.cohort || '1기').trim();
    const program_type = matchedParticipant
      ? parseParticipantMeta(matchedParticipant).program_type
      : PARTICIPANT_TYPE_OPTIONS.includes(srcForm.program_type)
      ? srcForm.program_type
      : '단기';
    const selectedPrograms = parseProgramsList(
      srcForm.programs !== undefined
        ? srcForm.programs
        : getLinkedProgramsForParticipant(participantName, srcForm.program)
    );
    const program = formatProgramsDisplay(selectedPrograms);
    const round1_date = normalizeDateInput(srcForm.round1_date || '');
    const round2_date = normalizeDateInput(srcForm.round2_date || '');
    const round3_date = normalizeDateInput(srcForm.round3_date || '');
    const note = String(srcForm.note || '').trim();

    const memoJson = JSON.stringify({
      participant_name: participantName,
      cohort,
      program_type,
      programs: selectedPrograms,
      program,
      round1_date,
      round2_date,
      round3_date,
      note
    });

    const latestDate = round3_date || round2_date || round1_date || srcForm.activity_date || today;

    const base = {
      participant_id: matchedParticipant?.id || srcForm.participant_id || null,
      activity_date: latestDate,
      activity_name: note || '사후관리',
      status: actorName || '참여',
      memo: memoJson
    };

    if (ownerId) {
      base.user_id = srcForm.user_id || ownerId;
    }
    return base;
  };

  const save = async (e) => {
    e.preventDefault();
    const table = tableByPage[page];
    if (!table || !supabase) return;

    if ((table === 'consultations' || table === 'followups') && !currentUserId) {
      setError('로그인 정보가 확인되지 않아 개인 데이터를 저장할 수 없습니다.');
      return;
    }

    const actorName = session?.user?.user_metadata?.full_name || '담당자';
    let payload = { ...form };
    delete payload.id;
    delete payload.created_at;
    delete payload.updated_at;

    if (table === 'schedules') {
      const startDate = payload.startDate || today;
      const endDate = payload.endDate || startDate;
      const timeEnabled = payload.timeEnabled !== false;

      if (!timeEnabled) {
        payload.start_at = startDate;
        payload.end_at = endDate < startDate ? startDate : endDate;
      } else {
        const startTime = snapToHalfHour(payload.startTime || '09:00');
        let endTime = snapToHalfHour(payload.endTime || addHalfHour(startTime));

        const startIsoLocal = `${startDate}T${startTime}`;
        let endIsoLocal = `${endDate}T${endTime}`;
        if (endIsoLocal < startIsoLocal) {
          endTime = addHalfHour(startTime);
          endIsoLocal = `${endDate}T${endTime}`;
        }

        payload.start_at = startIsoLocal;
        payload.end_at = endIsoLocal;
      }

      payload.category = SCHEDULE_CATEGORIES.includes(payload.category) ? payload.category : '프로그램';
      payload.expected_count =
        payload.expected_count !== undefined && payload.expected_count !== ''
          ? Number(payload.expected_count) || 0
          : 0;
      payload.managers = Array.isArray(payload.managers)
        ? payload.managers.map(stripRolePrefix).filter(Boolean)
        : [];

      delete payload.timeEnabled;
      delete payload.startDate;
      delete payload.startTime;
      delete payload.endDate;
      delete payload.endTime;
    } else if (table === 'participants') {
      const existingRow = editing ? (rows.participants || []).find((p) => p.id === editing) : null;
      payload = buildParticipantPayload(form, existingRow);
    } else if (table === 'managers') {
      payload.role = MANAGER_ROLES.includes(payload.role) ? payload.role : '매니저';
      delete payload.phone;
    } else if (table === 'consultations') {
      payload = buildLinkagePayload(form, actorName, currentUserId);
    } else if (table === 'followups') {
      payload = buildFollowupPayload(form, actorName, currentUserId);
    }

    if (editing) {
      let upQuery = supabase.from(table).update(payload).eq('id', editing);
      if ((table === 'consultations' || table === 'followups') && currentUserId) {
        upQuery = upQuery.eq('user_id', currentUserId);
      }
      const { error: upError } = await upQuery;
      if (upError) {
        setError(upError.message);
        return;
      }
    } else {
      const { error: insError } = await supabase.from(table).insert(payload);
      if (insError) {
        setError(insError.message);
        return;
      }
    }
    setModal(false);
    await load(currentUserId);
  };

  // [참여자 관리] 셀 직접 수정 핸들러
  const updateParticipantRowInline = async (row, patchFields) => {
    if (!supabase || !row?.id) return;
    const currentMeta = parseParticipantMeta(row);
    const mergedForm = {
      name: patchFields.name !== undefined ? patchFields.name : row.name,
      cohort: patchFields.cohort !== undefined ? patchFields.cohort : row.cohort,
      program_type:
        patchFields.program_type !== undefined
          ? patchFields.program_type
          : currentMeta.program_type,
      status:
        patchFields.status !== undefined
          ? normalizeParticipantStatus(patchFields.status)
          : normalizeParticipantStatus(row.status),
      year: patchFields.year !== undefined ? patchFields.year : currentMeta.year,
      memo: patchFields.memo !== undefined ? patchFields.memo : currentMeta.note
    };
    const updatedPayload = buildParticipantPayload(mergedForm, row);
    const { error: upErr } = await supabase
      .from('participants')
      .update(updatedPayload)
      .eq('id', row.id);
    if (upErr) {
      setError(upErr.message);
      return;
    }
    await load(currentUserId);
  };

  // [출결 관리] 셀 직접 수정 핸들러
  const updateAttendanceRowInline = async (row, patchFields) => {
    if (!supabase || !row?.id) return;
    const updatedPayload = {
      attend_date: patchFields.attend_date !== undefined ? patchFields.attend_date : row.attend_date,
      participant_id:
        patchFields.participant_id !== undefined ? patchFields.participant_id : row.participant_id,
      status: patchFields.status !== undefined ? patchFields.status : row.status,
      memo: patchFields.memo !== undefined ? patchFields.memo : row.memo
    };
    const { error: upErr } = await supabase
      .from('attendance')
      .update(updatedPayload)
      .eq('id', row.id);
    if (upErr) {
      setError(upErr.message);
      return;
    }
    await load(currentUserId);
  };

  // [사후연계] 셀 직접 수정 핸들러 (기수, 유형, 사후연계 프로그램 다중선택, 서류 제출 상태, 특이사항, 완료)
  const updateLinkageRowInline = async (row, patchMeta) => {
    if (!supabase || !row?.id) return;
    const currentMeta = parseLinkageMeta(row);
    const nextPrograms =
      patchMeta.programs !== undefined
        ? parseProgramsList(patchMeta.programs)
        : patchMeta.program !== undefined
        ? parseProgramsList(patchMeta.program)
        : currentMeta.programs;
    const nextProgramDisplay = formatProgramsDisplay(nextPrograms);
    const nextMeta = {
      ...currentMeta,
      ...patchMeta,
      programs: nextPrograms,
      program: nextProgramDisplay
    };
    const updatedPayload = {
      category: nextProgramDisplay,
      content: nextMeta.note,
      next_action: JSON.stringify(nextMeta)
    };
    let q = supabase.from('consultations').update(updatedPayload).eq('id', row.id);
    if (currentUserId) q = q.eq('user_id', currentUserId);
    const { error: upErr } = await q;
    if (upErr) {
      setError(upErr.message);
      return;
    }
    await load(currentUserId);
  };

  // [사후관리] 셀 직접 수정 핸들러 (기수, 유형, 사후연계 프로그램 다중선택, 1차/2차/3차 일자)
  const updateFollowupRowInline = async (row, patchMeta) => {
    if (!supabase || !row?.id) return;
    const currentMeta = parseFollowupDates(row);
    const pName = currentMeta.participant_name || resolveParticipantName(row);
    const basePrograms =
      currentMeta.programs.length > 0
        ? currentMeta.programs
        : getLinkedProgramsForParticipant(pName, currentMeta.program);

    const nextPrograms =
      patchMeta.programs !== undefined
        ? parseProgramsList(patchMeta.programs)
        : patchMeta.program !== undefined
        ? parseProgramsList(patchMeta.program)
        : basePrograms;
    const nextProgramDisplay = formatProgramsDisplay(nextPrograms);

    const nextMeta = {
      ...currentMeta,
      ...patchMeta,
      programs: nextPrograms,
      program: nextProgramDisplay
    };
    const latestDate =
      nextMeta.round3_date || nextMeta.round2_date || nextMeta.round1_date || row.activity_date || today;
    const updatedPayload = {
      activity_date: latestDate,
      activity_name: nextMeta.note || '사후관리',
      memo: JSON.stringify(nextMeta)
    };
    let q = supabase.from('followups').update(updatedPayload).eq('id', row.id);
    if (currentUserId) q = q.eq('user_id', currentUserId);
    const { error: upErr } = await q;
    if (upErr) {
      setError(upErr.message);
      return;
    }
    await load(currentUserId);
  };

  const remove = async (id) => {
    if (!id || !supabase) return;
    const table = tableByPage[page];
    if (!table) return;
    if (!confirm('이 항목을 삭제할까요?')) return;
    let delQuery = supabase.from(table).delete().eq('id', id);
    if ((table === 'consultations' || table === 'followups') && currentUserId) {
      delQuery = delQuery.eq('user_id', currentUserId);
    }
    const { error: delError } = await delQuery;
    if (delError) {
      setError(delError.message);
      return;
    }
    setModal(false);
    setSelectedIds((prev) => prev.filter((itemId) => itemId !== id));
    await load(currentUserId);
  };

  const toggleSelectMode = () => {
    setSelectMode((prev) => {
      if (prev) setSelectedIds([]);
      return !prev;
    });
  };

  const toggleSelectId = (id) => {
    setSelectedIds((prev) =>
      prev.includes(id) ? prev.filter((item) => item !== id) : [...prev, id]
    );
  };

  const toggleSelectAllRows = (list) => {
    const ids = (list || []).map((item) => item.id).filter(Boolean);
    const allChecked = ids.length > 0 && ids.every((id) => selectedIds.includes(id));
    setSelectedIds(allChecked ? [] : ids);
  };

  // [사후연계] DB 일괄 연동 시 [사후연계 프로그램]은 [없음]으로 추가
  const handleBulkSyncLinkageFromParticipants = async () => {
    if (!supabase || !currentUserId) {
      setError('로그인 정보가 확인되지 않아 일괄 연동을 진행할 수 없습니다.');
      return;
    }
    const participantsList = rows.participants || [];
    if (!participantsList.length) {
      setError('참여자 관리에 등록된 참여자가 없습니다.');
      return;
    }

    const existingNames = new Set(
      (rows.consultations || []).map((c) =>
        String(parseLinkageMeta(c).participant_name || resolveParticipantName(c) || '')
          .trim()
          .toLowerCase()
      )
    );

    const actorName = session?.user?.user_metadata?.full_name || '담당자';
    const toInsert = participantsList
      .filter((p) => {
        const cleanName = String(p.name || '').trim().toLowerCase();
        return cleanName && !existingNames.has(cleanName);
      })
      .map((p) => {
        const pMeta = parseParticipantMeta(p);
        return buildLinkagePayload(
          {
            participant_id: p.id,
            participant_name: p.name,
            cohort: p.cohort || '1기',
            program_type: pMeta.program_type || '단기',
            programs: [],
            program: LINKAGE_PROGRAM_NONE,
            doc_status: '서류 제출전',
            completed: false,
            note: ''
          },
          actorName,
          currentUserId
        );
      });

    if (!toInsert.length) {
      setError('새로 등록할 참여자가 없습니다. (이미 모두 사후연계에 등록되어 있습니다.)');
      return;
    }

    const { error: insErr } = await supabase.from('consultations').insert(toInsert);
    if (insErr) {
      setError(insErr.message);
      return;
    }
    setError('');
    await load(currentUserId);
  };

  // [사후관리] DB 일괄 연동 시 [사후연계]에 입력된 [사후연계 프로그램]까지 한번에 연동
  const handleBulkSyncFollowupFromParticipants = async () => {
    if (!supabase || !currentUserId) {
      setError('로그인 정보가 확인되지 않아 일괄 연동을 진행할 수 없습니다.');
      return;
    }
    const participantsList = rows.participants || [];
    if (!participantsList.length) {
      setError('참여자 관리에 등록된 참여자가 없습니다.');
      return;
    }

    const linkageProgramsByName = new Map();
    (rows.consultations || []).forEach((c) => {
      const m = parseLinkageMeta(c);
      const cleanName = String(m.participant_name || resolveParticipantName(c) || '')
        .trim()
        .toLowerCase();
      if (cleanName) {
        linkageProgramsByName.set(cleanName, m.programs);
      }
    });

    const existingFollowupByName = new Map();
    (rows.followups || []).forEach((f) => {
      const fu = parseFollowupDates(f);
      const cleanName = String(fu.participant_name || resolveParticipantName(f) || '')
        .trim()
        .toLowerCase();
      if (cleanName) {
        existingFollowupByName.set(cleanName, { row: f, meta: fu });
      }
    });

    const actorName = session?.user?.user_metadata?.full_name || '담당자';
    const toInsert = [];
    const toUpdate = [];

    participantsList.forEach((p) => {
      const cleanName = String(p.name || '').trim().toLowerCase();
      if (!cleanName) return;
      const pMeta = parseParticipantMeta(p);
      const syncedProgs = linkageProgramsByName.get(cleanName) || [];
      const syncedProgDisplay = formatProgramsDisplay(syncedProgs);

      const existing = existingFollowupByName.get(cleanName);
      if (existing) {
        if (formatProgramsDisplay(existing.meta.programs) !== syncedProgDisplay) {
          toUpdate.push({
            id: existing.row.id,
            payload: buildFollowupPayload(
              {
                ...existing.row,
                participant_id: p.id,
                participant_name: p.name,
                cohort: p.cohort || existing.meta.cohort || '1기',
                program_type: pMeta.program_type || existing.meta.program_type || '단기',
                programs: syncedProgs,
                program: syncedProgDisplay,
                round1_date: existing.meta.round1_date,
                round2_date: existing.meta.round2_date,
                round3_date: existing.meta.round3_date,
                note: existing.meta.note
              },
              actorName,
              currentUserId
            )
          });
        }
      } else {
        toInsert.push(
          buildFollowupPayload(
            {
              participant_id: p.id,
              participant_name: p.name,
              cohort: p.cohort || '1기',
              program_type: pMeta.program_type || '단기',
              programs: syncedProgs,
              program: syncedProgDisplay,
              round1_date: '',
              round2_date: '',
              round3_date: '',
              note: ''
            },
            actorName,
            currentUserId
          )
        );
      }
    });

    if (!toInsert.length && !toUpdate.length) {
      setError('새로 연동할 사후관리 데이터가 없습니다.');
      return;
    }

    if (toInsert.length) {
      const { error: insErr } = await supabase.from('followups').insert(toInsert);
      if (insErr) {
        setError(insErr.message);
        return;
      }
    }

    for (const item of toUpdate) {
      const { error: upErr } = await supabase
        .from('followups')
        .update(item.payload)
        .eq('id', item.id)
        .eq('user_id', currentUserId);
      if (upErr) {
        setError(upErr.message);
        return;
      }
    }

    setError('');
    await load(currentUserId);
  };

  const handleBulkDeleteRows = async () => {
    if (!supabase || !selectedIds.length) return;
    const table = tableByPage[page];
    if (!table) return;
    if (!confirm(`선택한 ${selectedIds.length}건을 삭제할까요?`)) return;
    let delQuery = supabase.from(table).delete().in('id', selectedIds);
    if ((table === 'consultations' || table === 'followups') && currentUserId) {
      delQuery = delQuery.eq('user_id', currentUserId);
    }
    const { error: delErr } = await delQuery;
    if (delErr) {
      setError(delErr.message);
      return;
    }
    resetRowSelection();
    await load(currentUserId);
  };

  const toggleFormManager = (managerName) => {
    const cleanName = stripRolePrefix(managerName);
    const current = Array.isArray(form.managers) ? form.managers.map(stripRolePrefix) : [];
    const exists = current.includes(cleanName);
    const next = exists ? current.filter((m) => m !== cleanName) : [...current, cleanName];
    setForm({ ...form, managers: next });
  };

  const toggleFormLinkageProgram = (progName) => {
    const currentList = parseProgramsList(form.programs);
    const exists = currentList.includes(progName);
    const nextList = exists
      ? currentList.filter((item) => item !== progName)
      : [...currentList, progName];
    setForm({
      ...form,
      programs: nextList,
      program: formatProgramsDisplay(nextList)
    });
  };

  // 열 일괄 정렬 핸들러 (우선순위 기반)
  const handleParticipantSort = (key) => {
    setParticipantBatchSortActive(false);
    setParticipantSort((prev) => {
      if (prev.key === key) {
        return { key, direction: prev.direction === 'asc' ? 'desc' : 'asc' };
      }
      return { key, direction: 'asc' };
    });
  };

  const applyParticipantBatchRules = (nextRules) => {
    setParticipantBatchRules(nextRules);
    const hasValid = (nextRules || []).some((r) => r && r.key && r.direction && r.direction !== 'none');
    setParticipantBatchSortActive(hasValid);
  };

  const handleLinkageSort = (key) => {
    setLinkageBatchSortActive(false);
    setLinkageSort((prev) => {
      if (prev.key === key) {
        return { key, direction: prev.direction === 'asc' ? 'desc' : 'asc' };
      }
      return { key, direction: 'asc' };
    });
  };

  const applyLinkageBatchRules = (nextRules) => {
    setLinkageBatchRules(nextRules);
    const hasValid = (nextRules || []).some((r) => r && r.key && r.direction && r.direction !== 'none');
    setLinkageBatchSortActive(hasValid);
  };

  const handleFollowupSort = (key) => {
    setFollowupBatchSortActive(false);
    setFollowupSort((prev) => {
      if (prev.key === key) {
        return { key, direction: prev.direction === 'asc' ? 'desc' : 'asc' };
      }
      return { key, direction: 'asc' };
    });
  };

  const applyFollowupBatchRules = (nextRules) => {
    setFollowupBatchRules(nextRules);
    const hasValid = (nextRules || []).some((r) => r && r.key && r.direction && r.direction !== 'none');
    setFollowupBatchSortActive(hasValid);
  };

  const handleManagerSort = (key) => {
    setManagerBatchSortActive(false);
    setManagerSort((prev) => {
      if (prev.key === key) {
        return { key, direction: prev.direction === 'asc' ? 'desc' : 'asc' };
      }
      return { key, direction: 'asc' };
    });
  };

  const applyManagerBatchRules = (nextRules) => {
    setManagerBatchRules(nextRules);
    const hasValid = (nextRules || []).some((r) => r && r.key && r.direction && r.direction !== 'none');
    setManagerBatchSortActive(hasValid);
  };

  const participantName = (id) => rows.participants.find((p) => p.id === id)?.name || '참여자 정보 없음';

  const getMenuLabel = (id, defaultLabel) => siteConfig.custom_labels?.[id]?.trim() || defaultLabel;

  const orderedNav = useMemo(() => {
    const order = normalizeMenuOrder(siteConfig.menu_order);
    const navMap = Object.fromEntries(nav.map((item) => [item[0], item]));
    const sortedMain = order.map((id) => navMap[id]).filter(Boolean);
    return [...sortedMain, navMap.settings];
  }, [siteConfig.menu_order]);

  const visibleNav = useMemo(
    () => orderedNav.filter(([id]) => id === 'settings' || !siteConfig.hidden_menus?.includes(id)),
    [orderedNav, siteConfig.hidden_menus]
  );

  useEffect(() => {
    if (page !== 'settings' && siteConfig.hidden_menus?.includes(page)) {
      setPage('dashboard');
    }
  }, [page, siteConfig.hidden_menus]);

  const groupedManagers = useMemo(() => {
    const list = rows.managers || [];
    const seniors = list
      .filter((m) => m.role === '선임 매니저')
      .sort((a, b) => String(a.name || '').localeCompare(String(b.name || ''), 'ko'));
    const juniors = list
      .filter((m) => m.role !== '선임 매니저')
      .sort((a, b) => String(a.name || '').localeCompare(String(b.name || ''), 'ko'));
    return { seniors, juniors };
  }, [rows.managers]);

  const suggestedParticipants = useMemo(() => {
    const typed = String(form.participant_name || '').trim().toLowerCase();
    const list = rows.participants || [];
    if (!typed) return list.slice(0, 8);
    return list.filter(
      (p) =>
        String(p.name || '').toLowerCase().includes(typed) ||
        String(p.cohort || '').toLowerCase().includes(typed)
    );
  }, [rows.participants, form.participant_name]);

  const filtered = useMemo(() => {
    const data = rows[tableByPage[page]] || [];
    const searched = !query
      ? data
      : data.filter((r) => {
          const meta = parseLinkageMeta(r);
          const fu = parseFollowupDates(r);
          const lName = meta.participant_name || participantName(r.participant_id);
          const lType = getParticipantTypeForName(lName, meta.program_type);
          const fName = fu.participant_name || participantName(r.participant_id);
          const fType = getParticipantTypeForName(fName, fu.program_type);
          const fuProg =
            fu.programs.length > 0
              ? formatProgramsDisplay(fu.programs)
              : getLinkedProgramForParticipant(fName, fu.program);
          const pMeta = parseParticipantMeta(r);
          const normStatus = normalizeParticipantStatus(r.status);
          return (
            JSON.stringify(r).toLowerCase().includes(query.toLowerCase()) ||
            participantName(r.participant_id).includes(query) ||
            lName.includes(query) ||
            lType.includes(query) ||
            meta.program.includes(query) ||
            fName.includes(query) ||
            fType.includes(query) ||
            fuProg.includes(query) ||
            pMeta.year.includes(query) ||
            pMeta.program_type.includes(query) ||
            normStatus.includes(query) ||
            pMeta.note.includes(query)
          );
        });

    if (page === 'participants') {
      if (participantBatchSortActive && participantBatchRules.length > 0) {
        return [...searched].sort((a, b) => {
          for (const rule of participantBatchRules) {
            const colKey = rule?.key;
            const mode = rule?.direction;
            if (!colKey || !mode || mode === 'none') continue;
            const mA = parseParticipantMeta(a);
            const mB = parseParticipantMeta(b);
            let diff = 0;
            if (colKey === 'name') {
              diff = String(a?.name || '').trim().localeCompare(String(b?.name || '').trim(), 'ko', {
                sensitivity: 'base'
              });
              if (mode === 'desc') diff = -diff;
            } else if (colKey === 'cohort') {
              const cA = String(a?.cohort || '').trim();
              const cB = String(b?.cohort || '').trim();
              const nA = extractCohortNumber(cA);
              const nB = extractCohortNumber(cB);
              diff = nA !== nB ? nA - nB : cA.localeCompare(cB, 'ko', { sensitivity: 'base' });
              if (mode === 'desc') diff = -diff;
            } else if (colKey === 'program_type') {
              const tA = String(mA.program_type || '').trim();
              const tB = String(mB.program_type || '').trim();
              const mapObj = mode === 'type_long_first' ? TYPE_ORDER_LONG_FIRST : TYPE_ORDER_SHORT_FIRST;
              const rA = mapObj[tA] ?? 99;
              const rB = mapObj[tB] ?? 99;
              diff = rA !== rB ? rA - rB : tA.localeCompare(tB, 'ko', { sensitivity: 'base' });
            } else if (colKey === 'status') {
              diff = normalizeParticipantStatus(a?.status).localeCompare(
                normalizeParticipantStatus(b?.status),
                'ko',
                { sensitivity: 'base' }
              );
              if (mode === 'desc') diff = -diff;
            } else if (colKey === 'year') {
              diff = Number(mA.year || 0) - Number(mB.year || 0);
              if (mode === 'desc') diff = -diff;
            }
            if (diff !== 0) return diff;
          }
          return 0;
        });
      }

      const { key, direction } = participantSort;
      const factor = direction === 'asc' ? 1 : -1;
      const getVal = (item) => {
        const m = parseParticipantMeta(item);
        if (key === 'name') return String(item?.name || '').trim();
        if (key === 'year') return String(m.year || '').trim();
        if (key === 'cohort') return String(item?.cohort || '').trim();
        if (key === 'program_type') return String(m.program_type || '').trim();
        if (key === 'status') return normalizeParticipantStatus(item?.status);
        return '';
      };
      return [...searched].sort((a, b) => {
        if (key === 'cohort') {
          const cA = String(a?.cohort || '').trim();
          const cB = String(b?.cohort || '').trim();
          const nA = extractCohortNumber(cA);
          const nB = extractCohortNumber(cB);
          const cmp = nA !== nB ? nA - nB : cA.localeCompare(cB, 'ko', { sensitivity: 'base' });
          return cmp * factor;
        }
        return (
          String(getVal(a)).localeCompare(String(getVal(b)), 'ko', {
            numeric: key === 'year',
            sensitivity: 'base'
          }) * factor
        );
      });
    }

    if (page === 'managers') {
      if (managerBatchSortActive && managerBatchRules.length > 0) {
        return [...searched].sort((a, b) => {
          for (const rule of managerBatchRules) {
            const colKey = rule?.key;
            const mode = rule?.direction;
            if (!colKey || !mode || mode === 'none') continue;
            const vA = String(a?.[colKey] ?? '').trim();
            const vB = String(b?.[colKey] ?? '').trim();
            let diff = vA.localeCompare(vB, 'ko', { sensitivity: 'base' });
            if (mode === 'desc') diff = -diff;
            if (diff !== 0) return diff;
          }
          return 0;
        });
      }

      const { key, direction } = managerSort;
      const factor = direction === 'asc' ? 1 : -1;
      return [...searched].sort((a, b) => {
        const valA = String(a?.[key] ?? '').trim();
        const valB = String(b?.[key] ?? '').trim();
        return valA.localeCompare(valB, 'ko', { sensitivity: 'base' }) * factor;
      });
    }

    if (page === 'consultations') {
      if (linkageBatchSortActive && linkageBatchRules.length > 0) {
        return [...searched].sort((a, b) => {
          for (const rule of linkageBatchRules) {
            const colKey = rule?.key;
            const mode = rule?.direction;
            if (!colKey || !mode || mode === 'none') continue;
            const mA = parseLinkageMeta(a);
            const mB = parseLinkageMeta(b);
            const nA = mA.participant_name || participantName(a.participant_id);
            const nB = mB.participant_name || participantName(b.participant_id);
            const tA = getParticipantTypeForName(nA, mA.program_type);
            const tB = getParticipantTypeForName(nB, mB.program_type);
            let diff = 0;
            if (colKey === 'name') {
              diff = nA.localeCompare(nB, 'ko', { sensitivity: 'base' });
              if (mode === 'desc') diff = -diff;
            } else if (colKey === 'cohort') {
              const numA = extractCohortNumber(mA.cohort);
              const numB = extractCohortNumber(mB.cohort);
              diff = numA !== numB ? numA - numB : mA.cohort.localeCompare(mB.cohort, 'ko', { sensitivity: 'base' });
              if (mode === 'desc') diff = -diff;
            } else if (colKey === 'program_type') {
              const mapObj = mode === 'type_long_first' ? TYPE_ORDER_LONG_FIRST : TYPE_ORDER_SHORT_FIRST;
              const rA = mapObj[tA] ?? 99;
              const rB = mapObj[tB] ?? 99;
              diff = rA !== rB ? rA - rB : tA.localeCompare(tB, 'ko', { sensitivity: 'base' });
            } else if (colKey === 'program') {
              diff = String(mA.program || '').localeCompare(String(mB.program || ''), 'ko', { sensitivity: 'base' });
              if (mode === 'desc') diff = -diff;
            } else if (colKey === 'doc_status') {
              diff = String(mA.doc_status || '').localeCompare(String(mB.doc_status || ''), 'ko', { sensitivity: 'base' });
              if (mode === 'desc') diff = -diff;
            } else if (colKey === 'completed') {
              diff = Number(Boolean(mA.completed)) - Number(Boolean(mB.completed));
              if (mode === 'desc') diff = -diff;
            }
            if (diff !== 0) return diff;
          }
          return 0;
        });
      }

      const { key, direction } = linkageSort;
      const factor = direction === 'asc' ? 1 : -1;
      const getVal = (item) => {
        const m = parseLinkageMeta(item);
        const pName = m.participant_name || participantName(item.participant_id);
        if (key === 'name') return pName;
        if (key === 'cohort') return m.cohort;
        if (key === 'program_type') return getParticipantTypeForName(pName, m.program_type);
        if (key === 'program') return m.program;
        if (key === 'doc_status') return m.doc_status;
        if (key === 'note') return m.note;
        if (key === 'completed') return m.completed ? '1' : '0';
        return '';
      };
      return [...searched].sort((a, b) => {
        if (key === 'cohort') {
          const mA = parseLinkageMeta(a);
          const mB = parseLinkageMeta(b);
          const numA = extractCohortNumber(mA.cohort);
          const numB = extractCohortNumber(mB.cohort);
          const cmp = numA !== numB ? numA - numB : mA.cohort.localeCompare(mB.cohort, 'ko', { sensitivity: 'base' });
          return cmp * factor;
        }
        return String(getVal(a)).localeCompare(String(getVal(b)), 'ko', { sensitivity: 'base' }) * factor;
      });
    }

    if (page === 'followups') {
      if (followupBatchSortActive && followupBatchRules.length > 0) {
        return [...searched].sort((a, b) => {
          for (const rule of followupBatchRules) {
            const colKey = rule?.key;
            const mode = rule?.direction;
            if (!colKey || !mode || mode === 'none') continue;
            const fA = parseFollowupDates(a);
            const fB = parseFollowupDates(b);
            const nA = fA.participant_name || participantName(a.participant_id);
            const nB = fB.participant_name || participantName(b.participant_id);
            const tA = getParticipantTypeForName(nA, fA.program_type);
            const tB = getParticipantTypeForName(nB, fB.program_type);
            const progA =
              fA.programs.length > 0
                ? formatProgramsDisplay(fA.programs)
                : getLinkedProgramForParticipant(nA, fA.program);
            const progB =
              fB.programs.length > 0
                ? formatProgramsDisplay(fB.programs)
                : getLinkedProgramForParticipant(nB, fB.program);
            let diff = 0;
            if (colKey === 'name') {
              diff = nA.localeCompare(nB, 'ko', { sensitivity: 'base' });
              if (mode === 'desc') diff = -diff;
            } else if (colKey === 'cohort') {
              const numA = extractCohortNumber(fA.cohort);
              const numB = extractCohortNumber(fB.cohort);
              diff = numA !== numB ? numA - numB : fA.cohort.localeCompare(fB.cohort, 'ko', { sensitivity: 'base' });
              if (mode === 'desc') diff = -diff;
            } else if (colKey === 'program_type') {
              const mapObj = mode === 'type_long_first' ? TYPE_ORDER_LONG_FIRST : TYPE_ORDER_SHORT_FIRST;
              const rA = mapObj[tA] ?? 99;
              const rB = mapObj[tB] ?? 99;
              diff = rA !== rB ? rA - rB : tA.localeCompare(tB, 'ko', { sensitivity: 'base' });
            } else if (colKey === 'program') {
              diff = String(progA || '').localeCompare(String(progB || ''), 'ko', { sensitivity: 'base' });
              if (mode === 'desc') diff = -diff;
            } else if (colKey === 'round1') {
              diff = String(fA.round1_date || '').localeCompare(String(fB.round1_date || ''));
              if (mode === 'desc') diff = -diff;
            } else if (colKey === 'round2') {
              diff = String(fA.round2_date || '').localeCompare(String(fB.round2_date || ''));
              if (mode === 'desc') diff = -diff;
            } else if (colKey === 'round3') {
              diff = String(fA.round3_date || '').localeCompare(String(fB.round3_date || ''));
              if (mode === 'desc') diff = -diff;
            }
            if (diff !== 0) return diff;
          }
          return 0;
        });
      }

      const { key, direction } = followupSort;
      const factor = direction === 'asc' ? 1 : -1;
      const getVal = (item) => {
        const f = parseFollowupDates(item);
        const nameVal = f.participant_name || participantName(item.participant_id);
        if (key === 'name') return nameVal;
        if (key === 'cohort') return f.cohort;
        if (key === 'program_type') return getParticipantTypeForName(nameVal, f.program_type);
        if (key === 'program') {
          return f.programs.length > 0
            ? formatProgramsDisplay(f.programs)
            : getLinkedProgramForParticipant(nameVal, f.program);
        }
        if (key === 'round1') return f.round1_date;
        if (key === 'round2') return f.round2_date;
        if (key === 'round3') return f.round3_date;
        if (key === 'note') return f.note;
        return '';
      };
      return [...searched].sort((a, b) => {
        if (key === 'cohort') {
          const fA = parseFollowupDates(a);
          const fB = parseFollowupDates(b);
          const numA = extractCohortNumber(fA.cohort);
          const numB = extractCohortNumber(fB.cohort);
          const cmp = numA !== numB ? numA - numB : fA.cohort.localeCompare(fB.cohort, 'ko', { sensitivity: 'base' });
          return cmp * factor;
        }
        return String(getVal(a)).localeCompare(String(getVal(b)), 'ko', { sensitivity: 'base' }) * factor;
      });
    }

    return searched;
  }, [
    rows,
    page,
    query,
    participantSort,
    participantBatchRules,
    participantBatchSortActive,
    managerSort,
    managerBatchRules,
    managerBatchSortActive,
    linkageSort,
    linkageBatchRules,
    linkageBatchSortActive,
    followupSort,
    followupBatchRules,
    followupBatchSortActive
  ]);

  if (!supabase) return <SetupScreen />;
  if (!authReady) return null;
  if (!session) {
    return <AuthScreen supabase={supabase} brandTitle={siteConfig.brand_title} />;
  }

  const currentUserName = session.user?.user_metadata?.full_name || '담당자';
  const currentUserRole = session.user?.user_metadata?.role || '매니저';

  const rawNavItem = nav.find((n) => n[0] === page);
  const pageTitle = rawNavItem ? getMenuLabel(rawNavItem[0], rawNavItem[1]) : '대시보드';

  const renderManagerPickButton = (m) => {
    const cleanName = stripRolePrefix(m.name);
    const selectedList = Array.isArray(form.managers) ? form.managers.map(stripRolePrefix) : [];
    const checked = selectedList.includes(cleanName);
    return (
      <button
        key={m.id || cleanName}
        type="button"
        className={'manager-pick-btn ' + (checked ? 'selected' : '')}
        onClick={() => toggleFormManager(cleanName)}
      >
        <span>{cleanName}</span>
      </button>
    );
  };

  const supportsBatchSortPage = ['participants', 'consultations', 'followups', 'managers'].includes(page);
  const supportsBatchDeletePage = ['participants', 'consultations', 'followups', 'managers'].includes(page);
  const registerButtonLabel =
    page === 'managers'
      ? '담당자 등록'
      : page === 'participants' || page === 'consultations' || page === 'followups'
      ? '참여자 등록'
      : '새로 등록';

  return (
    <div className="app-shell">
      <aside className={'sidebar ' + (mobileNav ? 'show' : '')}>
        <div className="brand">
          <div className="brand-mark small">청</div>
          <div>
            <b>{siteConfig.brand_title || '청도지 WORKSPACE'}</b>
            <small>{siteConfig.brand_subtitle || 'TEAM MANAGEMENT'}</small>
          </div>
          <button className="mobile-close" onClick={() => setMobileNav(false)}>
            <X />
          </button>
        </div>
        <div className="nav-caption">WORKSPACE</div>
        <nav>
          {visibleNav.map(([id, defaultLabel, Icon]) => (
            <button
              key={id}
              className={'nav-item ' + (page === id ? 'active' : '')}
              onClick={() => {
                setPage(id);
                setQuery('');
                setSavedNotice('');
                resetRowSelection();
                setMobileNav(false);
              }}
            >
              <Icon size={18} />
              <span>{getMenuLabel(id, defaultLabel)}</span>
              {id === 'schedules' && <span className="nav-dot" />}
            </button>
          ))}
        </nav>
        <div className="sidebar-bottom">
          <div className="user-chip">
            <div className="avatar">{currentUserName.slice(0, 1)}</div>
            <div className="user-info">
              <b>{currentUserName}</b>
              <small>{currentUserRole}</small>
            </div>
            <button
              type="button"
              className="icon-btn"
              onClick={handleLogout}
              title="로그아웃"
              style={{ marginLeft: 'auto' }}
            >
              <LogOut size={16} />
            </button>
          </div>
          <div className="version">CHEONGDOJI · 2026</div>
        </div>
      </aside>

      <main className="main">
        <header className="topbar">
          <button className="hamburger" onClick={() => setMobileNav(true)}>
            <Menu />
          </button>
          <div className="breadcrumb">
            {siteConfig.brand_title || '청도지 WORKSPACE'} <span>/</span> <b>{pageTitle}</b>
          </div>
          <div className="top-actions">
            <span className="live">
              <i /> 실시간 동기화
            </span>
            <button className="icon-btn" onClick={() => load(currentUserId)} title="새로고침">
              <RefreshCw size={17} />
            </button>
            <div className="avatar">{currentUserName.slice(0, 1)}</div>
          </div>
        </header>

        <div className="content">
          {error && (
            <div className="alert">
              <AlertCircle size={17} />
              <span>{error}</span>
              <button onClick={() => setError('')}>닫기</button>
            </div>
          )}

          {page === 'dashboard' ? (
            <Dashboard
              rows={rows}
              siteConfig={siteConfig}
              notice={savedNotice}
              onSaveSettings={saveSettings}
              onNavigate={setPage}
              onAddTodaySchedule={openNewOnDate}
            />
          ) : page === 'stats' ? (
            <Stats rows={rows} />
          ) : page === 'settings' ? (
            <SiteSettingsPage
              config={siteConfig}
              notice={savedNotice}
              onSave={saveSettings}
            />
          ) : page === 'schedules' ? (
            <CalendarPage
              rows={rows}
              month={month}
              setMonth={setMonth}
              onAdd={openNew}
              onAddOnDate={openNewOnDate}
              onEdit={(r) => {
                setPage('schedules');
                openEdit(r);
              }}
            />
          ) : page === 'participants' ? (
            <ParticipantManagementSection
              pageTitle={pageTitle}
              participants={rows.participants || []}
              consultations={rows.consultations || []}
              cohortOptions={cohortOptions}
              onOpenNew={openNew}
              onOpenEdit={(r) => openEdit(r, 'participants')}
              onDeleteRow={remove}
              onUpdateInline={updateParticipantRowInline}
              selectMode={selectMode}
              selectedIds={selectedIds}
              onToggleSelectMode={toggleSelectMode}
              onToggleSelectId={toggleSelectId}
              onToggleSelectAllRows={toggleSelectAllRows}
              onBulkDeleteRows={handleBulkDeleteRows}
            />
          ) : (
            <>
              <div className="page-heading">
                <div>
                  <p className="eyebrow">DATA MANAGEMENT</p>
                  <h1>{pageTitle}</h1>
                  <p className="muted">
                    {page === 'participants'
                      ? '연도·기수·유형별 참여자 정보와 참여 상태를 표에서 직접 눌러 수정하거나 관리합니다.'
                      : page === 'attendance'
                      ? '참여자별 출결 내역을 표에서 직접 눌러 수정하거나 확인합니다.'
                      : page === 'consultations'
                      ? '기수·유형·사후연계 프로그램(다중 선택)·서류 제출 상태·특이사항·완료 여부를 표에서 직접 눌러 수정합니다.'
                      : page === 'managers'
                      ? '선임 매니저와 매니저 명단을 등록하고 열 기준으로 정렬합니다.'
                      : '기수·유형·사후연계 프로그램(다중 선택) 및 1차·2차·3차 사후관리 일자를 표에서 직접 눌러 수정합니다.'}
                  </p>
                </div>

                <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
                  <button type="button" className="primary" onClick={openNew}>
                    <Plus size={17} /> {registerButtonLabel}
                  </button>

                  {page === 'consultations' && (
                    <button
                      type="button"
                      className="secondary"
                      onClick={handleBulkSyncLinkageFromParticipants}
                    >
                      참여자 DB 일괄 연동
                    </button>
                  )}

                  {page === 'followups' && (
                    <button
                      type="button"
                      className="secondary"
                      onClick={handleBulkSyncFollowupFromParticipants}
                    >
                      참여자 DB 일괄 연동
                    </button>
                  )}

                  {supportsBatchSortPage && (
                    <button
                      type="button"
                      className={batchSortOpen[page] ? 'primary' : 'secondary'}
                      onClick={() => {
                        const nextOpen = !batchSortOpen[page];
                        setBatchSortOpen((prev) => ({
                          ...prev,
                          [page]: nextOpen
                        }));
                      }}
                    >
                      <ArrowUpDown size={16} /> 열 일괄 정렬
                    </button>
                  )}

                  {supportsBatchDeletePage && (
                    <button
                      type="button"
                      className={selectMode ? 'danger' : 'secondary'}
                      onClick={toggleSelectMode}
                    >
                      <Trash2 size={16} /> {selectMode ? '선택 취소' : '삭제'}
                    </button>
                  )}

                  {supportsBatchDeletePage && selectMode && selectedIds.length > 0 && (
                    <button
                      type="button"
                      className="danger"
                      onClick={handleBulkDeleteRows}
                    >
                      <Trash2 size={16} /> 선택 {selectedIds.length}건 삭제
                    </button>
                  )}
                </div>
              </div>

              <div className="toolbar">
                <div className="search">
                  <Search size={17} />
                  <input
                    value={query}
                    onChange={(e) => setQuery(e.target.value)}
                    placeholder="이름, 연도, 기수, 유형, 상태 검색"
                  />
                </div>
                <span className="count" style={{ fontSize: '15px' }}>
                  총 <b>{filtered.length}</b>건
                </span>
              </div>

              {page === 'participants' && batchSortOpen.participants && (
                <PriorityBatchSortBar
                  columns={[
                    { key: 'name', label: '이름', type: 'default' },
                    { key: 'cohort', label: '기수', type: 'default' },
                    { key: 'program_type', label: '유형', type: 'program_type' },
                    { key: 'status', label: '상태', type: 'default' },
                    { key: 'year', label: '연도', type: 'default' }
                  ]}
                  rules={participantBatchRules}
                  active={participantBatchSortActive}
                  onChange={applyParticipantBatchRules}
                  onReset={() => {
                    setParticipantBatchRules([{ key: 'name', direction: 'asc' }]);
                    setParticipantBatchSortActive(false);
                  }}
                />
              )}

              {page === 'consultations' && batchSortOpen.consultations && (
                <PriorityBatchSortBar
                  columns={[
                    { key: 'name', label: '이름', type: 'default' },
                    { key: 'cohort', label: '기수', type: 'default' },
                    { key: 'program_type', label: '유형', type: 'program_type' },
                    { key: 'program', label: '사후연계 프로그램', type: 'default' },
                    { key: 'doc_status', label: '서류 제출 상태', type: 'default' },
                    { key: 'completed', label: '완료', type: 'completed' }
                  ]}
                  rules={linkageBatchRules}
                  active={linkageBatchSortActive}
                  onChange={applyLinkageBatchRules}
                  onReset={() => {
                    setLinkageBatchRules([{ key: 'name', direction: 'asc' }]);
                    setLinkageBatchSortActive(false);
                  }}
                />
              )}

              {page === 'followups' && batchSortOpen.followups && (
                <PriorityBatchSortBar
                  columns={[
                    { key: 'name', label: '이름', type: 'default' },
                    { key: 'cohort', label: '기수', type: 'default' },
                    { key: 'program_type', label: '유형', type: 'program_type' },
                    { key: 'program', label: '사후연계 프로그램', type: 'default' },
                    { key: 'round1', label: '사후관리 1차', type: 'default' },
                    { key: 'round2', label: '사후관리 2차', type: 'default' },
                    { key: 'round3', label: '사후관리 3차', type: 'default' }
                  ]}
                  rules={followupBatchRules}
                  active={followupBatchSortActive}
                  onChange={applyFollowupBatchRules}
                  onReset={() => {
                    setFollowupBatchRules([{ key: 'name', direction: 'asc' }]);
                    setFollowupBatchSortActive(false);
                  }}
                />
              )}

              {page === 'managers' && batchSortOpen.managers && (
                <PriorityBatchSortBar
                  columns={[
                    { key: 'name', label: '담당자명', type: 'default' },
                    { key: 'role', label: '담당역할', type: 'default' }
                  ]}
                  rules={managerBatchRules}
                  active={managerBatchSortActive}
                  onChange={applyManagerBatchRules}
                  onReset={() => {
                    setManagerBatchRules([{ key: 'name', direction: 'asc' }]);
                    setManagerBatchSortActive(false);
                  }}
                />
              )}

              <DataTable
                page={page}
                rows={filtered}
                allParticipants={rows.participants || []}
                cohortOptions={cohortOptions}
                participantName={participantName}
                getParticipantType={(nameVal, fallbackType) =>
                  getParticipantTypeForName(nameVal, fallbackType)
                }
                getLinkedProgram={(nameVal, fallbackProg) =>
                  getLinkedProgramForParticipant(nameVal, fallbackProg)
                }
                getLinkedPrograms={(nameVal, fallbackProg) =>
                  getLinkedProgramsForParticipant(nameVal, fallbackProg)
                }
                onEdit={openEdit}
                onDelete={remove}
                participantSort={participantSort}
                onSortParticipant={handleParticipantSort}
                onUpdateParticipantInline={updateParticipantRowInline}
                onUpdateAttendanceInline={updateAttendanceRowInline}
                selectMode={selectMode}
                selectedIds={selectedIds}
                onToggleSelectId={toggleSelectId}
                onToggleSelectAllRows={toggleSelectAllRows}
                managerSort={managerSort}
                onSortManager={handleManagerSort}
                linkageSort={linkageSort}
                onSortLinkage={handleLinkageSort}
                onUpdateLinkageInline={updateLinkageRowInline}
                onToggleLinkageCompleted={(row) => {
                  const m = parseLinkageMeta(row);
                  updateLinkageRowInline(row, { completed: !m.completed });
                }}
                onChangeLinkageDocStatus={(row, nextStatus) => {
                  updateLinkageRowInline(row, { doc_status: nextStatus });
                }}
                followupSort={followupSort}
                onSortFollowup={handleFollowupSort}
                onUpdateFollowupInline={updateFollowupRowInline}
                onChangeFollowupRound={(row, roundKey, nextDate) => {
                  updateFollowupRowInline(row, { [roundKey]: nextDate });
                }}
              />
            </>
          )}

          {loading && (
            <div className="loading">
              <RefreshCw className="spin" size={16} /> 데이터를 불러오는 중입니다.
            </div>
          )}
        </div>
      </main>

      {modal && (
        <div
          className="modal-backdrop"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setModal(false);
          }}
        >
          <div className="modal">
            <div className="modal-head">
              <div>
                <p className="eyebrow">{editing ? 'EDIT RECORD' : 'NEW RECORD'}</p>
                <h2>
                  {editing
                    ? '정보 수정'
                    : page === 'managers'
                    ? '담당자 등록'
                    : page === 'participants' || page === 'consultations' || page === 'followups'
                    ? '참여자 등록'
                    : titles[page] + ' 등록'}
                </h2>
              </div>
              <button className="icon-btn" onClick={() => setModal(false)}>
                <X />
              </button>
            </div>

            <form onSubmit={save}>
              {page === 'consultations' ? (
                <div className="form-grid">
                  <label className="wide" style={{ position: 'relative' }}>
                    이름 (참여자 관리 DB 자동 연동)
                    <input
                      type="text"
                      required
                      placeholder="참여자 이름 입력 또는 선택"
                      value={form.participant_name || ''}
                      onFocus={() => setShowNameSuggestions(true)}
                      onBlur={() => setTimeout(() => setShowNameSuggestions(false), 160)}
                      onChange={(e) => {
                        setForm(applyParticipantAutoFill(e.target.value, form));
                        setShowNameSuggestions(true);
                      }}
                    />
                    {showNameSuggestions && suggestedParticipants.length > 0 && (
                      <div className="name-suggestion-dropdown">
                        {suggestedParticipants.map((p) => {
                          const pMeta = parseParticipantMeta(p);
                          return (
                            <button
                              key={p.id}
                              type="button"
                              className="name-suggestion-item"
                              onMouseDown={() => {
                                setForm({
                                  ...form,
                                  participant_name: p.name,
                                  participant_id: p.id,
                                  cohort: p.cohort || form.cohort || '1기',
                                  program_type: pMeta.program_type || '단기'
                                });
                                setShowNameSuggestions(false);
                              }}
                            >
                              <b>{p.name}</b>
                              <small>
                                {p.cohort || '1기'} · {pMeta.program_type || '단기'}
                              </small>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </label>

                  <label>
                    기수
                    <select
                      value={form.cohort || '1기'}
                      onChange={(e) => setForm({ ...form, cohort: e.target.value })}
                    >
                      {cohortOptions.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label>
                    유형
                    <select
                      value={form.program_type || '단기'}
                      onChange={(e) => setForm({ ...form, program_type: e.target.value })}
                    >
                      {PARTICIPANT_TYPE_OPTIONS.map((tp) => (
                        <option key={tp} value={tp}>
                          {tp}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="wide">
                    사후연계 프로그램 (다중 선택 가능 · 미선택 시 없음)
                    <div
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: '8px',
                        marginTop: '6px',
                        padding: '10px',
                        border: '1px solid #cbd5e1',
                        borderRadius: '10px',
                        backgroundColor: '#f8fafc'
                      }}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setForm({
                            ...form,
                            programs: [],
                            program: LINKAGE_PROGRAM_NONE,
                            customProgram: ''
                          })
                        }
                        style={{
                          padding: '6px 12px',
                          borderRadius: '999px',
                          fontSize: '13px',
                          fontWeight: 600,
                          cursor: 'pointer',
                          border:
                            parseProgramsList(form.programs).length === 0 &&
                            !String(form.customProgram || '').trim()
                              ? '2px solid #334155'
                              : '1px solid #cbd5e1',
                          backgroundColor: '#DFE7EC',
                          color: '#334155'
                        }}
                      >
                        없음
                      </button>

                      {LINKAGE_SELECTABLE_PROGRAMS.map((prog) => {
                        const selected = parseProgramsList(form.programs).includes(prog);
                        const st = getProgramStyle(prog);
                        return (
                          <button
                            key={prog}
                            type="button"
                            onClick={() => toggleFormLinkageProgram(prog)}
                            style={{
                              padding: '6px 12px',
                              borderRadius: '999px',
                              fontSize: '13px',
                              fontWeight: selected ? 700 : 500,
                              cursor: 'pointer',
                              border: selected ? `2px solid ${st.text}` : `1px solid ${st.border}`,
                              backgroundColor: selected ? st.bg : '#ffffff',
                              color: st.text,
                              boxShadow: selected ? '0 1px 3px rgba(15, 23, 42, 0.12)' : 'none'
                            }}
                          >
                            {selected ? '✓ ' : '+ '}
                            {prog}
                          </button>
                        );
                      })}
                    </div>
                    <input
                      type="text"
                      style={{ marginTop: '8px' }}
                      placeholder="기타 프로그램 직접 입력 (쉼표로 여러 개 추가 가능)"
                      value={form.customProgram || ''}
                      onChange={(e) => setForm({ ...form, customProgram: e.target.value })}
                    />
                  </label>

                  <label className="wide">
                    서류 제출 상태
                    <select
                      value={form.doc_status || '서류 제출전'}
                      onChange={(e) => setForm({ ...form, doc_status: e.target.value })}
                    >
                      {LINKAGE_DOC_STATUSES.map((st) => (
                        <option key={st} value={st}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="wide">
                    특이사항
                    <textarea
                      rows="3"
                      placeholder="특이사항을 입력하세요"
                      value={form.note || ''}
                      onChange={(e) => setForm({ ...form, note: e.target.value })}
                    />
                  </label>
                </div>
              ) : page === 'followups' ? (
                <div className="form-grid">
                  <label className="wide" style={{ position: 'relative' }}>
                    이름 (참여자 관리 DB 자동 연동)
                    <input
                      type="text"
                      required
                      placeholder="참여자 이름 입력 또는 선택"
                      value={form.participant_name || ''}
                      onFocus={() => setShowNameSuggestions(true)}
                      onBlur={() => setTimeout(() => setShowNameSuggestions(false), 160)}
                      onChange={(e) => {
                        const nextForm = applyParticipantAutoFill(e.target.value, form);
                        const linkedProgs = getLinkedProgramsForParticipant(
                          nextForm.participant_name,
                          nextForm.programs
                        );
                        setForm({
                          ...nextForm,
                          programs: linkedProgs,
                          program: formatProgramsDisplay(linkedProgs)
                        });
                        setShowNameSuggestions(true);
                      }}
                    />
                    {showNameSuggestions && suggestedParticipants.length > 0 && (
                      <div className="name-suggestion-dropdown">
                        {suggestedParticipants.map((p) => {
                          const pMeta = parseParticipantMeta(p);
                          return (
                            <button
                              key={p.id}
                              type="button"
                              className="name-suggestion-item"
                              onMouseDown={() => {
                                const linkedProgs = getLinkedProgramsForParticipant(
                                  p.name,
                                  form.programs
                                );
                                setForm({
                                  ...form,
                                  participant_name: p.name,
                                  participant_id: p.id,
                                  cohort: p.cohort || form.cohort || '1기',
                                  program_type: pMeta.program_type || '단기',
                                  programs: linkedProgs,
                                  program: formatProgramsDisplay(linkedProgs)
                                });
                                setShowNameSuggestions(false);
                              }}
                            >
                              <b>{p.name}</b>
                              <small>
                                {p.cohort || '1기'} · {pMeta.program_type || '단기'}
                              </small>
                            </button>
                          );
                        })}
                      </div>
                    )}
                  </label>

                  <label>
                    기수
                    <select
                      value={form.cohort || '1기'}
                      onChange={(e) => setForm({ ...form, cohort: e.target.value })}
                    >
                      {cohortOptions.map((c) => (
                        <option key={c} value={c}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label>
                    유형
                    <select
                      value={form.program_type || '단기'}
                      onChange={(e) => setForm({ ...form, program_type: e.target.value })}
                    >
                      {PARTICIPANT_TYPE_OPTIONS.map((tp) => (
                        <option key={tp} value={tp}>
                          {tp}
                        </option>
                      ))}
                    </select>
                  </label>

                  <label className="wide">
                    사후연계 프로그램 (다중 선택 가능 · 미선택 시 없음)
                    <div
                      style={{
                        display: 'flex',
                        flexWrap: 'wrap',
                        gap: '8px',
                        marginTop: '6px',
                        padding: '10px',
                        border: '1px solid #cbd5e1',
                        borderRadius: '10px',
                        backgroundColor: '#f8fafc'
                      }}
                    >
                      <button
                        type="button"
                        onClick={() =>
                          setForm({
                            ...form,
                            programs: [],
                            program: LINKAGE_PROGRAM_NONE
                          })
                        }
                        style={{
                          padding: '6px 12px',
                          borderRadius: '999px',
                          fontSize: '13px',
                          fontWeight: 600,
                          cursor: 'pointer',
                          border:
                            parseProgramsList(form.programs).length === 0
                              ? '2px solid #334155'
                              : '1px solid #cbd5e1',
                          backgroundColor: '#DFE7EC',
                          color: '#334155'
                        }}
                      >
                        없음
                      </button>

                      {LINKAGE_SELECTABLE_PROGRAMS.map((prog) => {
                        const selected = parseProgramsList(form.programs).includes(prog);
                        const st = getProgramStyle(prog);
                        return (
                          <button
                            key={prog}
                            type="button"
                            onClick={() => toggleFormLinkageProgram(prog)}
                            style={{
                              padding: '6px 12px',
                              borderRadius: '999px',
                              fontSize: '13px',
                              fontWeight: selected ? 700 : 500,
                              cursor: 'pointer',
                              border: selected ? `2px solid ${st.text}` : `1px solid ${st.border}`,
                              backgroundColor: selected ? st.bg : '#ffffff',
                              color: st.text,
                              boxShadow: selected ? '0 1px 3px rgba(15, 23, 42, 0.12)' : 'none'
                            }}
                          >
                            {selected ? '✓ ' : '+ '}
                            {prog}
                          </button>
                        );
                      })}
                    </div>
                  </label>

                  <label>
                    사후관리 1차
                    <input
                      type="date"
                      value={form.round1_date || ''}
                      onChange={(e) => setForm({ ...form, round1_date: e.target.value })}
                    />
                  </label>

                  <label>
                    사후관리 2차
                    <input
                      type="date"
                      value={form.round2_date || ''}
                      onChange={(e) => setForm({ ...form, round2_date: e.target.value })}
                    />
                  </label>

                  <label className="wide">
                    사후관리 3차
                    <input
                      type="date"
                      value={form.round3_date || ''}
                      onChange={(e) => setForm({ ...form, round3_date: e.target.value })}
                    />
                  </label>
                </div>
              ) : (
                <div className="form-grid">
                  {page === 'participants' && (
                    <>
                      <label>
                        이름
                        <input
                          required
                          type="text"
                          value={form.name || ''}
                          onChange={(e) => setForm({ ...form, name: e.target.value })}
                        />
                      </label>
                      <label>
                        연도
                        <select
                          value={form.year || today.slice(0, 4)}
                          onChange={(e) => setForm({ ...form, year: e.target.value })}
                        >
                          {PARTICIPANT_YEAR_OPTIONS.map((yr) => (
                            <option key={yr} value={yr}>
                              {yr}년
                            </option>
                          ))}
                        </select>
                      </label>
                      <label>
                        기수
                        <select
                          value={form.cohort || '1기'}
                          onChange={(e) => setForm({ ...form, cohort: e.target.value })}
                        >
                          {cohortOptions.map((o) => (
                            <option key={o} value={o}>
                              {o}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label>
                        유형
                        <select
                          value={form.program_type || '단기'}
                          onChange={(e) => setForm({ ...form, program_type: e.target.value })}
                        >
                          {PARTICIPANT_TYPE_OPTIONS.map((tp) => (
                            <option key={tp} value={tp}>
                              {tp}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="wide">
                        참여 상태
                        <select
                          value={normalizeParticipantStatus(form.status || '참여중')}
                          onChange={(e) => setForm({ ...form, status: e.target.value })}
                        >
                          {PARTICIPANT_STATUS_OPTIONS.map((o) => (
                            <option key={o} value={o}>
                              {o}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="wide">
                        메모
                        <textarea
                          rows="3"
                          value={form.memo || ''}
                          onChange={(e) => setForm({ ...form, memo: e.target.value })}
                        />
                      </label>
                    </>
                  )}

                  {page === 'schedules' && (
                    <>
                      <label className="wide">
                        일정명
                        <input
                          required
                          type="text"
                          value={form.title || ''}
                          onChange={(e) => setForm({ ...form, title: e.target.value })}
                        />
                      </label>
                      <label>
                        구분
                        <select
                          value={form.category || SCHEDULE_CATEGORIES[0]}
                          onChange={(e) => setForm({ ...form, category: e.target.value })}
                        >
                          {SCHEDULE_CATEGORIES.map((o) => (
                            <option key={o} value={o}>
                              {o}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="wide">
                        시작·종료 일시
                        <div className="datetime-range-box">
                          <label className="time-toggle-row">
                            <input
                              type="checkbox"
                              checked={form.timeEnabled !== false}
                              onChange={(e) =>
                                setForm({ ...form, timeEnabled: e.target.checked })
                              }
                            />
                            <span>시간 설정 사용 (체크 해제 시 날짜만 표시)</span>
                          </label>

                          <div className="datetime-row">
                            <span className="range-tag">시작</span>
                            <input
                              type="date"
                              required
                              value={form.startDate || today}
                              onChange={(e) => {
                                const nextStartDate = e.target.value;
                                const nextEndDate =
                                  form.endDate && form.endDate < nextStartDate
                                    ? nextStartDate
                                    : form.endDate || nextStartDate;
                                setForm({
                                  ...form,
                                  startDate: nextStartDate,
                                  endDate: nextEndDate
                                });
                              }}
                            />
                            {form.timeEnabled !== false && (
                              <select
                                value={snapToHalfHour(form.startTime || '09:00')}
                                onChange={(e) => {
                                  const nextStartTime = e.target.value;
                                  const nextEndTime =
                                    (form.endDate || form.startDate) === (form.startDate || today) &&
                                    (form.endTime || '10:00') <= nextStartTime
                                      ? addHalfHour(nextStartTime)
                                      : form.endTime || addHalfHour(nextStartTime);
                                  setForm({
                                    ...form,
                                    startTime: nextStartTime,
                                    endTime: nextEndTime
                                  });
                                }}
                              >
                                {HALF_HOUR_TIMES.map((t) => (
                                  <option key={t} value={t}>
                                    {t}
                                  </option>
                                ))}
                              </select>
                            )}
                          </div>

                          <div className="datetime-row">
                            <span className="range-tag end">종료</span>
                            <input
                              type="date"
                              required
                              min={form.startDate || today}
                              value={form.endDate || form.startDate || today}
                              onChange={(e) =>
                                setForm({ ...form, endDate: e.target.value })
                              }
                            />
                            {form.timeEnabled !== false && (
                              <select
                                value={snapToHalfHour(form.endTime || '10:00')}
                                onChange={(e) =>
                                  setForm({ ...form, endTime: e.target.value })
                                }
                              >
                                {HALF_HOUR_TIMES.map((t) => (
                                  <option key={t} value={t}>
                                    {t}
                                  </option>
                                ))}
                              </select>
                            )}
                          </div>
                        </div>
                      </label>
                      <label>
                        장소
                        <input
                          type="text"
                          value={form.location || ''}
                          onChange={(e) => setForm({ ...form, location: e.target.value })}
                        />
                      </label>
                      <label>
                        참여 인원(명)
                        <input
                          type="number"
                          value={form.expected_count ?? 0}
                          onChange={(e) => setForm({ ...form, expected_count: e.target.value })}
                        />
                      </label>
                      <label className="wide">
                        담당자
                        <div className="manager-selector-box">
                          {rows.managers && rows.managers.length > 0 ? (
                            <div className="manager-role-groups">
                              <div className="manager-role-group">
                                <span className="manager-group-label senior">선임 매니저</span>
                                <div className="manager-chip-grid">
                                  {groupedManagers.seniors.length > 0 ? (
                                    groupedManagers.seniors.map(renderManagerPickButton)
                                  ) : (
                                    <span className="muted tiny">등록된 선임 매니저 없음</span>
                                  )}
                                </div>
                              </div>

                              <div className="manager-role-group">
                                <span className="manager-group-label junior">매니저</span>
                                <div className="manager-chip-grid">
                                  {groupedManagers.juniors.length > 0 ? (
                                    groupedManagers.juniors.map(renderManagerPickButton)
                                  ) : (
                                    <span className="muted tiny">등록된 매니저 없음</span>
                                  )}
                                </div>
                              </div>
                            </div>
                          ) : (
                            <p className="muted" style={{ margin: 0 }}>
                              등록된 담당자가 없습니다. 먼저 좌측 <b>담당자 관리</b> 메뉴에서 담당자를 등록해 주세요.
                            </p>
                          )}
                          {Array.isArray(form.managers) && form.managers.length > 0 && (
                            <div className="selected-managers-summary">
                              선택된 담당자: <b>{form.managers.map(stripRolePrefix).join(', ')}</b>
                            </div>
                          )}
                        </div>
                      </label>
                      <label className="wide">
                        내용
                        <textarea
                          rows="3"
                          value={form.description || ''}
                          onChange={(e) => setForm({ ...form, description: e.target.value })}
                        />
                      </label>
                    </>
                  )}

                  {page === 'attendance' && (
                    <>
                      <label>
                        참여자
                        <select
                          required
                          value={form.participant_id || ''}
                          onChange={(e) => setForm({ ...form, participant_id: e.target.value })}
                        >
                          <option value="">참여자 선택</option>
                          {rows.participants.map((p) => (
                            <option key={p.id} value={p.id}>
                              {p.name} · {p.cohort}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label>
                        일자
                        <input
                          type="date"
                          value={form.attend_date || today}
                          onChange={(e) => setForm({ ...form, attend_date: e.target.value })}
                        />
                      </label>
                      <label>
                        출결 상태
                        <select
                          value={form.status || '출석'}
                          onChange={(e) => setForm({ ...form, status: e.target.value })}
                        >
                          {ATTENDANCE_STATUS_OPTIONS.map((o) => (
                            <option key={o} value={o}>
                              {o}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label>
                        비고
                        <input
                          type="text"
                          value={form.memo || ''}
                          onChange={(e) => setForm({ ...form, memo: e.target.value })}
                        />
                      </label>
                    </>
                  )}

                  {page === 'managers' && (
                    <>
                      <label>
                        담당자명
                        <input
                          required
                          type="text"
                          value={form.name || ''}
                          onChange={(e) => setForm({ ...form, name: e.target.value })}
                        />
                      </label>
                      <label>
                        담당 역할
                        <select
                          value={form.role || '매니저'}
                          onChange={(e) => setForm({ ...form, role: e.target.value })}
                        >
                          {MANAGER_ROLES.map((o) => (
                            <option key={o} value={o}>
                              {o}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label className="wide">
                        비고
                        <textarea
                          rows="3"
                          value={form.memo || ''}
                          onChange={(e) => setForm({ ...form, memo: e.target.value })}
                        />
                      </label>
                    </>
                  )}
                </div>
              )}

              <div className="modal-actions between">
                <div>
                  {editing && (
                    <button
                      type="button"
                      className="danger"
                      onClick={() => remove(editing)}
                    >
                      <Trash2 size={15} /> 삭제
                    </button>
                  )}
                </div>
                <div style={{ display: 'flex', gap: '8px' }}>
                  <button type="button" className="secondary" onClick={() => setModal(false)}>
                    취소
                  </button>
                  <button className="primary">저장하기</button>
                </div>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}

function DashboardEditForm({ dashConfig, onSave, notice }) {
  const [draft, setDraft] = useState(() => normalizeDashboardConfig(dashConfig));
  const [activeCardTab, setActiveCardTab] = useState('notices');
  const [newCohortName, setNewCohortName] = useState('');

  useEffect(() => {
    setDraft(normalizeDashboardConfig(dashConfig));
  }, [dashConfig]);

  const handleBannerFileChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const maxWidth = 1400;
        const scale = img.width > maxWidth ? maxWidth / img.width : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.round(img.width * scale);
        canvas.height = Math.round(img.height * scale);
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const compressed = canvas.toDataURL('image/jpeg', 0.85);
        setDraft((prev) => ({ ...prev, banner_image: compressed }));
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  };

  const addNotice = () => {
    const next = [
      ...(draft.notices || []),
      { id: 'n_' + Date.now(), title: '', content: '', pinned: false }
    ];
    setDraft({ ...draft, notices: next });
  };

  const updateNotice = (idx, field, val) => {
    const next = [...(draft.notices || [])];
    next[idx] = { ...next[idx], [field]: val };
    setDraft({ ...draft, notices: next });
  };

  const moveNotice = (idx, dir) => {
    const target = idx + dir;
    const list = [...(draft.notices || [])];
    if (target < 0 || target >= list.length) return;
    [list[idx], list[target]] = [list[target], list[idx]];
    setDraft({ ...draft, notices: list });
  };

  const removeNotice = (idx) => {
    const next = (draft.notices || []).filter((_, i) => i !== idx);
    setDraft({ ...draft, notices: next });
  };

  const cohortKeys = Object.keys(draft.recruit_cohorts || DEFAULT_RECRUIT_COHORTS);
  const [editCohort, setEditCohort] = useState(cohortKeys[0] || '1기');

  const updateCohortField = (cohortKey, courseKey, val) => {
    setDraft({
      ...draft,
      recruit_cohorts: {
        ...draft.recruit_cohorts,
        [cohortKey]: {
          ...(draft.recruit_cohorts?.[cohortKey] || { short: '', mid: '', long: '' }),
          [courseKey]: val
        }
      }
    });
  };

  const addCohort = () => {
    const trimmed = newCohortName.trim();
    if (!trimmed) return;
    if (!draft.recruit_cohorts[trimmed]) {
      setDraft({
        ...draft,
        recruit_cohorts: {
          ...draft.recruit_cohorts,
          [trimmed]: { short: '', mid: '', long: '' }
        }
      });
    }
    setEditCohort(trimmed);
    setNewCohortName('');
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave(draft);
  };

  const subTabs = [
    ['banner', '0. 상단 배너 이미지'],
    ['notices', '1. 공지·전달사항'],
    ['today', '2. 오늘의 일정'],
    ['week', '3. 이번주 주요 일정'],
    ['followup', '4. 사후관리 현황'],
    ['recruit', '5. 참여자 모집 일정']
  ];

  return (
    <form className="panel" onSubmit={handleSubmit}>
      <div className="panel-head">
        <div>
          <h2>대시보드 항목별 개별 설정</h2>
          <p>수정할 항목 탭을 선택해 배너 이미지·문구·순서·고정·기준값을 개별적으로 관리할 수 있습니다.</p>
        </div>
        <button type="submit" className="primary">변경사항 저장</button>
      </div>

      <div className="subtab-bar">
        {subTabs.map(([key, label]) => (
          <button
            key={key}
            type="button"
            className={'subtab-btn ' + (activeCardTab === key ? 'active' : '')}
            onClick={() => setActiveCardTab(key)}
          >
            {label}
          </button>
        ))}
      </div>

      {activeCardTab === 'banner' && (
        <div className="form-grid">
          <label className="wide">
            TEAM OVERVIEW 상단 카드 배경/배너 이미지 업로드
            <input type="file" accept="image/*" onChange={handleBannerFileChange} />
          </label>
          <label className="wide">
            또는 이미지 주소(URL) 직접 입력
            <input
              type="text"
              placeholder="https://example.com/banner.jpg"
              value={draft.banner_image || ''}
              onChange={(e) => setDraft({ ...draft, banner_image: e.target.value })}
            />
          </label>
          {draft.banner_image && (
            <div className="wide banner-preview-box">
              <img src={draft.banner_image} alt="대시보드 배너 미리보기" />
              <button
                type="button"
                className="danger"
                onClick={() => setDraft({ ...draft, banner_image: '' })}
              >
                이미지 제거
              </button>
            </div>
          )}
          <p className="muted wide">
            ※ 이미지를 설정하면 대시보드 최상단 TEAM OVERVIEW 큰 네모칸의 배경에 적용됩니다.
          </p>
        </div>
      )}

      {activeCardTab === 'notices' && (
        <div>
          <div className="panel-head">
            <div>
              <h2>공지사항 및 주요 전달사항</h2>
              <p>상단 고정 체크 시 목록 최상단에 우선 노출되며, 위·아래 버튼으로 순서를 바꿀 수 있습니다.</p>
            </div>
            <button type="button" className="secondary" onClick={addNotice}>
              + 공지 추가
            </button>
          </div>

          <div className="form-grid">
            {(draft.notices || []).map((item, idx) => (
              <div
                key={item.id || idx}
                className={'notice-edit-card wide ' + (item.pinned ? 'pinned' : '')}
              >
                <div className="notice-edit-top">
                  <span className="order-badge">#{idx + 1}</span>
                  <label className="pin-check">
                    <input
                      type="checkbox"
                      checked={Boolean(item.pinned)}
                      onChange={(e) => updateNotice(idx, 'pinned', e.target.checked)}
                    />
                    <Pin size={14} /> 상단 고정
                  </label>
                  <div className="order-btns">
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveNotice(idx, -1)}
                      title="위로 이동"
                    >
                      <ArrowUp size={14} />
                    </button>
                    <button
                      type="button"
                      disabled={idx === (draft.notices || []).length - 1}
                      onClick={() => moveNotice(idx, 1)}
                      title="아래로 이동"
                    >
                      <ArrowDown size={14} />
                    </button>
                    <button type="button" className="danger" onClick={() => removeNotice(idx)}>
                      삭제
                    </button>
                  </div>
                </div>
                <input
                  type="text"
                  placeholder="공지 제목 (예: 이번 주 운영 안내)"
                  value={item.title || ''}
                  onChange={(e) => updateNotice(idx, 'title', e.target.value)}
                />
                <textarea
                  rows="2"
                  placeholder="전달할 세부 내용을 입력하세요."
                  value={item.content || ''}
                  onChange={(e) => updateNotice(idx, 'content', e.target.value)}
                />
              </div>
            ))}
            {!(draft.notices || []).length && (
              <p className="muted wide">등록된 공지가 없습니다. 우측 상단 '+ 공지 추가'를 눌러 추가하세요.</p>
            )}
          </div>
        </div>
      )}

      {activeCardTab === 'today' && (
        <div className="form-grid">
          <label>
            카드 제목
            <input
              type="text"
              value={draft.today_section_title || ''}
              onChange={(e) => setDraft({ ...draft, today_section_title: e.target.value })}
            />
          </label>
          <label>
            카드 부제 설명
            <input
              type="text"
              value={draft.today_section_sub || ''}
              onChange={(e) => setDraft({ ...draft, today_section_sub: e.target.value })}
            />
          </label>
        </div>
      )}

      {activeCardTab === 'week' && (
        <div className="form-grid">
          <label>
            카드 제목
            <input
              type="text"
              value={draft.week_section_title || ''}
              onChange={(e) => setDraft({ ...draft, week_section_title: e.target.value })}
            />
          </label>
          <label>
            카드 부제 설명
            <input
              type="text"
              value={draft.week_section_sub || ''}
              onChange={(e) => setDraft({ ...draft, week_section_sub: e.target.value })}
            />
          </label>
        </div>
      )}

      {activeCardTab === 'followup' && (
        <div className="form-grid">
          <label>
            카드 제목
            <input
              type="text"
              value={draft.followup_section_title || ''}
              onChange={(e) => setDraft({ ...draft, followup_section_title: e.target.value })}
            />
          </label>
          <label>
            전체 사후관리 목표 건수 (남은 사후관리 계산 기준)
            <input
              type="number"
              min="0"
              value={draft.followup_target ?? 20}
              onChange={(e) => setDraft({ ...draft, followup_target: Number(e.target.value) })}
            />
          </label>
          <label className="wide">
            사후관리 일정 판별 키워드 (일정 구분 또는 제목 포함어)
            <input
              type="text"
              value={draft.followup_schedule_keyword || '사후관리'}
              onChange={(e) => setDraft({ ...draft, followup_schedule_keyword: e.target.value })}
            />
          </label>
        </div>
      )}

      {activeCardTab === 'recruit' && (
        <div>
          <div className="form-grid" style={{ marginBottom: '16px' }}>
            <label>
              카드 제목
              <input
                type="text"
                value={draft.recruit_section_title || ''}
                onChange={(e) => setDraft({ ...draft, recruit_section_title: e.target.value })}
              />
            </label>
            <label>
              대시보드 기본 선택 기수
              <select
                value={draft.recruit_default_cohort || '1기'}
                onChange={(e) => setDraft({ ...draft, recruit_default_cohort: e.target.value })}
              >
                {cohortKeys.map((ck) => (
                  <option key={ck} value={ck}>
                    {ck}
                  </option>
                ))}
              </select>
            </label>
          </div>

          <div className="cohort-selector-bar">
            <div className="cohort-pills">
              {cohortKeys.map((ck) => (
                <button
                  key={ck}
                  type="button"
                  className={'cohort-pill ' + (editCohort === ck ? 'active' : '')}
                  onClick={() => setEditCohort(ck)}
                >
                  {ck}
                </button>
              ))}
            </div>
            <div className="cohort-add-box">
              <input
                type="text"
                placeholder="새 기수 (예: 5기)"
                value={newCohortName}
                onChange={(e) => setNewCohortName(e.target.value)}
              />
              <button type="button" className="secondary" onClick={addCohort}>
                기수 추가
              </button>
            </div>
          </div>

          <div className="form-grid">
            <label className="wide">
              {editCohort} 단기 모집 일정 (날짜만 입력)
              <input
                type="text"
                placeholder="예: 2026.12.01 ~ 2026.12.14"
                value={draft.recruit_cohorts?.[editCohort]?.short || ''}
                onChange={(e) => updateCohortField(editCohort, 'short', e.target.value)}
              />
            </label>
            <label className="wide">
              {editCohort} 중기 모집 일정 (날짜만 입력)
              <input
                type="text"
                placeholder="예: 2026.12.01 ~ 2026.12.20"
                value={draft.recruit_cohorts?.[editCohort]?.mid || ''}
                onChange={(e) => updateCohortField(editCohort, 'mid', e.target.value)}
              />
            </label>
            <label className="wide">
              {editCohort} 장기 모집 일정 (날짜만 입력)
              <input
                type="text"
                placeholder="예: 2026.12.01 ~ 2026.12.28"
                value={draft.recruit_cohorts?.[editCohort]?.long || ''}
                onChange={(e) => updateCohortField(editCohort, 'long', e.target.value)}
              />
            </label>
          </div>
        </div>
      )}

      {notice && <p className="save-notice">{notice}</p>}

      <div className="modal-actions" style={{ marginTop: '20px' }}>
        <button type="submit" className="primary">변경사항 저장</button>
      </div>
    </form>
  );
}

function SiteSettingsPage({ config, onSave, notice }) {
  const [draft, setDraft] = useState(() => ({
    ...config,
    menu_order: normalizeMenuOrder(config.menu_order)
  }));
  const [tab, setTab] = useState('sidebar');

  useEffect(() => {
    setDraft({
      ...config,
      menu_order: normalizeMenuOrder(config.menu_order)
    });
  }, [config]);

  const navMap = Object.fromEntries(nav.map((item) => [item[0], item[1]]));
  const currentOrder = normalizeMenuOrder(draft.menu_order);

  const toggleHidden = (id) => {
    const exists = draft.hidden_menus.includes(id);
    const nextHidden = exists
      ? draft.hidden_menus.filter((m) => m !== id)
      : [...draft.hidden_menus, id];
    setDraft({ ...draft, hidden_menus: nextHidden });
  };

  const changeLabel = (id, value) => {
    setDraft({
      ...draft,
      custom_labels: { ...draft.custom_labels, [id]: value }
    });
  };

  const moveMenu = (idx, dir) => {
    const target = idx + dir;
    if (target < 0 || target >= currentOrder.length) return;
    const next = [...currentOrder];
    [next[idx], next[target]] = [next[target], next[idx]];
    setDraft({ ...draft, menu_order: next });
  };

  const handleSubmit = (e) => {
    e.preventDefault();
    onSave({
      ...draft,
      menu_order: currentOrder
    });
  };

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">SITE CUSTOMIZATION</p>
          <h1>사이트 설정</h1>
          <p className="muted">사이드바 메뉴 이름·순서와 대시보드 표시 항목을 탭별로 직접 수정합니다.</p>
        </div>
        <div className="month-nav">
          <button
            type="button"
            className={tab === 'sidebar' ? 'primary' : 'secondary'}
            onClick={() => setTab('sidebar')}
          >
            사이드바·브랜드 설정
          </button>
          <button
            type="button"
            className={tab === 'dashboard' ? 'primary' : 'secondary'}
            onClick={() => setTab('dashboard')}
          >
            대시보드 항목 설정
          </button>
        </div>
      </div>

      {tab === 'dashboard' ? (
        <DashboardEditForm
          dashConfig={draft.dashboard_config || DEFAULT_DASHBOARD_CONFIG}
          notice={notice}
          onSave={(nextDash) => {
            const next = { ...draft, dashboard_config: nextDash };
            setDraft(next);
            onSave(next);
          }}
        />
      ) : (
        <form className="panel" onSubmit={handleSubmit}>
          <div className="panel-head">
            <div>
              <h2>브랜드 및 안내 문구</h2>
              <p>사이드바와 대시보드 상단에 표시되는 텍스트입니다.</p>
            </div>
          </div>

          <div className="form-grid">
            <label>
              사이드바 메인 제목
              <input
                type="text"
                value={draft.brand_title || ''}
                onChange={(e) => setDraft({ ...draft, brand_title: e.target.value })}
              />
            </label>
            <label>
              사이드바 부제
              <input
                type="text"
                value={draft.brand_subtitle || ''}
                onChange={(e) => setDraft({ ...draft, brand_subtitle: e.target.value })}
              />
            </label>
            <label className="wide">
              대시보드 인사말
              <input
                type="text"
                value={draft.welcome_title || ''}
                onChange={(e) => setDraft({ ...draft, welcome_title: e.target.value })}
              />
            </label>
            <label className="wide">
              대시보드 설명 문구
              <input
                type="text"
                value={draft.welcome_subtitle || ''}
                onChange={(e) => setDraft({ ...draft, welcome_subtitle: e.target.value })}
              />
            </label>
          </div>

          <div className="panel-head" style={{ marginTop: '24px' }}>
            <div>
              <h2>메뉴 이름·순서 및 노출 설정</h2>
              <p>위·아래 화살표로 사이드바 순서를 변경하고, 원하는 메뉴명을 입력하거나 숨길 수 있습니다.</p>
            </div>
          </div>

          <div className="form-grid">
            {currentOrder.map((id, idx) => {
              const defaultLabel = navMap[id] || id;
              const isHidden = draft.hidden_menus.includes(id);
              return (
                <div key={id} className="event-row wide" style={{ gap: '12px' }}>
                  <div className="order-btns" style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                    <span className="order-badge">#{idx + 1}</span>
                    <button
                      type="button"
                      disabled={idx === 0}
                      onClick={() => moveMenu(idx, -1)}
                      title="위로 이동"
                    >
                      <ArrowUp size={14} />
                    </button>
                    <button
                      type="button"
                      disabled={idx === currentOrder.length - 1}
                      onClick={() => moveMenu(idx, 1)}
                      title="아래로 이동"
                    >
                      <ArrowDown size={14} />
                    </button>
                  </div>
                  <div className="event-info" style={{ flex: 1 }}>
                    <b>기본 메뉴: {defaultLabel}</b>
                    <input
                      type="text"
                      placeholder={defaultLabel}
                      value={draft.custom_labels?.[id] ?? ''}
                      onChange={(e) => changeLabel(id, e.target.value)}
                    />
                  </div>
                  <label style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                    <input
                      type="checkbox"
                      checked={isHidden}
                      onChange={() => toggleHidden(id)}
                    />
                    <span>숨기기</span>
                  </label>
                </div>
              );
            })}
          </div>

          {notice && <p className="save-notice">{notice}</p>}

          <div className="modal-actions" style={{ marginTop: '20px' }}>
            <button
              type="button"
              className="secondary"
              onClick={() =>
                setDraft({
                  ...config,
                  hidden_menus: [],
                  custom_labels: {},
                  menu_order: DEFAULT_MENU_ORDER
                })
              }
            >
              메뉴 이름·순서 초기화
            </button>
            <button type="submit" className="primary">설정 저장</button>
          </div>
        </form>
      )}
    </>
  );
}

function SetupScreen() {
  return (
    <div className="setup">
      <div className="setup-card">
        <div className="brand-mark">청</div>
        <p className="eyebrow">PROJECT INITIALIZATION</p>
        <h1>청도지 WORKSPACE</h1>
        <h2>서비스 연결이 필요합니다.</h2>
        <p>Supabase 프로젝트를 생성한 뒤 환경변수를 설정하면 데이터 저장 기능을 사용할 수 있습니다.</p>
        <ol>
          <li>Supabase에서 새 프로젝트 생성</li>
          <li>프로젝트 URL과 anon key를 환경변수에 입력</li>
          <li>필요한 테이블 및 정책 설정 실행</li>
        </ol>
        <div className="code-note">
          VITE_SUPABASE_URL=프로젝트 URL
          <br />
          VITE_SUPABASE_ANON_KEY=anon key
        </div>
        <p className="tiny muted">현재 화면은 데이터 서버 연결 전 초기 설정 안내입니다.</p>
      </div>
    </div>
  );
}

function Dashboard({ rows, siteConfig, notice, onSaveSettings, onNavigate, onAddTodaySchedule }) {
  const [dashTab, setDashTab] = useState('view');
  const dashConfig = useMemo(
    () => normalizeDashboardConfig(siteConfig?.dashboard_config),
    [siteConfig?.dashboard_config]
  );

  const cohortKeys = Object.keys(dashConfig.recruit_cohorts || DEFAULT_RECRUIT_COHORTS);
  const [selectedCohort, setSelectedCohort] = useState(dashConfig.recruit_default_cohort || '1기');

  useEffect(() => {
    if (dashConfig.recruit_default_cohort && cohortKeys.includes(dashConfig.recruit_default_cohort)) {
      setSelectedCohort(dashConfig.recruit_default_cohort);
    }
  }, [dashConfig.recruit_default_cohort]);

  const sortedNotices = useMemo(() => {
    const list = [...(dashConfig.notices || [])];
    return list.sort((a, b) => Number(Boolean(b.pinned)) - Number(Boolean(a.pinned)));
  }, [dashConfig.notices]);

  const weekRange = getWeekRange();
  const todaySchedules = rows.schedules
    .filter((s) => s.start_at?.slice(0, 10) === today)
    .sort((a, b) => String(a.start_at || '').localeCompare(String(b.start_at || '')));

  const weekSchedules = rows.schedules
    .filter((s) => {
      const d = s.start_at?.slice(0, 10);
      return d && d >= weekRange.start && d <= weekRange.end;
    })
    .sort((a, b) => String(a.start_at || '').localeCompare(String(b.start_at || '')));

  const nowDate = new Date();
  const kw = (dashConfig.followup_schedule_keyword || '사후관리').trim();
  const followupSchedules = rows.schedules.filter(
    (s) => s.category === kw || (s.title && s.title.includes(kw))
  );

  const elapsedFollowupSchedules = followupSchedules.filter((s) => {
    const startDt = parseScheduleStartDate(s, s.start_at?.slice(0, 10));
    return startDt ? startDt <= nowDate : false;
  });

  const remainingFollowupSchedules = followupSchedules.filter((s) => {
    const startDt = parseScheduleStartDate(s, s.start_at?.slice(0, 10));
    return startDt ? startDt > nowDate : true;
  });

  const elapsedFollowupHeadcount = elapsedFollowupSchedules.reduce(
    (sum, s) => sum + (Number(s.expected_count) || 0),
    0
  );
  const remainingFollowupHeadcount = remainingFollowupSchedules.reduce(
    (sum, s) => sum + (Number(s.expected_count) || 0),
    0
  );

  const targetFollowups = Math.max(Number(dashConfig.followup_target) || 0, 0);
  const elapsedFollowupCount = elapsedFollowupSchedules.length;
  const remainingFollowupCount = Math.max(targetFollowups - elapsedFollowupCount, 0);
  const progressPercent = targetFollowups
    ? Math.min(100, Math.round((elapsedFollowupCount / targetFollowups) * 100))
    : 0;

  const activeRecruit = dashConfig.recruit_cohorts?.[selectedCohort] || { short: '', mid: '', long: '' };
  const hasBannerImage = Boolean(dashConfig.banner_image);

  const [selectedChartYear, setSelectedChartYear] = useState('all');

  const availableParticipantYears = useMemo(() => {
    const yearSet = new Set(PARTICIPANT_YEAR_OPTIONS);
    (rows.participants || []).forEach((p) => {
      const m = parseParticipantMeta(p);
      if (m.year) yearSet.add(m.year);
    });
    return Array.from(yearSet).sort((a, b) => Number(b) - Number(a));
  }, [rows.participants]);

  const cohortChartData = useMemo(() => {
    const participantsList = (rows.participants || []).filter((p) => {
      if (selectedChartYear === 'all') return true;
      return parseParticipantMeta(p).year === selectedChartYear;
    });
    const totalCount = participantsList.length;
    if (!totalCount) return { total: 0, slices: [] };

    const countMap = {};
    participantsList.forEach((p) => {
      const cName = String(p.cohort || '미지정').trim() || '미지정';
      countMap[cName] = (countMap[cName] || 0) + 1;
    });

    const orderedCohorts = Array.from(new Set([...cohortKeys, ...Object.keys(countMap)])).filter(
      (cName) => (countMap[cName] || 0) > 0
    );

    const radius = 54;
    const circumference = 2 * Math.PI * radius;
    let accumulatedPercent = 0;

    const slices = orderedCohorts.map((cName) => {
      const count = countMap[cName] || 0;
      const pct = Math.round((count / totalCount) * 100);
      const exactRatio = count / totalCount;
      const dashLength = exactRatio * circumference;
      const dashOffset = -(accumulatedPercent * circumference);
      accumulatedPercent += exactRatio;
      const st = getCohortStyle(cName);

      return {
        cohort: cName,
        count,
        pct,
        strokeColor: st.border,
        badgeBg: st.bg,
        badgeText: st.text,
        dashArray: `${dashLength} ${circumference}`,
        dashOffset
      };
    });

    return { total: totalCount, slices };
  }, [rows.participants, cohortKeys, selectedChartYear]);

  return (
    <>
      <div
        className={'welcome ' + (hasBannerImage ? 'has-banner-image' : '')}
        style={
          hasBannerImage
            ? {
                backgroundImage: `linear-gradient(90deg, rgba(15, 23, 42, 0.78) 0%, rgba(15, 23, 42, 0.45) 60%, rgba(15, 23, 42, 0.25) 100%), url(${dashConfig.banner_image})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center'
              }
            : undefined
        }
      >
        <div>
          <p className="eyebrow">TEAM OVERVIEW</p>
          <h1>{siteConfig?.welcome_title || '안녕하세요, 오늘도 함께 시작해요.'}</h1>
          <p style={{ color: 'inherit' }}>{siteConfig?.welcome_subtitle || '청도지 사업단의 주요 현황을 한눈에 확인할 수 있습니다.'}</p>
        </div>
        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
          <button
            type="button"
            className={dashTab === 'view' ? 'primary' : 'secondary'}
            onClick={() => setDashTab('view')}
          >
            현황 보기
          </button>
          <button
            type="button"
            className={dashTab === 'edit' ? 'primary' : 'secondary'}
            onClick={() => setDashTab('edit')}
          >
            대시보드 수정
          </button>
        </div>
      </div>

      {dashTab === 'edit' ? (
        <DashboardEditForm
          dashConfig={dashConfig}
          notice={notice}
          onSave={(nextDash) => {
            onSaveSettings({
              ...siteConfig,
              dashboard_config: nextDash
            });
          }}
        />
      ) : (
        <div className="dashboard-rows-stack">
          <section className="panel dash-card">
            <div className="panel-head dash-card-head">
              <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                <span className="section-icon-box">
                  <Megaphone size={16} />
                </span>
                <div>
                  <h2>공지사항 및 주요 전달사항</h2>
                  <p>고정 공지 우선 표시 · 일반 공지 목록 스크롤 영역</p>
                </div>
              </div>
              <button type="button" className="text-button" onClick={() => setDashTab('edit')}>
                순서·고정 수정 →
              </button>
            </div>

            {sortedNotices.length ? (
              <div className="notice-feed-list">
                {sortedNotices.map((n, i) => (
                  <div
                    className={'notice-row-item ' + (n.pinned ? 'is-pinned' : 'is-normal')}
                    key={n.id || i}
                  >
                    <div className="notice-row-main">
                      <div className="notice-row-header">
                        {n.pinned ? (
                          <span className="notice-pinned-badge">
                            <Pin size={12} /> 고정 공지
                          </span>
                        ) : (
                          <span className="notice-normal-badge">일반 공지</span>
                        )}
                        <span className="notice-row-title">{n.title || '공지사항'}</span>
                      </div>
                      <div className="notice-row-content">{n.content || '-'}</div>
                    </div>
                  </div>
                ))}
              </div>
            ) : (
              <Empty text="등록된 공지사항이 없습니다." />
            )}
          </section>

          <div className="dashboard-grid">
            <section className="panel dash-card">
              <div className="panel-head dash-card-head">
                <div>
                  <div className="title-with-count">
                    <h2>{dashConfig.today_section_title || '오늘의 일정'}</h2>
                    <span className="count-highlight">총 {todaySchedules.length}건</span>
                  </div>
                  <p>{dashConfig.today_section_sub || `${today} 기준 예정 일정`}</p>
                </div>
                <button type="button" className="text-button" onClick={() => onNavigate('schedules')}>
                  사업단 일정 →
                </button>
              </div>

              {todaySchedules.length ? (
                <div className="schedule-feed-list">
                  {todaySchedules.map((s) => {
                    const mgrs = extractScheduleManagers(s);
                    const timeText = formatScheduleTimeRange(s);
                    return (
                      <div className="schedule-feed-row is-today-row" key={s.id}>
                        <div className="dash-item-title-row">
                          <span className="pin-badge">오늘</span>
                          <span className="program-tag">[{s.category || '일정'}]</span>
                          <span className="dash-item-title">{s.title}</span>
                          {Number(s.expected_count) > 0 && (
                            <span className="pill">{s.expected_count}명</span>
                          )}
                        </div>
                        <div className="schedule-detail-stack">
                          <div className="schedule-detail-line">
                            <span className="schedule-detail-label">일시</span>
                            <span className="schedule-detail-value">
                              {formatKoreanDateShort(s.start_at)}
                              {timeText ? ` ${timeText}` : ''}
                            </span>
                          </div>
                          {s.location && (
                            <div className="schedule-detail-line">
                              <span className="schedule-detail-label">장소</span>
                              <span className="schedule-detail-value">{s.location}</span>
                            </div>
                          )}
                          {mgrs.length > 0 && (
                            <div className="schedule-detail-line">
                              <span className="schedule-detail-label">담당자</span>
                              <span className="schedule-detail-value">{mgrs.join(', ')}</span>
                            </div>
                          )}
                        </div>
                        {s.description && <p className="detail-desc">{s.description}</p>}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <div className="empty-state-box">
                  <div className="empty-state-title">오늘 예정된 일정이 없습니다.</div>
                  <div className="empty-state-desc">
                    {formatKoreanDateShort(today)} 기준 등록된 사업단 일정이 비어 있습니다.
                  </div>
                  <button
                    type="button"
                    className="secondary"
                    onClick={() =>
                      onAddTodaySchedule ? onAddTodaySchedule(today) : onNavigate('schedules')
                    }
                  >
                    <Plus size={14} /> 오늘 일정 등록
                  </button>
                </div>
              )}
            </section>

            <section className="panel dash-card">
              <div className="panel-head dash-card-head">
                <div>
                  <div className="title-with-count">
                    <h2>{dashConfig.week_section_title || '이번주 주요 일정'}</h2>
                    <span className="count-highlight week">총 {weekSchedules.length}건</span>
                  </div>
                  <p>
                    {dashConfig.week_section_sub || `${weekRange.start} ~ ${weekRange.end}`}
                  </p>
                </div>
                <button type="button" className="text-button" onClick={() => onNavigate('schedules')}>
                  전체 보기 →
                </button>
              </div>

              {weekSchedules.length ? (
                <div className="schedule-feed-list">
                  {weekSchedules.map((s) => {
                    const mgrs = extractScheduleManagers(s);
                    const isTodayItem = s.start_at?.slice(0, 10) === today;
                    const timeText = formatScheduleTimeRange(s);
                    return (
                      <div
                        className={'schedule-feed-row ' + (isTodayItem ? 'is-today-row' : '')}
                        key={s.id}
                      >
                        <div className="dash-item-title-row">
                          {isTodayItem && <span className="pin-badge">오늘</span>}
                          <span className="program-tag">[{s.category || '프로그램'}]</span>
                          <span className="dash-item-title">{s.title}</span>
                          {Number(s.expected_count) > 0 && (
                            <span className="pill">{s.expected_count}명</span>
                          )}
                        </div>

                        <div className="schedule-detail-stack">
                          <div className="schedule-detail-line">
                            <span className="schedule-detail-label">일시</span>
                            <span className="schedule-detail-value">
                              {formatKoreanDateShort(s.start_at)}
                              {timeText ? ` · ${timeText}` : ''}
                            </span>
                          </div>
                          <div className="schedule-detail-line">
                            <span className="schedule-detail-label">장소</span>
                            <span className="schedule-detail-value">{s.location || '-'}</span>
                          </div>
                          <div className="schedule-detail-line">
                            <span className="schedule-detail-label">담당자</span>
                            <span className="schedule-detail-value">
                              {mgrs.length > 0 ? mgrs.join(', ') : '-'}
                            </span>
                          </div>
                        </div>

                        {s.description && <p className="detail-desc">{s.description}</p>}
                      </div>
                    );
                  })}
                </div>
              ) : (
                <Empty text="이번 주에 등록된 일정이 없습니다." />
              )}
            </section>
          </div>

          <section className="panel dash-card">
            <div className="panel-head dash-card-head">
              <div>
                <h2>{dashConfig.followup_section_title || '사후관리 활동 현황'}</h2>
                <p>현재 시각 기준 참여인원·남은 인원·남은 활동수 및 목표 대비 진행률</p>
              </div>
              <button type="button" className="text-button" onClick={() => onNavigate('schedules')}>
                일정 등록 →
              </button>
            </div>

            <div className="followup-summary-stack">
              <div className="followup-metrics-grid-3">
                <div className="metric-box tone-current">
                  <span className="metric-label">현재까지 참여인원</span>
                  <div className="metric-value">
                    {elapsedFollowupHeadcount}
                    <small>명</small>
                  </div>
                  <p className="metric-note">
                    현재 시각 이전 일정 {elapsedFollowupCount}건 합산
                  </p>
                </div>

                <div className="metric-box tone-remaining-people">
                  <span className="metric-label">남은 참여인원</span>
                  <div className="metric-value">
                    {remainingFollowupHeadcount}
                    <small>명</small>
                  </div>
                  <p className="metric-note">
                    예정 일정 {remainingFollowupSchedules.length}건 기준
                  </p>
                </div>

                <div className="metric-box tone-remaining-tasks">
                  <span className="metric-label">남은 활동수</span>
                  <div className="metric-value">
                    {remainingFollowupCount}
                    <small>건</small>
                  </div>
                  <p className="metric-note">
                    목표 {targetFollowups}건 중 {elapsedFollowupCount}건 경과
                  </p>
                </div>
              </div>

              <div className="followup-progress-box">
                <div className="followup-progress-head">
                  <span>목표 대비 진행률 (현재 기준)</span>
                  <b>{progressPercent}%</b>
                </div>
                <div className="followup-progress-track">
                  <div
                    className="followup-progress-fill"
                    style={{ width: `${progressPercent}%` }}
                  />
                </div>
                <div className="followup-progress-foot">
                  <span>현재까지 진행 {elapsedFollowupCount}건</span>
                  <span>목표 {targetFollowups}건</span>
                </div>
              </div>
            </div>
          </section>

          <div className="dashboard-grid">
            <section className="panel dash-card">
              <div className="panel-head dash-card-head">
                <div>
                  <h2>{dashConfig.recruit_section_title || '참여자 모집 일정'}</h2>
                  <p>기수별 단기·중기·장기 모집 기간 목록</p>
                </div>
                <select
                  className="cohort-select"
                  value={selectedCohort}
                  onChange={(e) => setSelectedCohort(e.target.value)}
                >
                  {cohortKeys.map((ck) => (
                    <option key={ck} value={ck}>
                      {ck}
                    </option>
                  ))}
                </select>
              </div>

              <div className="recruit-table-list">
                <div className="recruit-row">
                  <span className="course-badge">{selectedCohort} 단기</span>
                  <span className="recruit-date">{activeRecruit.short || '일정 미등록'}</span>
                </div>
                <div className="recruit-row">
                  <span className="course-badge">{selectedCohort} 중기</span>
                  <span className="recruit-date">{activeRecruit.mid || '일정 미등록'}</span>
                </div>
                <div className="recruit-row">
                  <span className="course-badge">{selectedCohort} 장기</span>
                  <span className="recruit-date">{activeRecruit.long || '일정 미등록'}</span>
                </div>
              </div>
            </section>

            <section className="panel dash-card">
              <div className="panel-head dash-card-head">
                <div>
                  <h2>기수별 참여자 비율</h2>
                  <p>
                    {selectedChartYear === 'all' ? '전체 연도' : `${selectedChartYear}년`} 등록 참여자{' '}
                    {cohortChartData.total}명 기준 기수 분포
                  </p>
                </div>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <select
                    className="cohort-select"
                    value={selectedChartYear}
                    onChange={(e) => setSelectedChartYear(e.target.value)}
                    aria-label="기수별 참여자 비율 연도 선택"
                  >
                    <option value="all">전체 연도</option>
                    {availableParticipantYears.map((yr) => (
                      <option key={yr} value={yr}>
                        {yr}년
                      </option>
                    ))}
                  </select>
                  <button type="button" className="text-button" onClick={() => onNavigate('participants')}>
                    참여자 관리 →
                  </button>
                </div>
              </div>

              {cohortChartData.total > 0 ? (
                <div className="cohort-pie-wrap">
                  <div className="cohort-pie-chart-box">
                    <svg viewBox="0 0 140 140" className="cohort-pie-svg" aria-label="기수별 참여자 비율 원형 그래프">
                      <circle
                        cx="70"
                        cy="70"
                        r="54"
                        fill="none"
                        stroke="#e2e8f0"
                        strokeWidth="18"
                      />
                      {cohortChartData.slices.map((slice) => (
                        <circle
                          key={slice.cohort}
                          cx="70"
                          cy="70"
                          r="54"
                          fill="none"
                          stroke={slice.strokeColor}
                          strokeWidth="18"
                          strokeDasharray={slice.dashArray}
                          strokeDashoffset={slice.dashOffset}
                          transform="rotate(-90 70 70)"
                        />
                      ))}
                    </svg>
                    <div className="cohort-pie-center">
                      <b>{cohortChartData.total}명</b>
                      <span>전체</span>
                    </div>
                  </div>

                  <div className="cohort-pie-legend">
                    {cohortChartData.slices.map((slice) => (
                      <div key={slice.cohort} className="cohort-pie-legend-row">
                        <span
                          className="cohort-pie-dot"
                          style={{ backgroundColor: slice.strokeColor }}
                        />
                        <span
                          className="type-color-badge"
                          style={{
                            backgroundColor: slice.badgeBg,
                            color: slice.badgeText,
                            borderColor: slice.strokeColor
                          }}
                        >
                          {slice.cohort}
                        </span>
                        <span className="cohort-pie-stat">
                          <b>{slice.count}명</b> ({slice.pct}%)
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              ) : (
                <Empty text="등록된 참여자 데이터가 없습니다." />
              )}
            </section>
          </div>
        </div>
      )}
    </>
  );
}

function StatCard({ label, value, unit, note, icon: Icon }) {
  return (
    <div className="stat-card">
      <div className="stat-top">
        <span>{label}</span>
        <Icon size={19} />
      </div>
      <div className="stat-value">
        {value}
        <small>{unit}</small>
      </div>
      <p>{note}</p>
    </div>
  );
}

function Empty({ text }) {
  return <div className="empty">{text}</div>;
}

function SortableHeader({ label, active, direction, onClick }) {
  return (
    <button
      type="button"
      className={'sort-th-btn ' + (active ? 'active' : '')}
      onClick={onClick}
    >
      <span>{label}</span>
      {active ? (
        <span className="sort-dir-mark">{direction === 'asc' ? '↑' : '↓'}</span>
      ) : (
        <ArrowUpDown size={13} className="sort-icon-muted" />
      )}
    </button>
  );
}

function PriorityBatchSortBar({ columns, rules, active, onChange, onReset }) {
  const safeRules = Array.isArray(rules) && rules.length > 0 ? rules : [{ key: columns[0]?.key || '', direction: 'asc' }];

  const getDirOptions = (colKey) => {
    const colDef = columns.find((c) => c.key === colKey);
    if (colDef?.type === 'program_type') {
      return [
        { value: 'type_short_first', label: '단기, 중기, 장기 순' },
        { value: 'type_long_first', label: '장기, 중기, 단기 순' }
      ];
    }
    if (colDef?.type === 'completed') {
      return [
        { value: 'desc', label: '완료 우선' },
        { value: 'asc', label: '미완료 우선' }
      ];
    }
    return [
      { value: 'asc', label: '오름차순' },
      { value: 'desc', label: '내림차순' }
    ];
  };

  const getDefaultDirForKey = (colKey) => {
    const opts = getDirOptions(colKey);
    return opts[0]?.value || 'asc';
  };

  const handleColChange = (idx, nextKey) => {
    const next = [...safeRules];
    next[idx] = {
      key: nextKey,
      direction: getDefaultDirForKey(nextKey)
    };
    onChange(next);
  };

  const handleDirChange = (idx, nextDir) => {
    const next = [...safeRules];
    next[idx] = { ...next[idx], direction: nextDir };
    onChange(next);
  };

  const handleAddPriority = () => {
    const usedKeys = new Set(safeRules.map((r) => r.key));
    const available = columns.find((c) => !usedKeys.has(c.key)) || columns[0];
    if (!available) return;
    onChange([
      ...safeRules,
      { key: available.key, direction: getDefaultDirForKey(available.key) }
    ]);
  };

  const handleRemovePriority = (idx) => {
    const next = safeRules.filter((_, i) => i !== idx);
    if (next.length === 0) {
      onReset();
    } else {
      onChange(next);
    }
  };

  return (
    <div
      className="panel"
      style={{
        padding: '12px 16px',
        marginBottom: '12px',
        display: 'flex',
        flexDirection: 'column',
        gap: '10px'
      }}
    >
      <div
        style={{
          display: 'flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '10px'
        }}
      >
        <b style={{ fontSize: '15px', marginRight: '4px' }}>열 일괄 정렬 (우선순위)</b>

        {safeRules.map((rule, idx) => {
          const dirOpts = getDirOptions(rule.key);
          return (
            <div
              key={`${idx}-${rule.key}`}
              style={{
                display: 'inline-flex',
                alignItems: 'center',
                gap: '6px',
                backgroundColor: '#f8fafc',
                border: '1px solid #cbd5e1',
                borderRadius: '8px',
                padding: '4px 8px'
              }}
            >
              <span
                style={{
                  fontSize: '13px',
                  fontWeight: 700,
                  color: '#1e40af',
                  backgroundColor: '#dbeafe',
                  padding: '2px 7px',
                  borderRadius: '999px'
                }}
              >
                {idx + 1}순위
              </span>

              <select
                value={rule.key}
                onChange={(e) => handleColChange(idx, e.target.value)}
                style={{ fontSize: '14px', padding: '4px 6px' }}
                aria-label={`${idx + 1}순위 정렬 열 선택`}
              >
                {columns.map((c) => (
                  <option key={c.key} value={c.key}>
                    {c.label}
                  </option>
                ))}
              </select>

              <select
                value={rule.direction}
                onChange={(e) => handleDirChange(idx, e.target.value)}
                style={{ fontSize: '14px', padding: '4px 6px' }}
                aria-label={`${idx + 1}순위 정렬 방향 선택`}
              >
                {dirOpts.map((opt) => (
                  <option key={opt.value} value={opt.value}>
                    {opt.label}
                  </option>
                ))}
              </select>

              {safeRules.length > 1 && (
                <button
                  type="button"
                  onClick={() => handleRemovePriority(idx)}
                  title={`${idx + 1}순위 조건 제거`}
                  style={{
                    border: 'none',
                    background: 'transparent',
                    color: '#64748b',
                    cursor: 'pointer',
                    padding: '2px 4px',
                    fontSize: '14px',
                    fontWeight: 700
                  }}
                >
                  ×
                </button>
              )}
            </div>
          );
        })}

        {safeRules.length < columns.length && (
          <button
            type="button"
            className="secondary"
            style={{ fontSize: '14px', padding: '5px 10px' }}
            onClick={handleAddPriority}
          >
            + {safeRules.length + 1}순위 추가
          </button>
        )}

        <button
          type="button"
          className="primary"
          style={{ fontSize: '14px', padding: '5px 12px' }}
          onClick={() => onChange(safeRules)}
        >
          {active ? '적용됨' : '정렬 적용'}
        </button>

        <button
          type="button"
          className="secondary"
          style={{ fontSize: '14px', padding: '5px 10px' }}
          onClick={onReset}
        >
          초기화
        </button>
      </div>
    </div>
  );
}

// 다중 선택 가능한 사후연계 프로그램 셀 컴포넌트 (클릭 시 체크박스 드롭다운 팝오버)
function MultiProgramCellPicker({ programs, onChangePrograms }) {
  const [open, setOpen] = useState(false);
  const [customInput, setCustomInput] = useState('');
  const boxRef = useRef(null);

  useEffect(() => {
    if (!open) return;
    const handleOutsideClick = (e) => {
      if (boxRef.current && !boxRef.current.contains(e.target)) {
        setOpen(false);
      }
    };
    document.addEventListener('mousedown', handleOutsideClick);
    return () => document.removeEventListener('mousedown', handleOutsideClick);
  }, [open]);

  const currentList = parseProgramsList(programs);

  const toggleProgram = (prog) => {
    const exists = currentList.includes(prog);
    const next = exists
      ? currentList.filter((item) => item !== prog)
      : [...currentList, prog];
    onChangePrograms(next);
  };

  const addCustomProgram = () => {
    const trimmed = customInput.trim();
    if (!trimmed) return;
    const next = Array.from(new Set([...currentList, trimmed]));
    onChangePrograms(next);
    setCustomInput('');
  };

  return (
    <div ref={boxRef} style={{ position: 'relative', display: 'inline-block', maxWidth: '100%' }}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        title="클릭하여 사후연계 프로그램 다중 선택"
        style={{
          display: 'inline-flex',
          flexWrap: 'wrap',
          alignItems: 'center',
          justifyContent: 'center',
          gap: '4px',
          background: 'transparent',
          border: '1px dashed transparent',
          borderRadius: '8px',
          padding: '3px 6px',
          cursor: 'pointer',
          maxWidth: '100%'
        }}
        onMouseEnter={(e) => {
          e.currentTarget.style.borderColor = '#94a3b8';
          e.currentTarget.style.backgroundColor = '#f8fafc';
        }}
        onMouseLeave={(e) => {
          e.currentTarget.style.borderColor = 'transparent';
          e.currentTarget.style.backgroundColor = 'transparent';
        }}
      >
        {currentList.length === 0 ? (
          (() => {
            const noneSt = getProgramStyle(LINKAGE_PROGRAM_NONE);
            return (
              <span
                className="type-color-badge"
                style={{
                  backgroundColor: noneSt.bg,
                  color: noneSt.text,
                  borderColor: noneSt.border,
                  fontSize: '13px'
                }}
              >
                {LINKAGE_PROGRAM_NONE}
              </span>
            );
          })()
        ) : (
          currentList.map((prog) => {
            const st = getProgramStyle(prog);
            return (
              <span
                key={prog}
                className="type-color-badge"
                style={{
                  backgroundColor: st.bg,
                  color: st.text,
                  borderColor: st.border,
                  fontSize: '13px',
                  whiteSpace: 'nowrap'
                }}
              >
                {prog}
              </span>
            );
          })
        )}
      </button>

      {open && (
        <div
          style={{
            position: 'absolute',
            top: 'calc(100% + 4px)',
            left: '50%',
            transform: 'translateX(-50%)',
            zIndex: 60,
            minWidth: '235px',
            backgroundColor: '#ffffff',
            border: '1px solid #cbd5e1',
            borderRadius: '10px',
            boxShadow: '0 10px 25px rgba(15, 23, 42, 0.16)',
            padding: '10px',
            textAlign: 'left'
          }}
        >
          <div
            style={{
              display: 'flex',
              justifyContent: 'space-between',
              alignItems: 'center',
              marginBottom: '8px',
              paddingBottom: '6px',
              borderBottom: '1px solid #e2e8f0'
            }}
          >
            <span style={{ fontSize: '12px', fontWeight: 700, color: '#334155' }}>
              사후연계 프로그램 (다중 선택)
            </span>
            <button
              type="button"
              onClick={() => setOpen(false)}
              style={{
                border: 'none',
                background: 'transparent',
                cursor: 'pointer',
                color: '#64748b',
                padding: '2px'
              }}
            >
              <X size={14} />
            </button>
          </div>

          <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
            <label
              style={{
                display: 'flex',
                alignItems: 'center',
                gap: '8px',
                fontSize: '13px',
                cursor: 'pointer',
                padding: '4px 6px',
                borderRadius: '6px',
                backgroundColor: currentList.length === 0 ? '#f1f5f9' : 'transparent',
                fontWeight: currentList.length === 0 ? 700 : 500,
                color: '#334155'
              }}
            >
              <input
                type="checkbox"
                checked={currentList.length === 0}
                onChange={() => onChangePrograms([])}
              />
              <span>없음</span>
            </label>

            {LINKAGE_SELECTABLE_PROGRAMS.map((prog) => {
              const checked = currentList.includes(prog);
              const st = getProgramStyle(prog);
              return (
                <label
                  key={prog}
                  style={{
                    display: 'flex',
                    alignItems: 'center',
                    gap: '8px',
                    fontSize: '13px',
                    cursor: 'pointer',
                    padding: '4px 6px',
                    borderRadius: '6px',
                    backgroundColor: checked ? st.bg : 'transparent',
                    color: checked ? st.text : '#1e293b',
                    fontWeight: checked ? 700 : 500
                  }}
                >
                  <input
                    type="checkbox"
                    checked={checked}
                    onChange={() => toggleProgram(prog)}
                  />
                  <span>{prog}</span>
                </label>
              );
            })}
          </div>

          <div
            style={{
              display: 'flex',
              gap: '4px',
              marginTop: '8px',
              paddingTop: '8px',
              borderTop: '1px solid #e2e8f0'
            }}
          >
            <input
              type="text"
              value={customInput}
              onChange={(e) => setCustomInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addCustomProgram();
                }
              }}
              placeholder="직접 입력 추가"
              style={{
                flex: 1,
                fontSize: '12px',
                padding: '4px 6px',
                border: '1px solid #cbd5e1',
                borderRadius: '6px'
              }}
            />
            <button
              type="button"
              onClick={addCustomProgram}
              style={{
                fontSize: '12px',
                padding: '4px 8px',
                borderRadius: '6px',
                border: '1px solid #cbd5e1',
                backgroundColor: '#f8fafc',
                cursor: 'pointer',
                fontWeight: 600
              }}
            >
              추가
            </button>
          </div>
        </div>
      )}
    </div>
  );
}

// 표 안의 텍스트 셀 클릭 시 바로 입력/수정 가능한 컴포넌트
function InlineEditableTextCell({ value, placeholder = '-', onCommit }) {
  const [editingText, setEditingText] = useState(false);
  const [draftVal, setDraftVal] = useState(value || '');

  useEffect(() => {
    setDraftVal(value || '');
  }, [value]);

  const commit = () => {
    setEditingText(false);
    const trimmed = String(draftVal || '').trim();
    if (trimmed !== String(value || '').trim()) {
      onCommit?.(trimmed);
    }
  };

  if (editingText) {
    return (
      <input
        type="text"
        autoFocus
        value={draftVal}
        onChange={(e) => setDraftVal(e.target.value)}
        onBlur={commit}
        onKeyDown={(e) => {
          if (e.key === 'Enter') {
            e.preventDefault();
            commit();
          } else if (e.key === 'Escape') {
            setDraftVal(value || '');
            setEditingText(false);
          }
        }}
        style={{
          width: '100%',
          minWidth: '80px',
          textAlign: 'center',
          fontSize: '14px',
          padding: '4px 6px',
          border: '1px solid #3b82f6',
          borderRadius: '6px',
          backgroundColor: '#ffffff'
        }}
      />
    );
  }

  return (
    <span
      onClick={() => setEditingText(true)}
      title="클릭하여 바로 수정"
      style={{
        cursor: 'pointer',
        display: 'inline-block',
        minWidth: '36px',
        padding: '3px 6px',
        borderRadius: '6px'
      }}
      onMouseEnter={(e) => {
        e.currentTarget.style.backgroundColor = '#f1f5f9';
      }}
      onMouseLeave={(e) => {
        e.currentTarget.style.backgroundColor = 'transparent';
      }}
    >
      {value ? <b>{value}</b> : <span className="truncate">{placeholder}</span>}
    </span>
  );
}

function DataTable({
  page,
  rows,
  allParticipants,
  cohortOptions,
  participantName,
  getParticipantType,
  getLinkedProgram,
  getLinkedPrograms,
  onEdit,
  onDelete,
  participantSort,
  onSortParticipant,
  onUpdateParticipantInline,
  onUpdateAttendanceInline,
  selectMode,
  selectedIds,
  onToggleSelectId,
  onToggleSelectAllRows,
  managerSort,
  onSortManager,
  linkageSort,
  onSortLinkage,
  onUpdateLinkageInline,
  onToggleLinkageCompleted,
  onChangeLinkageDocStatus,
  followupSort,
  onSortFollowup,
  onUpdateFollowupInline,
  onChangeFollowupRound
}) {
  const centerCell = { textAlign: 'center', verticalAlign: 'middle' };
  const editColStyle = {
    width: '1%',
    whiteSpace: 'nowrap',
    textAlign: 'center',
    verticalAlign: 'middle',
    paddingInline: '10px'
  };

  const effectiveCohortOptions =
    Array.isArray(cohortOptions) && cohortOptions.length > 0
      ? cohortOptions
      : PARTICIPANT_COHORT_OPTIONS;

  const renderInlineCohortSelect = (cohortVal, onChangeCohort) => {
    const safeCohort = cohortVal || '1기';
    const st = getCohortStyle(safeCohort);
    const optionsList = effectiveCohortOptions.includes(safeCohort)
      ? effectiveCohortOptions
      : [...effectiveCohortOptions, safeCohort];

    return (
      <select
        className="inline-table-select"
        aria-label="기수 선택"
        value={safeCohort}
        onChange={(e) => onChangeCohort(e.target.value)}
        style={{
          backgroundColor: st.bg,
          color: st.text,
          border: `1px solid ${st.border}`,
          borderRadius: '999px',
          padding: '3px 10px',
          fontWeight: 700,
          fontSize: '14px',
          cursor: 'pointer',
          textAlign: 'center'
        }}
      >
        {optionsList.map((c) => (
          <option key={c} value={c} style={{ backgroundColor: '#ffffff', color: '#1e293b' }}>
            {c}
          </option>
        ))}
      </select>
    );
  };

  const renderInlineTypeSelect = (typeVal, onChangeType) => {
    const safeType = PARTICIPANT_TYPE_OPTIONS.includes(typeVal) ? typeVal : '단기';
    const st = getParticipantTypeStyle(safeType);
    return (
      <select
        className="inline-table-select"
        aria-label="유형 선택"
        value={safeType}
        onChange={(e) => onChangeType(e.target.value)}
        style={{
          backgroundColor: st.bg,
          color: st.text,
          border: `1px solid ${st.border}`,
          borderRadius: '999px',
          padding: '3px 10px',
          fontWeight: 700,
          fontSize: '14px',
          cursor: 'pointer',
          textAlign: 'center'
        }}
      >
        {PARTICIPANT_TYPE_OPTIONS.map((tp) => (
          <option key={tp} value={tp} style={{ backgroundColor: '#ffffff', color: '#1e293b' }}>
            {tp}
          </option>
        ))}
      </select>
    );
  };

  if (page === 'consultations') {
    const cols = [
      ['name', '이름', { width: '11%' }],
      ['cohort', '기수', { width: '8%' }],
      ['program_type', '유형', { width: '8%' }],
      ['program', '사후연계 프로그램', { width: '28%' }],
      ['doc_status', '서류 제출 상태', { width: '12%' }],
      ['note', '특이사항', { width: '21%' }],
      ['completed', '완료', { width: '6%' }]
    ];

    return (
      <div className="table-wrap grid-lined-wrap">
        <table className="grid-lined-table linkage-table" style={{ textAlign: 'center', tableLayout: 'fixed' }}>
          <thead>
            <tr>
              {selectMode && (
                <th style={{ width: '44px', textAlign: 'center', verticalAlign: 'middle' }}>
                  <input
                    type="checkbox"
                    aria-label="전체 선택"
                    checked={rows.length > 0 && rows.every((r) => (selectedIds || []).includes(r.id))}
                    onChange={() => onToggleSelectAllRows?.(rows)}
                  />
                </th>
              )}
              {cols.map(([key, label, colStyle]) => (
                <th
                  key={key}
                  style={{ textAlign: 'center', verticalAlign: 'middle', ...(colStyle || {}) }}
                  className={key === 'completed' ? 'complete-col-th' : ''}
                >
                  <div style={{ display: 'flex', justifyContent: 'center' }}>
                    <SortableHeader
                      label={label}
                      active={linkageSort?.key === key}
                      direction={linkageSort?.direction}
                      onClick={() => onSortLinkage?.(key)}
                    />
                  </div>
                </th>
              ))}
              <th style={{ ...editColStyle, width: '6%' }}>관리</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const meta = parseLinkageMeta(r);
              const displayName = meta.participant_name || participantName(r.participant_id);
              const typeVal = meta.program_type || (getParticipantType
                ? getParticipantType(displayName, meta.program_type)
                : '단기');
              const isChecked = (selectedIds || []).includes(r.id);
              const docSt = getDocStatusStyle(meta.doc_status);

              return (
                <tr key={r.id} className={isChecked ? 'selected-row' : ''}>
                  {selectMode && (
                    <td style={centerCell}>
                      <input
                        type="checkbox"
                        aria-label={`${displayName} 선택`}
                        checked={isChecked}
                        onChange={() => onToggleSelectId?.(r.id)}
                      />
                    </td>
                  )}
                  <td style={centerCell}>
                    <b>{displayName}</b>
                  </td>
                  <td style={centerCell}>
                    {renderInlineCohortSelect(meta.cohort, (nextCohort) =>
                      onUpdateLinkageInline?.(r, { cohort: nextCohort })
                    )}
                  </td>
                  <td style={centerCell}>
                    {renderInlineTypeSelect(typeVal, (nextType) =>
                      onUpdateLinkageInline?.(r, { program_type: nextType })
                    )}
                  </td>
                  <td style={{ ...centerCell, overflow: 'visible' }}>
                    <MultiProgramCellPicker
                      programs={meta.programs}
                      onChangePrograms={(nextPrograms) =>
                        onUpdateLinkageInline?.(r, { programs: nextPrograms })
                      }
                    />
                  </td>
                  <td style={centerCell}>
                    <select
                      className={
                        'inline-table-select doc-status-select ' +
                        (meta.doc_status === '서류 제출완료' ? 'done' : 'pending')
                      }
                      style={{
                        backgroundColor: docSt.bg,
                        color: docSt.text,
                        borderColor: docSt.border,
                        fontWeight: 600,
                        fontSize: '13px',
                        padding: '4px 8px',
                        maxWidth: '100%'
                      }}
                      value={meta.doc_status}
                      onChange={(e) => onChangeLinkageDocStatus?.(r, e.target.value)}
                    >
                      {LINKAGE_DOC_STATUSES.map((st) => (
                        <option key={st} value={st} style={{ backgroundColor: '#ffffff', color: '#1e293b' }}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td style={centerCell}>
                    <InlineEditableTextCell
                      value={meta.note}
                      placeholder="-"
                      onCommit={(nextNote) => onUpdateLinkageInline?.(r, { note: nextNote })}
                    />
                  </td>
                  <td style={centerCell}>
                    <input
                      type="checkbox"
                      className="pure-complete-checkbox"
                      aria-label={`${displayName} 완료 체크`}
                      checked={Boolean(meta.completed)}
                      onChange={() => onToggleLinkageCompleted?.(r)}
                    />
                  </td>
                  <td style={editColStyle}>
                    <div className="row-actions" style={{ justifyContent: 'center' }}>
                      <button
                        type="button"
                        style={{ whiteSpace: 'nowrap' }}
                        onClick={() => onEdit(r, 'consultations')}
                      >
                        수정
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {!rows.length && (
          <Empty text="등록된 사후연계 참여자가 없습니다. 참여자 등록을 눌러 추가해 주세요." />
        )}
      </div>
    );
  }

  if (page === 'followups') {
    const cols = [
      ['name', '이름', { width: '11%' }],
      ['cohort', '기수', { width: '8%' }],
      ['program_type', '유형', { width: '8%' }],
      ['program', '사후연계 프로그램', { width: '31%' }],
      ['round1', '사후관리 1차', { width: '12%' }],
      ['round2', '사후관리 2차', { width: '12%' }],
      ['round3', '사후관리 3차', { width: '12%' }]
    ];

    return (
      <div className="table-wrap grid-lined-wrap">
        <table className="grid-lined-table followup-table" style={{ textAlign: 'center', tableLayout: 'fixed' }}>
          <thead>
            <tr>
              {selectMode && (
                <th style={{ width: '44px', textAlign: 'center', verticalAlign: 'middle' }}>
                  <input
                    type="checkbox"
                    aria-label="전체 선택"
                    checked={rows.length > 0 && rows.every((r) => (selectedIds || []).includes(r.id))}
                    onChange={() => onToggleSelectAllRows?.(rows)}
                  />
                </th>
              )}
              {cols.map(([key, label, colStyle]) => (
                <th
                  key={key}
                  style={{ textAlign: 'center', verticalAlign: 'middle', ...(colStyle || {}) }}
                  className={
                    key === 'round1' || key === 'round2' || key === 'round3'
                      ? 'followup-round-th'
                      : ''
                  }
                >
                  <div style={{ display: 'flex', justifyContent: 'center' }}>
                    <SortableHeader
                      label={label}
                      active={followupSort?.key === key}
                      direction={followupSort?.direction}
                      onClick={() => onSortFollowup?.(key)}
                    />
                  </div>
                </th>
              ))}
              <th style={{ ...editColStyle, width: '6%' }}>관리</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const fu = parseFollowupDates(r);
              const displayName = fu.participant_name || participantName(r.participant_id);
              const typeVal = fu.program_type || (getParticipantType
                ? getParticipantType(displayName, fu.program_type)
                : '단기');
              const rowPrograms =
                fu.programs.length > 0
                  ? fu.programs
                  : getLinkedPrograms
                  ? getLinkedPrograms(displayName, fu.program)
                  : parseProgramsList(fu.program);
              const isChecked = (selectedIds || []).includes(r.id);

              return (
                <tr key={r.id} className={isChecked ? 'selected-row' : ''}>
                  {selectMode && (
                    <td style={centerCell}>
                      <input
                        type="checkbox"
                        aria-label={`${displayName} 선택`}
                        checked={isChecked}
                        onChange={() => onToggleSelectId?.(r.id)}
                      />
                    </td>
                  )}
                  <td style={centerCell}>
                    <b>{displayName}</b>
                  </td>
                  <td style={centerCell}>
                    {renderInlineCohortSelect(fu.cohort, (nextCohort) =>
                      onUpdateFollowupInline?.(r, { cohort: nextCohort })
                    )}
                  </td>
                  <td style={centerCell}>
                    {renderInlineTypeSelect(typeVal, (nextType) =>
                      onUpdateFollowupInline?.(r, { program_type: nextType })
                    )}
                  </td>
                  <td style={{ ...centerCell, overflow: 'visible' }}>
                    <MultiProgramCellPicker
                      programs={rowPrograms}
                      onChangePrograms={(nextPrograms) =>
                        onUpdateFollowupInline?.(r, { programs: nextPrograms })
                      }
                    />
                  </td>
                  <td className="followup-round-td" style={centerCell}>
                    <input
                      type="date"
                      className="inline-date-input followup-round-input"
                      value={fu.round1_date || ''}
                      onChange={(e) => onChangeFollowupRound?.(r, 'round1_date', e.target.value)}
                    />
                  </td>
                  <td className="followup-round-td" style={centerCell}>
                    <input
                      type="date"
                      className="inline-date-input followup-round-input"
                      value={fu.round2_date || ''}
                      onChange={(e) => onChangeFollowupRound?.(r, 'round2_date', e.target.value)}
                    />
                  </td>
                  <td className="followup-round-td" style={centerCell}>
                    <input
                      type="date"
                      className="inline-date-input followup-round-input"
                      value={fu.round3_date || ''}
                      onChange={(e) => onChangeFollowupRound?.(r, 'round3_date', e.target.value)}
                    />
                  </td>
                  <td style={editColStyle}>
                    <div className="row-actions" style={{ justifyContent: 'center' }}>
                      <button
                        type="button"
                        style={{ whiteSpace: 'nowrap' }}
                        onClick={() => onEdit(r, 'followups')}
                      >
                        수정
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {!rows.length && (
          <Empty text="등록된 사후관리 참여자가 없습니다. 참여자 등록을 눌러 추가해 주세요." />
        )}
      </div>
    );
  }

  if (page === 'participants') {
    const cols = [
      ['name', '이름'],
      ['cohort', '기수'],
      ['program_type', '유형'],
      ['status', '상태'],
      ['year', '연도']
    ];

    return (
      <div className="table-wrap grid-lined-wrap">
        <table
          className="grid-lined-table participant-lined-table"
          style={{ fontSize: '15px', textAlign: 'center' }}
        >
          <thead>
            <tr>
              {selectMode && (
                <th style={{ width: '44px', textAlign: 'center', verticalAlign: 'middle', fontSize: '15px' }}>
                  <input
                    type="checkbox"
                    aria-label="전체 참여자 선택"
                    checked={rows.length > 0 && rows.every((r) => (selectedIds || []).includes(r.id))}
                    onChange={() => onToggleSelectAllRows?.(rows)}
                  />
                </th>
              )}
              {cols.map(([colKey, colLabel]) => (
                <th key={colKey} style={{ fontSize: '15px', textAlign: 'center', verticalAlign: 'middle' }}>
                  <div style={{ display: 'flex', justifyContent: 'center' }}>
                    <SortableHeader
                      label={colLabel}
                      active={participantSort?.key === colKey}
                      direction={participantSort?.direction}
                      onClick={() => onSortParticipant?.(colKey)}
                    />
                  </div>
                </th>
              ))}
              <th style={{ ...editColStyle, fontSize: '15px' }}>관리</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const meta = parseParticipantMeta(r);
              const normalizedStatus = normalizeParticipantStatus(r.status || '참여중');
              const statusStyle = getParticipantStatusStyle(normalizedStatus);
              const isChecked = (selectedIds || []).includes(r.id);
              const yearOptions = PARTICIPANT_YEAR_OPTIONS.includes(meta.year)
                ? PARTICIPANT_YEAR_OPTIONS
                : [...PARTICIPANT_YEAR_OPTIONS, meta.year];

              return (
                <tr key={r.id} className={isChecked ? 'selected-row' : ''}>
                  {selectMode && (
                    <td style={{ ...centerCell, fontSize: '15px' }}>
                      <input
                        type="checkbox"
                        aria-label={`${r.name} 선택`}
                        checked={isChecked}
                        onChange={() => onToggleSelectId?.(r.id)}
                      />
                    </td>
                  )}
                  <td style={{ ...centerCell, fontSize: '15px' }}>
                    <InlineEditableTextCell
                      value={r.name || ''}
                      placeholder="-"
                      onCommit={(nextName) => {
                        if (nextName) onUpdateParticipantInline?.(r, { name: nextName });
                      }}
                    />
                  </td>
                  <td style={{ ...centerCell, fontSize: '15px' }}>
                    {renderInlineCohortSelect(r.cohort, (nextCohort) =>
                      onUpdateParticipantInline?.(r, { cohort: nextCohort })
                    )}
                  </td>
                  <td style={{ ...centerCell, fontSize: '15px' }}>
                    {renderInlineTypeSelect(meta.program_type, (nextType) =>
                      onUpdateParticipantInline?.(r, { program_type: nextType })
                    )}
                  </td>
                  <td style={{ ...centerCell, fontSize: '15px' }}>
                    <select
                      className="inline-table-select"
                      aria-label="참여 상태 선택"
                      value={normalizedStatus}
                      onChange={(e) =>
                        onUpdateParticipantInline?.(r, { status: e.target.value })
                      }
                      style={{
                        backgroundColor: statusStyle.bg,
                        color: statusStyle.text,
                        border: `1px solid ${statusStyle.border}`,
                        borderRadius: '999px',
                        padding: '3px 10px',
                        fontWeight: 700,
                        fontSize: '14px',
                        cursor: 'pointer',
                        textAlign: 'center'
                      }}
                    >
                      {PARTICIPANT_STATUS_OPTIONS.map((stOpt) => (
                        <option
                          key={stOpt}
                          value={stOpt}
                          style={{ backgroundColor: '#ffffff', color: '#1e293b' }}
                        >
                          {stOpt}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td style={{ ...centerCell, fontSize: '15px' }}>
                    <select
                      className="inline-table-select"
                      aria-label="연도 선택"
                      value={meta.year}
                      onChange={(e) =>
                        onUpdateParticipantInline?.(r, { year: e.target.value })
                      }
                      style={{
                        backgroundColor: '#f1f5f9',
                        color: '#334155',
                        border: '1px solid #cbd5e1',
                        borderRadius: '999px',
                        padding: '3px 10px',
                        fontWeight: 600,
                        fontSize: '14px',
                        cursor: 'pointer',
                        textAlign: 'center'
                      }}
                    >
                      {yearOptions.map((yr) => (
                        <option key={yr} value={yr} style={{ backgroundColor: '#ffffff', color: '#1e293b' }}>
                          {yr}년
                        </option>
                      ))}
                    </select>
                  </td>
                  <td style={{ ...editColStyle, fontSize: '15px' }}>
                    <div className="row-actions" style={{ justifyContent: 'center' }}>
                      <button
                        type="button"
                        style={{ fontSize: '14px', padding: '5px 10px', whiteSpace: 'nowrap' }}
                        onClick={() => onEdit(r)}
                      >
                        수정
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {!rows.length && <Empty text="등록된 참여자가 없습니다. 참여자 등록을 눌러 추가해 주세요." />}
      </div>
    );
  }

  if (page === 'managers') {
    const cols = [
      ['name', '담당자명'],
      ['role', '담당 역할'],
      ['memo', '비고']
    ];

    return (
      <div className="table-wrap grid-lined-wrap">
        <table className="grid-lined-table" style={{ textAlign: 'center' }}>
          <thead>
            <tr>
              {selectMode && (
                <th style={{ width: '44px', textAlign: 'center', verticalAlign: 'middle' }}>
                  <input
                    type="checkbox"
                    aria-label="전체 담당자 선택"
                    checked={rows.length > 0 && rows.every((r) => (selectedIds || []).includes(r.id))}
                    onChange={() => onToggleSelectAllRows?.(rows)}
                  />
                </th>
              )}
              {cols.map(([colKey, colLabel]) => (
                <th key={colKey} style={{ textAlign: 'center', verticalAlign: 'middle' }}>
                  <div style={{ display: 'flex', justifyContent: 'center' }}>
                    <SortableHeader
                      label={colLabel}
                      active={managerSort?.key === colKey}
                      direction={managerSort?.direction}
                      onClick={() => onSortManager?.(colKey)}
                    />
                  </div>
                </th>
              ))}
              <th style={editColStyle}>관리</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const isChecked = (selectedIds || []).includes(r.id);
              return (
                <tr key={r.id} className={isChecked ? 'selected-row' : ''}>
                  {selectMode && (
                    <td style={centerCell}>
                      <input
                        type="checkbox"
                        aria-label={`${r.name} 선택`}
                        checked={isChecked}
                        onChange={() => onToggleSelectId?.(r.id)}
                      />
                    </td>
                  )}
                  <td style={centerCell}>
                    <b>{r.name || '-'}</b>
                  </td>
                  <td style={centerCell}>
                    {(() => {
                      const roleSt = getManagerRoleStyle(r.role);
                      return (
                        <span
                          className={
                            'role-badge ' +
                            (String(r.role || '').replace(/\s+/g, '') === '선임매니저' ? 'senior' : 'junior')
                          }
                          style={{
                            backgroundColor: roleSt.bg,
                            color: roleSt.text,
                            border: `1px solid ${roleSt.border}`,
                            fontWeight: String(r.role || '').replace(/\s+/g, '') === '선임매니저' ? 700 : 600,
                            fontSize: '14px'
                          }}
                        >
                          {r.role || '매니저'}
                        </span>
                      );
                    })()}
                  </td>
                  <td style={centerCell}>
                    <span className="truncate">{r.memo || '-'}</span>
                  </td>
                  <td style={editColStyle}>
                    <div className="row-actions" style={{ justifyContent: 'center' }}>
                      <button
                        type="button"
                        style={{ whiteSpace: 'nowrap' }}
                        onClick={() => onEdit(r, 'managers')}
                      >
                        수정
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
        {!rows.length && <Empty text="등록된 담당자가 없습니다. 담당자 등록을 눌러 추가해 주세요." />}
      </div>
    );
  }

  if (page === 'attendance') {
    const attendanceCols = [
      ['attend_date', '일자'],
      ['participant_id', '참여자'],
      ['status', '출결 상태'],
      ['memo', '비고']
    ];

    return (
      <div className="table-wrap grid-lined-wrap">
        <table className="grid-lined-table" style={{ textAlign: 'center' }}>
          <thead>
            <tr>
              {attendanceCols.map(([, colLabel]) => (
                <th key={colLabel} style={{ textAlign: 'center', verticalAlign: 'middle' }}>
                  {colLabel}
                </th>
              ))}
              <th style={editColStyle}>관리</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => (
              <tr key={r.id}>
                <td style={centerCell}>
                  <input
                    type="date"
                    className="inline-date-input"
                    value={r.attend_date || today}
                    onChange={(e) =>
                      onUpdateAttendanceInline?.(r, { attend_date: e.target.value })
                    }
                  />
                </td>
                <td style={centerCell}>
                  <select
                    className="inline-table-select"
                    aria-label="참여자 선택"
                    value={r.participant_id || ''}
                    onChange={(e) =>
                      onUpdateAttendanceInline?.(r, { participant_id: e.target.value })
                    }
                    style={{
                      padding: '4px 8px',
                      borderRadius: '8px',
                      border: '1px solid #cbd5e1',
                      fontWeight: 600,
                      fontSize: '14px',
                      backgroundColor: '#ffffff',
                      cursor: 'pointer'
                    }}
                  >
                    <option value="">참여자 선택</option>
                    {(allParticipants || []).map((p) => (
                      <option key={p.id} value={p.id}>
                        {p.name} ({p.cohort || '1기'})
                      </option>
                    ))}
                  </select>
                </td>
                <td style={centerCell}>
                  <select
                    className="inline-table-select"
                    aria-label="출결 상태 선택"
                    value={r.status || '출석'}
                    onChange={(e) =>
                      onUpdateAttendanceInline?.(r, { status: e.target.value })
                    }
                    style={{
                      padding: '4px 10px',
                      borderRadius: '999px',
                      border: '1px solid #cbd5e1',
                      fontWeight: 700,
                      fontSize: '14px',
                      backgroundColor:
                        r.status === '출석'
                          ? '#DCFCE7'
                          : r.status === '결석'
                          ? '#FEE2E2'
                          : '#FEF3C7',
                      color:
                        r.status === '출석'
                          ? '#166534'
                          : r.status === '결석'
                          ? '#991B1B'
                          : '#92400E',
                      cursor: 'pointer'
                    }}
                  >
                    {ATTENDANCE_STATUS_OPTIONS.map((st) => (
                      <option key={st} value={st} style={{ backgroundColor: '#ffffff', color: '#1e293b' }}>
                        {st}
                      </option>
                    ))}
                  </select>
                </td>
                <td style={centerCell}>
                  <InlineEditableTextCell
                    value={r.memo || ''}
                    placeholder="-"
                    onCommit={(nextMemo) =>
                      onUpdateAttendanceInline?.(r, { memo: nextMemo })
                    }
                  />
                </td>
                <td style={editColStyle}>
                  <div className="row-actions" style={{ justifyContent: 'center' }}>
                    <button type="button" onClick={() => onEdit(r)}>
                      수정
                    </button>
                    <button type="button" className="danger" onClick={() => onDelete(r.id)}>
                      삭제
                    </button>
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
        {!rows.length && <Empty text="등록된 데이터가 없습니다. 새로 등록해 주세요." />}
      </div>
    );
  }

  return (
    <div className="table-wrap">
      <table style={{ textAlign: 'center' }}>
        <thead>
          <tr>
            <th style={editColStyle}>관리</th>
          </tr>
        </thead>
        <tbody>
          {rows.map((r) => (
            <tr key={r.id}>
              <td style={editColStyle}>
                <div className="row-actions" style={{ justifyContent: 'center' }}>
                  <button type="button" onClick={() => onEdit(r)}>
                    수정
                  </button>
                  <button type="button" className="danger" onClick={() => onDelete(r.id)}>
                    삭제
                  </button>
                </div>
              </td>
            </tr>
          ))}
        </tbody>
      </table>
      {!rows.length && <Empty text="등록된 데이터가 없습니다. 새로 등록해 주세요." />}
    </div>
  );
}

function CalendarPage({ rows, month, setMonth, onAdd, onAddOnDate, onEdit }) {
  const [viewMode, setViewMode] = useState('month');
  const [includeWeekends, setIncludeWeekends] = useState(false);
  const [weekAnchor, setWeekAnchor] = useState(() => {
    const [y, m, d] = today.split('-').map(Number);
    return new Date(y, m - 1, d);
  });
  const [selectedCategory, setSelectedCategory] = useState('전체');
  const [listQuery, setListQuery] = useState('');
  const [sortAsc, setSortAsc] = useState(true);
  const [dayModalDate, setDayModalDate] = useState(null);

  const year = month.getFullYear();
  const m = month.getMonth();
  const daysInMonth = new Date(year, m + 1, 0).getDate();
  const items = rows.schedules || [];

  const getDateStr = (d) =>
    `${year}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

  const filteredItems = useMemo(() => {
    return items.filter((s) => {
      if (selectedCategory !== '전체' && (s.category || '기타') !== selectedCategory) {
        return false;
      }
      if (listQuery.trim()) {
        const q = listQuery.trim().toLowerCase();
        const mgrs = extractScheduleManagers(s).join(' ').toLowerCase();
        const hay = [
          s.title || '',
          s.category || '',
          s.location || '',
          s.description || '',
          s.start_at || '',
          mgrs
        ]
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });
  }, [items, selectedCategory, listQuery]);

  const getDaySchedules = (dateStr) => {
    if (!dateStr) return [];
    return filteredItems
      .filter((s) => {
        const startD = s.start_at?.slice(0, 10);
        const endD = s.end_at?.slice(0, 10) || startD;
        if (!startD) return false;
        return dateStr >= startD && dateStr <= endD;
      })
      .sort((a, b) => String(a.start_at || '').localeCompare(String(b.start_at || '')));
  };

  const monthCells = useMemo(() => {
    if (!includeWeekends) {
      const list = [];
      let firstIdx = 0;
      for (let d = 1; d <= daysInMonth; d += 1) {
        const dow = new Date(year, m, d).getDay();
        if (dow >= 1 && dow <= 5) {
          firstIdx = dow - 1;
          break;
        }
      }
      for (let i = 0; i < firstIdx; i += 1) {
        list.push({ dateStr: '', dayNum: null, inMonth: false });
      }
      for (let d = 1; d <= daysInMonth; d += 1) {
        const dow = new Date(year, m, d).getDay();
        if (dow >= 1 && dow <= 5) {
          list.push({ dateStr: getDateStr(d), dayNum: d, inMonth: true });
        }
      }
      while (list.length % 5 !== 0) {
        list.push({ dateStr: '', dayNum: null, inMonth: false });
      }
      return list;
    }

    const startDow = new Date(year, m, 1).getDay();
    const list = [];
    for (let i = 0; i < startDow; i += 1) {
      const prev = new Date(year, m, 1 - (startDow - i));
      list.push({
        dateStr: formatLocalDate(prev),
        dayNum: prev.getDate(),
        inMonth: false
      });
    }
    for (let d = 1; d <= daysInMonth; d += 1) {
      list.push({
        dateStr: getDateStr(d),
        dayNum: d,
        inMonth: true
      });
    }
    while (list.length % 7 !== 0) {
      const next = new Date(year, m + 1, list.length - (startDow + daysInMonth) + 1);
      list.push({
        dateStr: formatLocalDate(next),
        dayNum: next.getDate(),
        inMonth: false
      });
    }
    return list;
  }, [year, m, daysInMonth, includeWeekends]);

  const weekCells = useMemo(() => {
    const base = new Date(weekAnchor.getFullYear(), weekAnchor.getMonth(), weekAnchor.getDate());
    const dow = base.getDay();
    const diffToMon = dow === 0 ? -6 : 1 - dow;
    const monday = new Date(base.getFullYear(), base.getMonth(), base.getDate() + diffToMon);
    const countDays = includeWeekends ? 7 : 5;
    const dowLabels = ['일', '월', '화', '수', '목', '금', '토'];
    const out = [];
    for (let i = 0; i < countDays; i += 1) {
      const dt = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
      out.push({
        dateStr: formatLocalDate(dt),
        dayNum: dt.getDate(),
        dowLabel: dowLabels[dt.getDay()],
        inMonth: dt.getMonth() === m && dt.getFullYear() === year
      });
    }
    return out;
  }, [weekAnchor, includeWeekends, m, year]);

  const sortedListRows = useMemo(() => {
    return [...filteredItems].sort((a, b) => {
      const cmp = String(a.start_at || '').localeCompare(String(b.start_at || ''));
      return sortAsc ? cmp : -cmp;
    });
  }, [filteredItems, sortAsc]);

  const dayModalSchedules = useMemo(() => {
    if (!dayModalDate) return [];
    return getDaySchedules(dayModalDate);
  }, [dayModalDate, filteredItems]);

  const handlePrev = () => {
    if (viewMode === 'week') {
      const prevW = new Date(weekAnchor.getFullYear(), weekAnchor.getMonth(), weekAnchor.getDate() - 7);
      setWeekAnchor(prevW);
      setMonth(new Date(prevW.getFullYear(), prevW.getMonth(), 1));
    } else {
      setMonth(new Date(year, m - 1, 1));
    }
  };

  const handleNext = () => {
    if (viewMode === 'week') {
      const nextW = new Date(weekAnchor.getFullYear(), weekAnchor.getMonth(), weekAnchor.getDate() + 7);
      setWeekAnchor(nextW);
      setMonth(new Date(nextW.getFullYear(), nextW.getMonth(), 1));
    } else {
      setMonth(new Date(year, m + 1, 1));
    }
  };

  const handleToday = () => {
    const [ty, tm, td] = today.split('-').map(Number);
    setMonth(new Date(ty, tm - 1, 1));
    setWeekAnchor(new Date(ty, tm - 1, td));
  };

  const renderEventCard = (s, compact = true) => {
    const st = getCategoryStyle(s.category);
    const mgrs = extractScheduleManagers(s);
    const timeLabel = formatScheduleTimeRange(s);
    const locLabel = s.location || '-';
    const countLabel = Number(s.expected_count) > 0 ? `${s.expected_count}명` : '-';
    const mgrLabel = mgrs.length > 0 ? mgrs.join(', ') : '-';

    return (
      <button
        type="button"
        className={'calendar-event-rich ' + (compact ? 'is-month-card' : 'is-week-card')}
        key={s.id}
        style={{
          backgroundColor: st.bg,
          borderLeftColor: st.border,
          color: st.text
        }}
        onClick={(e) => {
          e.stopPropagation();
          onEdit(s);
        }}
        title={`${s.title} (${s.category || '기타'})`}
      >
        <div className="cal-ev-header">
          <span
            className="cal-ev-cat"
            style={{
              backgroundColor: st.badgeBg,
              color: st.badgeText
            }}
          >
            {s.category || '기타'}
          </span>
          {timeLabel && <span className="cal-ev-time">{timeLabel}</span>}
        </div>

        <div className="cal-ev-title">{s.title}</div>

        <div className="cal-ev-meta-stack">
          <div className="cal-ev-meta-row">
            <span className="cal-ev-meta-cell">
              <MapPin size={12} />
              <span>{locLabel}</span>
            </span>
            <span className="cal-ev-meta-cell">
              <Users size={12} />
              <span>{countLabel}</span>
            </span>
          </div>
          <div className="cal-ev-meta-row">
            <span className="cal-ev-meta-cell">
              <UserCheck size={12} />
              <span>{mgrLabel}</span>
            </span>
          </div>
        </div>

        {!compact && s.description && (
          <div className="cal-ev-desc">{s.description}</div>
        )}
      </button>
    );
  };

  const panelTitle =
    viewMode === 'week' && weekCells.length
      ? `${weekCells[0].dateStr.slice(0, 4)}년 ${Number(weekCells[0].dateStr.slice(5, 7))}월 주간 일정`
      : `${year}년 ${m + 1}월`;

  const panelSub =
    viewMode === 'week' && weekCells.length
      ? `${weekCells[0].dateStr} ~ ${weekCells[weekCells.length - 1].dateStr} · 날짜별 일정 및 세부 시간 확인`
      : viewMode === 'list'
      ? `전체 ${sortedListRows.length}건 일정 목록`
      : '월간 일정 캘린더 · 하루 3건 이상은 +N개 더보기 표시';

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">SCHEDULE CALENDAR</p>
          <h1>사업단 일정</h1>
          <p className="muted">
            날짜 칸을 눌러 전체 일정 확인·일정 추가를 할 수 있고, 일정을 클릭해 상세 확인·수정·삭제할 수 있습니다.
          </p>
        </div>
        <button type="button" className="primary" onClick={onAdd}>
          <Plus size={17} /> 일정 등록
        </button>
      </div>

      <div className="calendar-panel">
        <div className="calendar-head">
          <div>
            <h2>{panelTitle}</h2>
            <p>{panelSub}</p>
          </div>

          <div className="schedule-toolbar-controls">
            <div className="calendar-legend" role="group" aria-label="일정 유형 필터">
              <button
                type="button"
                className={'legend-filter-chip ' + (selectedCategory === '전체' ? 'active' : '')}
                onClick={() => setSelectedCategory('전체')}
              >
                전체
              </button>
              {SCHEDULE_CATEGORIES.map((cat) => {
                const st = getCategoryStyle(cat);
                const active = selectedCategory === cat;
                return (
                  <button
                    type="button"
                    key={cat}
                    className={'legend-pill legend-filter-chip ' + (active ? 'active' : '')}
                    style={{
                      backgroundColor: st.badgeBg,
                      color: st.badgeText,
                      borderColor: active ? st.text : st.border
                    }}
                    onClick={() => setSelectedCategory((prev) => (prev === cat ? '전체' : cat))}
                  >
                    {cat}
                  </button>
                );
              })}
            </div>

            {viewMode !== 'list' && (
              <button
                type="button"
                className={'secondary ' + (includeWeekends ? 'is-toggled-on' : '')}
                onClick={() => setIncludeWeekends((v) => !v)}
              >
                {includeWeekends ? '토·일 포함 (7일)' : '평일만 (월·금)'}
              </button>
            )}

            <div className="view-mode-switch" role="tablist" aria-label="보기 방식 선택">
              <button
                type="button"
                className={'view-mode-btn ' + (viewMode === 'month' ? 'active' : '')}
                onClick={() => setViewMode('month')}
              >
                월간
              </button>
              <button
                type="button"
                className={'view-mode-btn ' + (viewMode === 'week' ? 'active' : '')}
                onClick={() => setViewMode('week')}
              >
                주간
              </button>
              <button
                type="button"
                className={'view-mode-btn ' + (viewMode === 'list' ? 'active' : '')}
                onClick={() => setViewMode('list')}
              >
                목록
              </button>
            </div>

            {viewMode !== 'list' && (
              <div className="month-nav">
                <button type="button" onClick={handlePrev} aria-label="이전">
                  <ChevronLeft />
                </button>
                <button type="button" onClick={handleToday}>
                  오늘
                </button>
                <button type="button" onClick={handleNext} aria-label="다음">
                  <ChevronRight />
                </button>
              </div>
            )}
          </div>
        </div>

        {viewMode === 'month' && (
          <div className={'calendar-grid ' + (!includeWeekends ? 'five-col-weekdays' : '')}>
            {(includeWeekends
              ? ['일', '월', '화', '수', '목', '금', '토']
              : ['월', '화', '수', '목', '금']
            ).map((d) => (
              <div className="weekday" key={d}>
                {d}
              </div>
            ))}

            {monthCells.map((cell, idx) => {
              const isValidDay = Boolean(cell.dateStr);
              const events = isValidDay ? getDaySchedules(cell.dateStr) : [];
              const isTodayCell = isValidDay && cell.dateStr === today;
              const holidayName = isValidDay ? getHolidayName(cell.dateStr) : '';
              const hasMore = events.length > 2;
              const visibleEvents = hasMore ? events.slice(0, 2) : events;
              const remainCount = events.length - visibleEvents.length;

              const cellClasses = [
                'calendar-cell',
                !includeWeekends ? 'weekday-large-cell' : '',
                !isValidDay || !cell.inMonth ? 'outside' : '',
                holidayName ? 'is-holiday-cell' : '',
                isValidDay ? 'clickable-cell' : ''
              ]
                .filter(Boolean)
                .join(' ');

              return (
                <div
                  key={cell.dateStr || `empty-${idx}`}
                  className={cellClasses}
                  onClick={() => {
                    if (!isValidDay) return;
                    if (events.length > 0) {
                      setDayModalDate(cell.dateStr);
                    } else {
                      onAddOnDate(cell.dateStr);
                    }
                  }}
                >
                  <div className="calendar-cell-top">
                    <div style={{ display: 'flex', alignItems: 'center', gap: '6px', flexWrap: 'wrap' }}>
                      <span
                        className={
                          'day-number ' +
                          (isTodayCell ? 'today ' : '') +
                          (holidayName ? 'holiday-num' : '')
                        }
                      >
                        {isValidDay ? cell.dayNum : ''}
                      </span>
                      {holidayName && (
                        <span className="holiday-day-badge">{holidayName}</span>
                      )}
                    </div>
                    {isValidDay && (
                      <button
                        type="button"
                        className="cell-quick-add"
                        title={`${cell.dateStr} 일정 추가`}
                        onClick={(e) => {
                          e.stopPropagation();
                          onAddOnDate(cell.dateStr);
                        }}
                      >
                        <Plus size={12} />
                      </button>
                    )}
                  </div>

                  {isValidDay && visibleEvents.map((s) => renderEventCard(s, true))}

                  {isValidDay && hasMore && (
                    <button
                      type="button"
                      className="more-events-btn"
                      onClick={(e) => {
                        e.stopPropagation();
                        setDayModalDate(cell.dateStr);
                      }}
                    >
                      +{remainCount}개 더보기
                    </button>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {viewMode === 'week' && (
          <div className={'calendar-grid ' + (!includeWeekends ? 'five-col-weekdays' : '')}>
            {weekCells.map((wc) => {
              const events = getDaySchedules(wc.dateStr);
              const isTodayCell = wc.dateStr === today;

              return (
                <div
                  key={wc.dateStr}
                  className="calendar-cell week-detail-cell clickable-cell"
                  onClick={() => {
                    if (events.length > 0) {
                      setDayModalDate(wc.dateStr);
                    } else {
                      onAddOnDate(wc.dateStr);
                    }
                  }}
                >
                  <div className="calendar-cell-top week-cell-top">
                    <div className="week-day-header">
                      <span className="week-dow-label">{wc.dowLabel}</span>
                      <span className={'day-number ' + (isTodayCell ? 'today' : '')}>
                        {wc.dayNum}
                      </span>
                      <span className="week-date-sub">{wc.dateStr.slice(5)}</span>
                    </div>
                    <button
                      type="button"
                      className="cell-quick-add"
                      title={`${wc.dateStr} 일정 추가`}
                      onClick={(e) => {
                        e.stopPropagation();
                        onAddOnDate(wc.dateStr);
                      }}
                    >
                      <Plus size={12} />
                    </button>
                  </div>

                  {events.length > 0 ? (
                    events.map((s) => renderEventCard(s, false))
                  ) : (
                    <div className="week-empty-hint">일정 없음</div>
                  )}
                </div>
              );
            })}
          </div>
        )}

        {viewMode === 'list' && (
          <div className="schedule-list-view">
            <div className="toolbar">
              <div className="search">
                <Search size={17} />
                <input
                  value={listQuery}
                  onChange={(e) => setListQuery(e.target.value)}
                  placeholder="일정명, 장소, 담당자, 내용 검색"
                />
              </div>
              <div style={{ display: 'flex', alignItems: 'center', gap: '8px' }}>
                <button
                  type="button"
                  className="secondary"
                  onClick={() => setSortAsc((v) => !v)}
                >
                  날짜순 {sortAsc ? '↑' : '↓'}
                </button>
                <span className="count">
                  총 <b>{sortedListRows.length}</b>건
                </span>
              </div>
            </div>

            <div className="table-wrap">
              <table className="grid-lined-table">
                <thead>
                  <tr>
                    <th>일시</th>
                    <th>구분</th>
                    <th>일정명</th>
                    <th>장소</th>
                    <th>인원</th>
                    <th>담당자</th>
                    <th>관리</th>
                  </tr>
                </thead>
                <tbody>
                  {sortedListRows.map((s) => {
                    const st = getCategoryStyle(s.category);
                    const mgrs = extractScheduleManagers(s);
                    const timeLabel = formatScheduleTimeRange(s);
                    return (
                      <tr key={s.id}>
                        <td style={{ whiteSpace: 'nowrap', fontVariantNumeric: 'tabular-nums' }}>
                          <b>{s.start_at?.slice(0, 10) || '-'}</b>
                          {timeLabel && (
                            <div style={{ fontSize: '12px', color: 'var(--text-muted)' }}>
                              {timeLabel}
                            </div>
                          )}
                        </td>
                        <td>
                          <span
                            className="type-color-badge"
                            style={{
                              backgroundColor: st.badgeBg,
                              color: st.badgeText,
                              borderColor: st.border
                            }}
                          >
                            {s.category || '기타'}
                          </span>
                        </td>
                        <td>
                          <b>{s.title}</b>
                          {s.description && (
                            <span className="truncate" title={s.description}>
                              {s.description}
                            </span>
                          )}
                        </td>
                        <td>{s.location || '-'}</td>
                        <td style={{ fontVariantNumeric: 'tabular-nums' }}>
                          {Number(s.expected_count) > 0 ? `${s.expected_count}명` : '-'}
                        </td>
                        <td>{mgrs.length > 0 ? mgrs.join(', ') : '-'}</td>
                        <td>
                          <div className="row-actions">
                            <button type="button" onClick={() => onEdit(s)}>
                              수정
                            </button>
                          </div>
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
              {!sortedListRows.length && <Empty text="조건에 맞는 일정이 없습니다." />}
            </div>
          </div>
        )}
      </div>

      {dayModalDate && (
        <div
          className="modal-backdrop"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setDayModalDate(null);
          }}
        >
          <div className="modal">
            <div className="modal-head">
              <div>
                <p className="eyebrow">DAILY SCHEDULES</p>
                <h2>
                  {formatKoreanDateShort(dayModalDate)} ({dayModalDate}) · {dayModalSchedules.length}건
                </h2>
              </div>
              <button type="button" className="icon-btn" onClick={() => setDayModalDate(null)}>
                <X />
              </button>
            </div>

            <div className="day-detail-modal-list">
              {dayModalSchedules.map((s) => renderEventCard(s, false))}
            </div>

            <div className="modal-actions between">
              <button
                type="button"
                className="secondary"
                onClick={() => {
                  const target = dayModalDate;
                  setDayModalDate(null);
                  onAddOnDate(target);
                }}
              >
                <Plus size={15} /> 이 날짜에 일정 추가
              </button>
              <button
                type="button"
                className="primary"
                onClick={() => setDayModalDate(null)}
              >
                닫기
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

function Stats({ rows }) {
  const total = rows.participants.length,
    completed = rows.participants.filter((p) => p.status === '수료' || normalizeParticipantStatus(p.status) === '조기 수료').length,
    active = rows.participants.filter((p) => p.status === '참여중').length;
  const attendanceTotal = rows.attendance.length,
    attended = rows.attendance.filter((a) => a.status === '출석' || a.status === '지각' || a.status === '조퇴').length;
  const rate = attendanceTotal ? Math.round((attended / attendanceTotal) * 100) : 0;
  const cohorts = [...new Set(rows.participants.map((p) => p.cohort).filter(Boolean))];

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">PERFORMANCE OVERVIEW</p>
          <h1>성과 통계</h1>
          <p className="muted">등록된 사업 데이터를 기준으로 주요 운영 지표를 확인합니다.</p>
        </div>
      </div>
      <div className="stat-grid">
        <StatCard label="전체 참여자" value={total} unit="명" note="누적 등록 인원" icon={Users} />
        <StatCard label="현재 참여중" value={active} unit="명" note="참여 상태 기준" icon={UserRound} />
        <StatCard
          label="수료 인원"
          value={completed}
          unit="명"
          note={total ? `수료 비율 ${Math.round((completed / total) * 100)}%` : '등록 데이터 없음'}
          icon={GraduationCap}
        />
        <StatCard label="출석률" value={rate} unit="%" note={`${attended}건 / 전체 ${attendanceTotal}건`} icon={ClipboardCheck} />
      </div>
      <div className="dashboard-grid">
        <section className="panel">
          <div className="panel-head">
            <div>
              <h2>기수별 참여자 현황</h2>
              <p>등록된 참여자 기준</p>
            </div>
          </div>
          {cohorts.length ? (
            cohorts.map((c) => {
              const n = rows.participants.filter((p) => p.cohort === c).length;
              return (
                <div className="bar-row" key={c}>
                  <span>{c}</span>
                  <div className="bar-track">
                    <i style={{ width: `${total ? (n / total) * 100 : 0}%` }} />
                  </div>
                  <b>{n}명</b>
                </div>
              );
            })
          ) : (
            <Empty text="참여자 데이터가 없습니다." />
          )}
        </section>
        <section className="panel">
          <div className="panel-head">
            <div>
              <h2>업무 실적 요약</h2>
              <p>현재 데이터베이스에 등록된 건수</p>
            </div>
          </div>
          {[
            ['사업단 일정', rows.schedules.length],
            ['출결 기록', rows.attendance.length],
            ['사후연계', rows.consultations.length],
            ['사후관리', rows.followups.length],
            ['등록 담당자', rows.managers.length]
          ].map(([l, n]) => (
            <div className="summary-line" key={l}>
              <span>{l}</span>
              <b>{n}건</b>
            </div>
          ))}
        </section>
      </div>
      <p className="tiny muted footnote">
        ※ 현재 통계는 사이트에 입력된 데이터만 집계합니다. 공식 실적 산식과 목표 대비 달성률은 사업단 기준을 확인한 뒤 추가 설정할 수 있습니다.
      </p>
    </>
  );
}


function ParticipantManagementSection({
  pageTitle,
  participants = [],
  consultations = [],
  cohortOptions = [],
  onOpenNew,
  onOpenEdit,
  onDeleteRow,
  onUpdateInline,
  selectMode,
  selectedIds = [],
  onToggleSelectMode,
  onToggleSelectId,
  onToggleSelectAllRows,
  onBulkDeleteRows
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [cohortFilter, setCohortFilter] = useState('ALL');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [yearFilter, setYearFilter] = useState('ALL');
  const [firstDateFilter, setFirstDateFilter] = useState('ALL');

  const [selectedId, setSelectedId] = useState(() => participants[0]?.id || null);
  const [detailTab, setDetailTab] = useState('basic');

  useEffect(() => {
    if (!participants.length) {
      setSelectedId(null);
      return;
    }
    if (selectedId && !participants.some((p) => p.id === selectedId)) {
      setSelectedId(participants[0]?.id || null);
    }
  }, [participants, selectedId]);

  const getFirstConsultDate = (p) => {
    let parsedMemo = {};
    if (p?.memo && typeof p.memo === 'string' && p.memo.trim().startsWith('{')) {
      try {
        parsedMemo = JSON.parse(p.memo);
      } catch (_) {}
    }
    const raw =
      p?.first_consult_date ||
      parsedMemo.first_consult_date ||
      (p?.created_at ? String(p.created_at).slice(0, 10) : '');
    return normalizeDateInput(raw) || (raw ? String(raw).slice(0, 10) : '-');
  };

  const getPhone = (p) => {
    if (p?.phone) return p.phone;
    if (p?.memo && typeof p.memo === 'string' && p.memo.trim().startsWith('{')) {
      try {
        const parsed = JSON.parse(p.memo);
        if (parsed.phone) return parsed.phone;
      } catch (_) {}
    }
    return '-';
  };

  const filterOptions = useMemo(() => {
    const cohorts = Array.from(
      new Set([
        ...(cohortOptions || []),
        ...participants.map((p) => String(p.cohort || '').trim()).filter(Boolean)
      ])
    );
    const types = Array.from(
      new Set([
        ...PARTICIPANT_TYPE_OPTIONS,
        ...participants.map((p) => parseParticipantMeta(p).program_type).filter(Boolean)
      ])
    );
    const years = Array.from(
      new Set([
        ...PARTICIPANT_YEAR_OPTIONS,
        ...participants.map((p) => parseParticipantMeta(p).year).filter(Boolean)
      ])
    ).sort((a, b) => Number(b) - Number(a));

    const firstDates = Array.from(
      new Set(
        participants
          .map((p) => getFirstConsultDate(p))
          .filter((d) => d && d !== '-')
      )
    ).sort((a, b) => b.localeCompare(a));

    return { cohorts, types, years, firstDates };
  }, [participants, cohortOptions]);

  const filteredParticipants = useMemo(() => {
    return participants.filter((p) => {
      const meta = parseParticipantMeta(p);
      const fDate = getFirstConsultDate(p);
      const phone = getPhone(p);

      const q = searchQuery.trim().toLowerCase();
      const matchSearch =
        !q ||
        [p.name, p.cohort, meta.program_type, meta.year, fDate, meta.note, phone]
          .filter(Boolean)
          .some((v) => String(v).toLowerCase().includes(q));

      const matchCohort = cohortFilter === 'ALL' || String(p.cohort || '') === cohortFilter;
      const matchType = typeFilter === 'ALL' || meta.program_type === typeFilter;
      const matchYear = yearFilter === 'ALL' || meta.year === yearFilter;
      const matchFirstDate = firstDateFilter === 'ALL' || fDate === firstDateFilter;

      return matchSearch && matchCohort && matchType && matchYear && matchFirstDate;
    });
  }, [participants, searchQuery, cohortFilter, typeFilter, yearFilter, firstDateFilter]);

  const selectedParticipant = useMemo(() => {
    if (!selectedId) return null;
    return participants.find((p) => p.id === selectedId) || null;
  }, [participants, selectedId]);

  const selectedParticipantLogs = useMemo(() => {
    if (!selectedParticipant) return [];
    return (consultations || []).filter((c) => {
      if (c.participant_id && c.participant_id === selectedParticipant.id) return true;
      const meta = parseLinkageMeta(c);
      return (
        String(meta.participant_name || '').trim() === String(selectedParticipant.name || '').trim()
      );
    });
  }, [consultations, selectedParticipant]);

  const hasActiveFilter =
    Boolean(searchQuery.trim()) ||
    cohortFilter !== 'ALL' ||
    typeFilter !== 'ALL' ||
    yearFilter !== 'ALL' ||
    firstDateFilter !== 'ALL';

  const resetFilters = () => {
    setSearchQuery('');
    setCohortFilter('ALL');
    setTypeFilter('ALL');
    setYearFilter('ALL');
    setFirstDateFilter('ALL');
  };

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">DATA MANAGEMENT</p>
          <h1>{pageTitle}</h1>
          <p className="muted">전체 참여자 현황 및 상세 정보를 통합 관리합니다.</p>
        </div>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
          <button type="button" className="primary" onClick={onOpenNew}>
            <Plus size={17} /> 참여자 등록
          </button>

          <button
            type="button"
            className={selectMode ? 'danger' : 'secondary'}
            onClick={onToggleSelectMode}
          >
            <Trash2 size={16} /> {selectMode ? '선택 취소' : '삭제'}
          </button>

          {selectMode && selectedIds.length > 0 && (
            <button type="button" className="danger" onClick={onBulkDeleteRows}>
              <Trash2 size={16} /> 선택 {selectedIds.length}건 삭제
            </button>
          )}
        </div>
      </div>

      {/* 1. 제목 아래 4칸 (파랑 / 빨강 / 초록 / 노랑 · 세부내용 추후 추가용) */}
      <div className="pm-kpi-grid">
        <div className="pm-kpi-card tone-blue">
          <div className="pm-kpi-head">
            <span className="pm-kpi-icon">
              <Sparkles size={18} />
            </span>
            <h3>수목오후반</h3>
          </div>
          <div className="pm-kpi-body">
            <span className="pm-kpi-placeholder">세부내용 추가 예정</span>
          </div>
        </div>

        <div className="pm-kpi-card tone-red">
          <div className="pm-kpi-head">
            <span className="pm-kpi-icon">
              <Users size={18} />
            </span>
            <h3>전체 참여자</h3>
          </div>
          <div className="pm-kpi-body">
            <strong className="pm-kpi-number">
              {participants.length}
              <small>명</small>
            </strong>
            <span className="pm-kpi-placeholder">세부내용 추가 예정</span>
          </div>
        </div>

        <div className="pm-kpi-card tone-green">
          <div className="pm-kpi-head">
            <span className="pm-kpi-icon">
              <CheckCircle2 size={18} />
            </span>
            <h3>밀착상담 출석률</h3>
          </div>
          <div className="pm-kpi-body">
            <span className="pm-kpi-placeholder">세부내용 추가 예정</span>
          </div>
        </div>

        <div className="pm-kpi-card tone-yellow">
          <div className="pm-kpi-head">
            <span className="pm-kpi-icon">
              <Award size={18} />
            </span>
            <h3>수료 완료</h3>
          </div>
          <div className="pm-kpi-body">
            <span className="pm-kpi-placeholder">세부내용 추가 예정</span>
          </div>
        </div>
      </div>

      {/* 2. 열별 필터 바 (기수 / 유형 / 연도 / 최초 상담일) */}
      <div className="crm-filter-bar">
        <div className="search">
          <Search size={17} />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="이름, 기수, 유형, 연도, 최초 상담일 검색..."
          />
        </div>

        <select
          className="crm-filter-select"
          aria-label="기수 필터"
          value={cohortFilter}
          onChange={(e) => setCohortFilter(e.target.value)}
        >
          <option value="ALL">기수 전체</option>
          {filterOptions.cohorts.map((c) => (
            <option key={c} value={c}>
              {c}
            </option>
          ))}
        </select>

        <select
          className="crm-filter-select"
          aria-label="유형 필터"
          value={typeFilter}
          onChange={(e) => setTypeFilter(e.target.value)}
        >
          <option value="ALL">유형 전체</option>
          {filterOptions.types.map((t) => (
            <option key={t} value={t}>
              {t}
            </option>
          ))}
        </select>

        <select
          className="crm-filter-select"
          aria-label="연도 필터"
          value={yearFilter}
          onChange={(e) => setYearFilter(e.target.value)}
        >
          <option value="ALL">연도 전체</option>
          {filterOptions.years.map((y) => (
            <option key={y} value={y}>
              {y}년
            </option>
          ))}
        </select>

        <select
          className="crm-filter-select"
          aria-label="최초 상담일 필터"
          value={firstDateFilter}
          onChange={(e) => setFirstDateFilter(e.target.value)}
        >
          <option value="ALL">최초 상담일 전체</option>
          {filterOptions.firstDates.map((d) => (
            <option key={d} value={d}>
              {d}
            </option>
          ))}
        </select>

        {hasActiveFilter && (
          <button type="button" className="text-button" onClick={resetFilters}>
            필터 초기화
          </button>
        )}
      </div>

      {/* 3. 아래 두 칸 분할: 좌측 테이블(이름·기수·유형·연도·최초 상담일·상세) + 우측 상세정보 확인 칸 */}
      <div className={`pm-split-workspace ${selectedParticipant ? 'has-inspector' : ''}`}>
        <div className="table-wrap grid-lined-wrap pm-table-box">
          <table className="grid-lined-table" style={{ textAlign: 'center' }}>
            <thead>
              <tr>
                {selectMode && (
                  <th style={{ width: '44px', textAlign: 'center', verticalAlign: 'middle' }}>
                    <input
                      type="checkbox"
                      aria-label="전체 선택"
                      checked={
                        filteredParticipants.length > 0 &&
                        filteredParticipants.every((p) => selectedIds.includes(p.id))
                      }
                      onChange={() => onToggleSelectAllRows?.(filteredParticipants)}
                    />
                  </th>
                )}
                <th style={{ textAlign: 'center', verticalAlign: 'middle' }}>이름</th>
                <th style={{ textAlign: 'center', verticalAlign: 'middle' }}>기수</th>
                <th style={{ textAlign: 'center', verticalAlign: 'middle' }}>유형</th>
                <th style={{ textAlign: 'center', verticalAlign: 'middle' }}>연도</th>
                <th style={{ textAlign: 'center', verticalAlign: 'middle' }}>최초 상담일</th>
                <th style={{ textAlign: 'center', verticalAlign: 'middle' }}>상세</th>
              </tr>
            </thead>
            <tbody>
              {filteredParticipants.length === 0 ? (
                <tr>
                  <td colSpan={selectMode ? 7 : 6} className="empty">
                    조건에 일치하는 참여자가 없습니다.
                  </td>
                </tr>
              ) : (
                filteredParticipants.map((p) => {
                  const meta = parseParticipantMeta(p);
                  const fDate = getFirstConsultDate(p);
                  const cohortSt = getCohortStyle(p.cohort);
                  const typeSt = getParticipantTypeStyle(meta.program_type);
                  const isViewing = selectedParticipant?.id === p.id;
                  const isChecked = selectedIds.includes(p.id);

                  return (
                    <tr
                      key={p.id}
                      className={`clickable-row ${isViewing ? 'active-row' : ''} ${
                        isChecked ? 'selected-row' : ''
                      }`}
                      onClick={() => setSelectedId(p.id)}
                    >
                      {selectMode && (
                        <td
                          style={{ textAlign: 'center', verticalAlign: 'middle' }}
                          onClick={(e) => e.stopPropagation()}
                        >
                          <input
                            type="checkbox"
                            aria-label={`${p.name} 선택`}
                            checked={isChecked}
                            onChange={() => onToggleSelectId?.(p.id)}
                          />
                        </td>
                      )}
                      <td style={{ textAlign: 'center', verticalAlign: 'middle' }}>
                        <b>{p.name || '-'}</b>
                      </td>
                      <td style={{ textAlign: 'center', verticalAlign: 'middle' }}>
                        <span
                          className="type-color-badge"
                          style={{
                            backgroundColor: cohortSt.bg,
                            color: cohortSt.text,
                            borderColor: cohortSt.border
                          }}
                        >
                          {p.cohort || '-'}
                        </span>
                      </td>
                      <td style={{ textAlign: 'center', verticalAlign: 'middle' }}>
                        <span
                          className="type-color-badge"
                          style={{
                            backgroundColor: typeSt.bg,
                            color: typeSt.text,
                            borderColor: typeSt.border
                          }}
                        >
                          {meta.program_type || '-'}
                        </span>
                      </td>
                      <td style={{ textAlign: 'center', verticalAlign: 'middle' }}>
                        {meta.year ? `${meta.year}년` : '-'}
                      </td>
                      <td style={{ textAlign: 'center', verticalAlign: 'middle' }}>{fDate}</td>
                      <td
                        style={{ textAlign: 'center', verticalAlign: 'middle' }}
                        onClick={(e) => e.stopPropagation()}
                      >
                        <button
                          type="button"
                          className={`profile-open-btn ${isViewing ? 'is-viewing' : ''}`}
                          onClick={() => {
                            setSelectedId(p.id);
                            setDetailTab('basic');
                          }}
                        >
                          보기
                        </button>
                      </td>
                    </tr>
                  );
                })
              )}
            </tbody>
          </table>
          <div className="pm-table-footer">
            <span>
              총 <b>{filteredParticipants.length}</b>명 표시 (전체 {participants.length}명)
            </span>
          </div>
        </div>

        {/* 우측 상세정보 확인 칸 */}
        {selectedParticipant && (
          <aside className="panel pm-inspector-panel">
            <div className="pm-inspector-head">
              <div className="pm-inspector-profile">
                <div className="pm-inspector-avatar">
                  {selectedParticipant.name?.slice(0, 1) || '참'}
                </div>
                <div>
                  <div className="pm-inspector-title-row">
                    <h2>{selectedParticipant.name}</h2>
                    {selectedParticipant.cohort && (
                      <span
                        className="type-color-badge"
                        style={{
                          backgroundColor: getCohortStyle(selectedParticipant.cohort).bg,
                          color: getCohortStyle(selectedParticipant.cohort).text,
                          borderColor: getCohortStyle(selectedParticipant.cohort).border
                        }}
                      >
                        {selectedParticipant.cohort}
                      </span>
                    )}
                    <span
                      className="type-color-badge"
                      style={{
                        backgroundColor: getParticipantStatusStyle(selectedParticipant.status).bg,
                        color: getParticipantStatusStyle(selectedParticipant.status).text,
                        borderColor: getParticipantStatusStyle(selectedParticipant.status).border
                      }}
                    >
                      {normalizeParticipantStatus(selectedParticipant.status)}
                    </span>
                  </div>
                  <p className="muted" style={{ fontSize: 13, margin: '4px 0 0' }}>
                    {parseParticipantMeta(selectedParticipant).year}년 ·{' '}
                    {parseParticipantMeta(selectedParticipant).program_type}
                  </p>
                </div>
              </div>

              <div style={{ display: 'flex', gap: '6px' }}>
                <button
                  type="button"
                  className="secondary"
                  style={{ padding: '5px 10px', fontSize: '12.5px' }}
                  onClick={() => onOpenEdit?.(selectedParticipant, 'participants')}
                >
                  수정
                </button>
                <button
                  type="button"
                  className="icon-btn"
                  title="상세 패널 닫기"
                  onClick={() => setSelectedId(null)}
                >
                  <X size={18} />
                </button>
              </div>
            </div>

            <div className="pm-inspector-tabs">
              {[
                { key: 'basic', label: '기본정보' },
                { key: 'history', label: '연계·상담 이력' },
                { key: 'note', label: '특이사항' }
              ].map((t) => (
                <button
                  key={t.key}
                  type="button"
                  className={`pm-tab-btn ${detailTab === t.key ? 'active' : ''}`}
                  onClick={() => setDetailTab(t.key)}
                >
                  {t.label}
                </button>
              ))}
            </div>

            <div className="pm-inspector-body">
              {detailTab === 'basic' && (
                <div className="pm-info-section">
                  <h4>
                    <FileText size={15} /> 기본정보
                  </h4>
                  <div className="summary-line">
                    <span>이름</span>
                    <b>{selectedParticipant.name || '-'}</b>
                  </div>
                  <div className="summary-line">
                    <span>기수 / 유형</span>
                    <b>
                      {selectedParticipant.cohort || '-'} /{' '}
                      {parseParticipantMeta(selectedParticipant).program_type || '-'}
                    </b>
                  </div>
                  <div className="summary-line">
                    <span>연도</span>
                    <b>{parseParticipantMeta(selectedParticipant).year || '-'}년</b>
                  </div>
                  <div className="summary-line">
                    <span>최초 상담일</span>
                    <b>{getFirstConsultDate(selectedParticipant)}</b>
                  </div>
                  <div className="summary-line">
                    <span>참여 상태</span>
                    <b>{normalizeParticipantStatus(selectedParticipant.status)}</b>
                  </div>
                  <div className="summary-line">
                    <span>연락처</span>
                    <b>{getPhone(selectedParticipant)}</b>
                  </div>
                </div>
              )}

              {detailTab === 'history' && (
                <div className="pm-info-section">
                  <h4>
                    <Clock size={15} /> 연계·상담 이력 ({selectedParticipantLogs.length}건)
                  </h4>
                  {selectedParticipantLogs.length === 0 ? (
                    <Empty text="연결된 사후연계·상담 기록이 없습니다." />
                  ) : (
                    <div className="profile-history-stack">
                      {selectedParticipantLogs.map((log, idx) => {
                        const lm = parseLinkageMeta(log);
                        return (
                          <div key={log.id || idx} className="profile-history-card">
                            <div className="profile-history-head">
                              <span>{log.consulted_at || '-'}</span>
                              <span className="pill">{lm.program || '없음'}</span>
                            </div>
                            <p>{lm.note || '메모 없음'}</p>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {detailTab === 'note' && (
                <div className="pm-info-section">
                  <h4>특이사항 메모</h4>
                  <div className="profile-history-card">
                    <p>
                      {parseParticipantMeta(selectedParticipant).note ||
                        '등록된 특이사항이 없습니다.'}
                    </p>
                  </div>
                </div>
              )}
            </div>
          </aside>
        )}
      </div>
    </>
  );
}

export default App;

