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
  RotateCcw,
  ExternalLink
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
const LINKAGE_SELECTABLE_PROGRAMS = [
  '국민취업지원제도',
  '미래내일 일경험',
  '직업훈련',
  '구직자 도약 패키지'
];

const LINKAGE_DOC_STATUSES = ['제출완료', '제출예정', '미제출'];
const LINKAGE_EMP_STATUSES = ['취업', '취업 준비', '미취업'];
const LINKAGE_MANAGE_STATUSES = ['관리 중', '관리 완료'];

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

const LINKAGE_PROGRAM_DOT_PALETTE = {
  '없음': { bg: '#F1F5F9', text: '#475569', dot: '#94A3B8', border: '#E2E8F0' },
  '국민취업지원제도': { bg: '#EFF6FF', text: '#1D4ED8', dot: '#2563EB', border: '#DBEAFE' },
  '직업훈련': { bg: '#ECFDF5', text: '#047857', dot: '#10B981', border: '#D1FAE5' },
  '미래내일 일경험': { bg: '#FFF7ED', text: '#C2410C', dot: '#F97316', border: '#FFEDD5' },
  '구직자 도약 패키지': { bg: '#FDF2F8', text: '#BE185D', dot: '#EC4899', border: '#FCE7F3' }
};

const getLinkageProgramChipStyle = (prog) =>
  LINKAGE_PROGRAM_DOT_PALETTE[String(prog || '').trim()] || {
    bg: '#EFF6FF',
    text: '#1D4ED8',
    dot: '#3B82F6',
    border: '#DBEAFE'
  };

const normalizeLinkageDocStatus = (val) => {
  const s = String(val || '').trim();
  if (s === '제출완료' || s === '서류 제출완료') return '제출완료';
  if (s === '제출예정') return '제출예정';
  return '미제출';
};

const normalizeLinkageEmpStatus = (val, completed = false) => {
  const s = String(val || '').trim();
  if (s === '취업' || s === '취업/연계 완료' || s === '취업완료') return '취업';
  if (s === '취업 준비' || s === '진행중' || s === '구직중') return '취업 준비';
  if (s === '미취업') return '미취업';
  return completed ? '취업' : '미취업';
};

const formatDotDate = (raw) => {
  const str = String(raw || '').trim();
  if (!str) return '-';
  const m = str.match(/(\d{4})[-./](\d{1,2})[-./](\d{1,2})/);
  if (!m) return str;
  return `${m[1]}.${m[2].padStart(2, '0')}.${m[3].padStart(2, '0')}`;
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
const COUNSELING_TYPE_OPTIONS = ['초기상담', '정기상담', '진로상담', '취업상담', '위기개입', '기타'];

const PARTICIPANT_TYPE_PALETTE = {
  '단기': { bg: '#EADFD2', text: '#6B4226', border: '#D4BFA8' },
  '중기': { bg: '#EAF2D0', text: '#3F6212', border: '#C5D88A' },
  '장기': { bg: '#E8E3F8', text: '#5B21B6', border: '#C4B5FD' }
};

const PARTICIPANT_STATUS_PALETTE = {
  '수료': { bg: '#DCFCE7', text: '#166534', border: '#86EFAC' },
  '참여중': { bg: '#DBEAFE', text: '#1E40AF', border: '#93C5FD' },
  '중도탈락': { bg: '#FEF3C7', text: '#92400E', border: '#FCD34D' },
  '조기 수료': { bg: '#E0F2FE', text: '#0369A1', border: '#7DD3FC' },
  '대기': { bg: '#F1F5F9', text: '#475569', border: '#CBD5E1' }
};

const normalizeParticipantStatus = (rawStatus) => {
  const s = String(rawStatus || '').trim();
  if (!s) return '참여중';
  if (s === '대기') return '조기 수료';
  return s;
};

const isCompletedStatus = (statusVal) => {
  const n = normalizeParticipantStatus(statusVal);
  return n === '수료' || n === '조기 수료';
};

const isDroppedStatus = (statusVal) => {
  const n = normalizeParticipantStatus(statusVal);
  return n === '중도탈락' || n === '중도 종료';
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

  const rawYear = String(
    record?.program_year || record?.year || parsed.year || createdYear || today.slice(0, 4)
  ).trim();
  const year = /^\d{4}$/.test(rawYear) ? rawYear : today.slice(0, 4);

  const rawType = String(
    record?.program_type || parsed.program_type || parsed.type || '단기'
  ).trim();
  const program_type = PARTICIPANT_TYPE_OPTIONS.includes(rawType) ? rawType : '단기';

  const start_date = normalizeDateInput(record?.start_date || parsed.start_date || '');
  const end_date = normalizeDateInput(record?.end_date || parsed.end_date || '');
  const completion_date = normalizeDateInput(
    record?.completion_date || parsed.completion_date || ''
  );
  const note =
    parsed.note !== undefined
      ? String(parsed.note)
      : record?.memo && !String(record.memo).trim().startsWith('{')
      ? String(record.memo)
      : '';

  return {
    year,
    program_type,
    start_date,
    end_date,
    completion_date,
    note
  };
};

// SQL 확장 컬럼 + 기존 memo JSON 동시 기록(Dual-Write)으로 기존 데이터 및 타 메뉴 완벽 호환
const buildParticipantPayload = (srcForm, existingRow = null, managerId = null) => {
  const yearVal = /^\d{4}$/.test(String(srcForm.year || '').trim())
    ? String(srcForm.year).trim()
    : today.slice(0, 4);
  const typeVal = PARTICIPANT_TYPE_OPTIONS.includes(srcForm.program_type)
    ? srcForm.program_type
    : '단기';
  const startDateVal = normalizeDateInput(srcForm.start_date || '');
  const endDateVal = normalizeDateInput(srcForm.end_date || '');
  const completionDateVal = normalizeDateInput(srcForm.completion_date || '');
  const noteVal = String(srcForm.memo ?? '').trim();

  const memoJson = JSON.stringify({
    year: yearVal,
    program_type: typeVal,
    start_date: startDateVal,
    end_date: endDateVal,
    completion_date: completionDateVal,
    note: noteVal
  });

  return {
    name: String(srcForm.name || '').trim(),
    phone: String(srcForm.phone ?? existingRow?.phone ?? '').trim(),
    cohort: String(srcForm.cohort || '1기').trim(),
    manager: String(srcForm.manager ?? existingRow?.manager ?? '').trim(),
    manager_id: managerId !== undefined ? managerId : existingRow?.manager_id || null,
    status: normalizeParticipantStatus(srcForm.status || '참여중'),
    program_year: yearVal,
    program_type: typeVal,
    start_date: startDateVal || null,
    end_date: endDateVal || null,
    completion_date: completionDateVal || null,
    memo: memoJson,
    updated_at: new Date().toISOString()
  };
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
    const [, m, d] = datePart.split('-').map(Number);
    const [y] = datePart.split('-').map(Number);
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
  const employmentStatus = String(
    meta.employment_status || (meta.completed ? '취업/연계 완료' : '진행중')
  ).trim();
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
    employment_status: employmentStatus,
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
  participants: {
    name: '',
    phone: '',
    year: today.slice(0, 4),
    cohort: '1기',
    program_type: '단기',
    manager: '',
    start_date: '',
    end_date: '',
    completion_date: '',
    status: '참여중',
    memo: ''
  },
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
    employment_status: '진행중',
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

  const [extraLogs, setExtraLogs] = useState({
    programLogs: [],
    counselingLogs: [],
    statusLogs: []
  });

  const [siteConfig, setSiteConfig] = useState(DEFAULT_SETTINGS);
  const [savedNotice, setSavedNotice] = useState('');
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [modal, setModal] = useState(false);

  // 참여자 CRM 다중 필터 상태
  const [filters, setFilters] = useState({
    year: 'ALL',
    cohort: 'ALL',
    programType: 'ALL',
    status: 'ALL',
    manager: 'ALL'
  });

  // 참여자 상세 프로필 모달 상태
  const [activeProfileId, setActiveProfileId] = useState(null);
  const [profileTab, setProfileTab] = useState('basic');

  const [form, setForm] = useState({});
  const [editing, setEditing] = useState(null);
  const [mobileNav, setMobileNav] = useState(false);
  const [month, setMonth] = useState(new Date());

  const [batchSortOpen, setBatchSortOpen] = useState({
    participants: false,
    consultations: false,
    followups: false,
    managers: false
  });

  const [participantSort, setParticipantSort] = useState({ key: 'name', direction: 'asc' });
  const [participantBatchRules, setParticipantBatchRules] = useState([
    { key: 'name', direction: 'asc' }
  ]);
  const [participantBatchSortActive, setParticipantBatchSortActive] = useState(false);

  const [linkageSort, setLinkageSort] = useState({ key: 'name', direction: 'asc' });
  const [linkageBatchRules, setLinkageBatchRules] = useState([
    { key: 'name', direction: 'asc' }
  ]);
  const [linkageBatchSortActive, setLinkageBatchSortActive] = useState(false);

  const [followupSort, setFollowupSort] = useState({ key: 'name', direction: 'asc' });
  const [followupBatchRules, setFollowupBatchRules] = useState([
    { key: 'name', direction: 'asc' }
  ]);
  const [followupBatchSortActive, setFollowupBatchSortActive] = useState(false);

  const [managerSort, setManagerSort] = useState({ key: 'name', direction: 'asc' });
  const [managerBatchRules, setManagerBatchRules] = useState([
    { key: 'name', direction: 'asc' }
  ]);
  const [managerBatchSortActive, setManagerBatchSortActive] = useState(false);

  const [selectMode, setSelectMode] = useState(false);
  const [selectedIds, setSelectedIds] = useState([]);
  const [showNameSuggestions, setShowNameSuggestions] = useState(false);

  const resetRowSelection = () => {
    setSelectMode(false);
    setSelectedIds([]);
  };

  const findManagerIdByName = (rawName) => {
    const clean = stripRolePrefix(rawName).toLowerCase();
    if (!clean) return null;
    const found = (rows.managers || []).find(
      (m) => stripRolePrefix(m.name).toLowerCase() === clean
    );
    return found?.id || null;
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

  const managerNameOptions = useMemo(() => {
    const set = new Set();
    (rows.managers || []).forEach((m) => {
      const clean = stripRolePrefix(m.name);
      if (clean) set.add(clean);
    });
    (rows.participants || []).forEach((p) => {
      const clean = stripRolePrefix(p.manager);
      if (clean) set.add(clean);
    });
    return Array.from(set);
  }, [rows.managers, rows.participants]);

  const yearFilterOptions = useMemo(() => {
    const set = new Set(PARTICIPANT_YEAR_OPTIONS);
    (rows.participants || []).forEach((p) => {
      const y = parseParticipantMeta(p).year;
      if (y) set.add(y);
    });
    return Array.from(set).sort((a, b) => Number(b) - Number(a));
  }, [rows.participants]);

  const findParticipantRecord = (nameInput) => {
    const clean = String(nameInput || '').trim().toLowerCase();
    if (!clean) return null;
    return (
      (rows.participants || []).find(
        (p) => String(p?.name || '').trim().toLowerCase() === clean
      ) || null
    );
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
        custom_labels:
          data.custom_labels && typeof data.custom_labels === 'object' ? data.custom_labels : {},
        menu_order: normalizeMenuOrder(savedOrder),
        dashboard_config: normalizedDash
      });
    }
  };

  const loadExtraLogs = async () => {
    const localKey = 'jeonbuk_crm_extra_logs_v1';
    let localFallback = { programLogs: [], counselingLogs: [], statusLogs: [] };
    try {
      const raw = localStorage.getItem(localKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        localFallback = {
          programLogs: Array.isArray(parsed.programLogs) ? parsed.programLogs : [],
          counselingLogs: Array.isArray(parsed.counselingLogs) ? parsed.counselingLogs : [],
          statusLogs: Array.isArray(parsed.statusLogs) ? parsed.statusLogs : []
        };
      }
    } catch (_) {}

    if (!supabase) {
      setExtraLogs(localFallback);
      return;
    }

    const [progRes, counsRes, statRes] = await Promise.all([
      supabase
        .from('participant_program_logs')
        .select('*')
        .order('participated_at', { ascending: false })
        .limit(1000),
      supabase
        .from('participant_counseling_logs')
        .select('*')
        .order('consulted_at', { ascending: false })
        .limit(1000),
      supabase
        .from('participant_status_logs')
        .select('*')
        .order('changed_at', { ascending: false })
        .limit(1000)
    ]);

    setExtraLogs({
      programLogs:
        !progRes.error && Array.isArray(progRes.data) ? progRes.data : localFallback.programLogs,
      counselingLogs:
        !counsRes.error && Array.isArray(counsRes.data)
          ? counsRes.data
          : localFallback.counselingLogs,
      statusLogs:
        !statRes.error && Array.isArray(statRes.data) ? statRes.data : localFallback.statusLogs
    });
  };

  const persistLocalExtraLogs = (nextLogs) => {
    try {
      localStorage.setItem('jeonbuk_crm_extra_logs_v1', JSON.stringify(nextLogs));
    } catch (_) {}
  };

  const load = async (uid = currentUserId) => {
    if (!supabase) return;
    setLoading(true);
    setError('');
    const names = [
      'participants',
      'schedules',
      'attendance',
      'consultations',
      'followups',
      'managers'
    ];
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
    await Promise.all([loadSettings(), loadExtraLogs()]);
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
        employment_status: '진행중',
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
        manager: '',
        phone: '',
        start_date: '',
        end_date: '',
        completion_date: '',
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
      const safeCategory = SCHEDULE_CATEGORIES.includes(r.category)
        ? r.category
        : SCHEDULE_CATEGORIES[0];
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
        employment_status: meta.employment_status,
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
        phone: r.phone || '',
        manager: r.manager || '',
        year: pMeta.year,
        cohort: r.cohort || '1기',
        program_type: pMeta.program_type,
        start_date: pMeta.start_date,
        end_date: pMeta.end_date,
        completion_date: pMeta.completion_date,
        status: normalizeParticipantStatus(r.status || '참여중'),
        memo: pMeta.note
      });
    } else {
      setForm({ ...r });
    }
    setModal(true);
  };

  const recordStatusChangeLog = async (
    participantId,
    prevStatus,
    nextStatus,
    reason = '',
    changedBy = '',
    changedAt = today
  ) => {
    const cleanPrev = normalizeParticipantStatus(prevStatus);
    const cleanNext = normalizeParticipantStatus(nextStatus);
    if (!participantId || cleanPrev === cleanNext) return;

    const actor = changedBy || session?.user?.user_metadata?.full_name || '담당자';
    const dateVal = normalizeDateInput(changedAt) || today;
    const newEntry = {
      id: 'st_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      participant_id: participantId,
      previous_status: cleanPrev,
      new_status: cleanNext,
      changed_at: dateVal,
      reason: reason || '참여 상태 변경',
      changed_by: actor,
      created_at: new Date().toISOString()
    };

    if (supabase) {
      const { error: logErr } = await supabase.from('participant_status_logs').insert({
        participant_id: participantId,
        previous_status: cleanPrev,
        new_status: cleanNext,
        changed_at: dateVal,
        reason: newEntry.reason,
        changed_by: actor
      });
      if (!logErr) {
        await loadExtraLogs();
        return;
      }
    }

    const updated = {
      ...extraLogs,
      statusLogs: [newEntry, ...(extraLogs.statusLogs || [])]
    };
    setExtraLogs(updated);
    persistLocalExtraLogs(updated);
  };

  const handleAddProgramLog = async (participantId, entry) => {
    if (!participantId || !entry.program_name?.trim()) return;
    const actor = session?.user?.user_metadata?.full_name || '담당자';
    const newRow = {
      id: 'pl_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      participant_id: participantId,
      program_name: entry.program_name.trim(),
      participated_at: normalizeDateInput(entry.participated_at) || today,
      attendance_status: entry.attendance_status || '출석',
      activity_note: String(entry.activity_note || '').trim(),
      created_by: actor,
      created_at: new Date().toISOString()
    };

    if (supabase) {
      const { error: insErr } = await supabase.from('participant_program_logs').insert({
        participant_id: participantId,
        program_name: newRow.program_name,
        participated_at: newRow.participated_at,
        attendance_status: newRow.attendance_status,
        activity_note: newRow.activity_note,
        created_by: actor
      });
      if (!insErr) {
        await loadExtraLogs();
        return;
      }
    }

    const updated = {
      ...extraLogs,
      programLogs: [newRow, ...(extraLogs.programLogs || [])]
    };
    setExtraLogs(updated);
    persistLocalExtraLogs(updated);
  };

  const handleAddCounselingLog = async (participantId, entry) => {
    if (!participantId || !entry.content?.trim()) return;
    const actor = session?.user?.user_metadata?.full_name || '담당자';
    const nextConsultDt = normalizeDateInput(entry.next_consult_date || '');
    const newRow = {
      id: 'cl_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      participant_id: participantId,
      counseling_type: entry.counseling_type || '정기상담',
      consulted_at: normalizeDateInput(entry.consulted_at) || today,
      counselor_name: (entry.counselor_name || actor).trim(),
      content: entry.content.trim(),
      result: String(entry.result || '').trim(),
      next_action: String(entry.next_action || '').trim(),
      next_consult_date: nextConsultDt || null,
      created_at: new Date().toISOString()
    };

    if (supabase) {
      const { error: insErr } = await supabase.from('participant_counseling_logs').insert({
        participant_id: participantId,
        counseling_type: newRow.counseling_type,
        consulted_at: newRow.consulted_at,
        counselor_name: newRow.counselor_name,
        content: newRow.content,
        result: newRow.result,
        next_action: newRow.next_action,
        next_consult_date: nextConsultDt || null
      });
      if (!insErr) {
        await loadExtraLogs();
        return;
      }
    }

    const updated = {
      ...extraLogs,
      counselingLogs: [newRow, ...(extraLogs.counselingLogs || [])]
    };
    setExtraLogs(updated);
    persistLocalExtraLogs(updated);
  };

  const handleSaveParticipantLinkage = async (participant, linkageDraft) => {
    if (!participant) return;
    const actor = session?.user?.user_metadata?.full_name || '담당자';
    const pMeta = parseParticipantMeta(participant);
    const programsList = parseProgramsList(linkageDraft.programs);
    const progDisplay = formatProgramsDisplay(programsList);
    const docStatus = LINKAGE_DOC_STATUSES.includes(linkageDraft.doc_status)
      ? linkageDraft.doc_status
      : '서류 제출전';
    const empStatus = String(linkageDraft.employment_status || '').trim() || '진행중';
    const completed = Boolean(linkageDraft.completed);
    const note = String(linkageDraft.note || '').trim();

    const metaObj = {
      participant_name: participant.name,
      cohort: participant.cohort || '1기',
      program_type: pMeta.program_type || '단기',
      programs: programsList,
      program: progDisplay,
      doc_status: docStatus,
      employment_status: empStatus,
      completed,
      note
    };

    const existing = (rows.consultations || []).find((c) => {
      if (c.participant_id && c.participant_id === participant.id) return true;
      const m = parseLinkageMeta(c);
      return (
        String(m.participant_name || resolveParticipantName(c) || '')
          .trim()
          .toLowerCase() === String(participant.name || '').trim().toLowerCase()
      );
    });

    if (supabase && currentUserId) {
      const dbPayload = {
        participant_id: participant.id,
        consulted_at: existing?.consulted_at || today,
        manager: existing?.manager || participant.manager || actor,
        category: progDisplay,
        content: note,
        next_action: JSON.stringify(metaObj),
        user_id: existing?.user_id || currentUserId
      };
      if (existing?.id) {
        const { error: upErr } = await supabase
          .from('consultations')
          .update(dbPayload)
          .eq('id', existing.id);
        if (upErr) {
          setError(upErr.message);
          return;
        }
      } else {
        const { error: insErr } = await supabase.from('consultations').insert(dbPayload);
        if (insErr) {
          setError(insErr.message);
          return;
        }
      }
      await load(currentUserId);
    }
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

    const employmentStatus =
      String(srcForm.employment_status || '').trim() ||
      (srcForm.completed ? '취업/연계 완료' : '진행중');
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
      employment_status: employmentStatus,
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

    const existingParticipant =
      table === 'participants' && editing
        ? (rows.participants || []).find((p) => p.id === editing)
        : null;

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

      payload.category = SCHEDULE_CATEGORIES.includes(payload.category)
        ? payload.category
        : '프로그램';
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
      const mgrId = findManagerIdByName(form.manager);
      payload = buildParticipantPayload(form, existingParticipant, mgrId);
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
      if (table === 'participants' && existingParticipant) {
        await recordStatusChangeLog(
          editing,
          existingParticipant.status,
          payload.status,
          form.status_reason || '참여자 정보 수정',
          actorName,
          payload.completion_date || today
        );
      }
    } else {
      const { data: insertedRows, error: insError } = await supabase
        .from(table)
        .insert(payload)
        .select();
      if (insError) {
        setError(insError.message);
        return;
      }
      if (table === 'participants' && insertedRows?.[0]?.id) {
        await recordStatusChangeLog(
          insertedRows[0].id,
          '',
          payload.status,
          '신규 참여자 등록',
          actorName,
          payload.start_date || today
        );
      }
    }
    setModal(false);
    await load(currentUserId);
  };

  const updateParticipantRowInline = async (row, patchFields) => {
    if (!supabase || !row?.id) return;
    const currentMeta = parseParticipantMeta(row);
    const nextManager = patchFields.manager !== undefined ? patchFields.manager : row.manager;
    const mgrId = findManagerIdByName(nextManager);
    const mergedForm = {
      name: patchFields.name !== undefined ? patchFields.name : row.name,
      phone: patchFields.phone !== undefined ? patchFields.phone : row.phone,
      manager: nextManager,
      cohort: patchFields.cohort !== undefined ? patchFields.cohort : row.cohort,
      program_type:
        patchFields.program_type !== undefined
          ? patchFields.program_type
          : currentMeta.program_type,
      start_date:
        patchFields.start_date !== undefined ? patchFields.start_date : currentMeta.start_date,
      end_date: patchFields.end_date !== undefined ? patchFields.end_date : currentMeta.end_date,
      completion_date:
        patchFields.completion_date !== undefined
          ? patchFields.completion_date
          : currentMeta.completion_date,
      status:
        patchFields.status !== undefined
          ? normalizeParticipantStatus(patchFields.status)
          : normalizeParticipantStatus(row.status),
      year: patchFields.year !== undefined ? patchFields.year : currentMeta.year,
      memo: patchFields.memo !== undefined ? patchFields.memo : currentMeta.note
    };
    const updatedPayload = buildParticipantPayload(mergedForm, row, mgrId);
    const { error: upErr } = await supabase
      .from('participants')
      .update(updatedPayload)
      .eq('id', row.id);
    if (upErr) {
      setError(upErr.message);
      return;
    }
    if (patchFields.status !== undefined) {
      await recordStatusChangeLog(
        row.id,
        row.status,
        updatedPayload.status,
        patchFields.status_reason || '상태 변경',
        session?.user?.user_metadata?.full_name || '담당자',
        patchFields.status_date || updatedPayload.completion_date || today
      );
    }
    await load(currentUserId);
  };

  const handleBulkUpdateParticipants = async (patchFields) => {
    if (!supabase || !selectedIds.length) return;
    const targetRows = (rows.participants || []).filter((p) => selectedIds.includes(p.id));
    for (const r of targetRows) {
      await updateParticipantRowInline(r, patchFields);
    }
    await load(currentUserId);
  };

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
    if (table === 'participants' && activeProfileId === id) {
      setActiveProfileId(null);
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
            employment_status: '진행중',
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
    if (table === 'participants' && activeProfileId && selectedIds.includes(activeProfileId)) {
      setActiveProfileId(null);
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
    const hasValid = (nextRules || []).some(
      (r) => r && r.key && r.direction && r.direction !== 'none'
    );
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
    const hasValid = (nextRules || []).some(
      (r) => r && r.key && r.direction && r.direction !== 'none'
    );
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
    const hasValid = (nextRules || []).some(
      (r) => r && r.key && r.direction && r.direction !== 'none'
    );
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
    const hasValid = (nextRules || []).some(
      (r) => r && r.key && r.direction && r.direction !== 'none'
    );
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

  const participantSummaryStats = useMemo(() => {
    const all = rows.participants || [];
    const totalCount = all.length;
    const activeCount = all.filter((p) => normalizeParticipantStatus(p.status) === '참여중').length;
    const completedCount = all.filter((p) => isCompletedStatus(p.status)).length;
    const droppedCount = all.filter((p) => isDroppedStatus(p.status)).length;
    return { totalCount, activeCount, completedCount, droppedCount };
  }, [rows.participants]);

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

    const searched = data.filter((r) => {
      if (page === 'participants') {
        const meta = parseParticipantMeta(r);
        const normStatus = normalizeParticipantStatus(r.status);
        const mgrClean = stripRolePrefix(r.manager || '');

        if (filters.year !== 'ALL' && meta.year !== filters.year) return false;
        if (filters.cohort !== 'ALL' && String(r.cohort || '').trim() !== filters.cohort) return false;
        if (filters.programType !== 'ALL' && meta.program_type !== filters.programType) return false;
        if (filters.status !== 'ALL') {
          if (filters.status === '중도종료그룹') {
            if (!isDroppedStatus(normStatus)) return false;
          } else if (normStatus !== filters.status) {
            return false;
          }
        }
        if (filters.manager !== 'ALL') {
          if (filters.manager === '미배정' && mgrClean) return false;
          if (filters.manager !== '미배정' && mgrClean !== filters.manager) return false;
        }
      }

      if (!query) return true;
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
            } else if (colKey === 'manager') {
              diff = String(a?.manager || '').localeCompare(String(b?.manager || ''), 'ko', {
                sensitivity: 'base'
              });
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
        if (key === 'manager') return String(item?.manager || '').trim();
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
              diff =
                numA !== numB
                  ? numA - numB
                  : mA.cohort.localeCompare(mB.cohort, 'ko', { sensitivity: 'base' });
              if (mode === 'desc') diff = -diff;
            } else if (colKey === 'program_type') {
              const mapObj = mode === 'type_long_first' ? TYPE_ORDER_LONG_FIRST : TYPE_ORDER_SHORT_FIRST;
              const rA = mapObj[tA] ?? 99;
              const rB = mapObj[tB] ?? 99;
              diff = rA !== rB ? rA - rB : tA.localeCompare(tB, 'ko', { sensitivity: 'base' });
            } else if (colKey === 'program') {
              diff = String(mA.program || '').localeCompare(String(mB.program || ''), 'ko', {
                sensitivity: 'base'
              });
              if (mode === 'desc') diff = -diff;
            } else if (colKey === 'doc_status') {
              diff = String(mA.doc_status || '').localeCompare(String(mB.doc_status || ''), 'ko', {
                sensitivity: 'base'
              });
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
          const cmp =
            numA !== numB
              ? numA - numB
              : mA.cohort.localeCompare(mB.cohort, 'ko', { sensitivity: 'base' });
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
              diff =
                numA !== numB
                  ? numA - numB
                  : fA.cohort.localeCompare(fB.cohort, 'ko', { sensitivity: 'base' });
              if (mode === 'desc') diff = -diff;
            } else if (colKey === 'program_type') {
              const mapObj = mode === 'type_long_first' ? TYPE_ORDER_LONG_FIRST : TYPE_ORDER_SHORT_FIRST;
              const rA = mapObj[tA] ?? 99;
              const rB = mapObj[tB] ?? 99;
              diff = rA !== rB ? rA - rB : tA.localeCompare(tB, 'ko', { sensitivity: 'base' });
            } else if (colKey === 'program') {
              diff = String(progA || '').localeCompare(String(progB || ''), 'ko', {
                sensitivity: 'base'
              });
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
          const cmp =
            numA !== numB
              ? numA - numB
              : fA.cohort.localeCompare(fB.cohort, 'ko', { sensitivity: 'base' });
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
    filters,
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

  const activeProfileParticipant = useMemo(() => {
    if (!activeProfileId) return null;
    return (rows.participants || []).find((p) => p.id === activeProfileId) || null;
  }, [activeProfileId, rows.participants]);

  const resetParticipantFilters = () => {
    setQuery('');
    setFilters({
      year: 'ALL',
      cohort: 'ALL',
      programType: 'ALL',
      status: 'ALL',
      manager: 'ALL'
    });
  };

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

  const supportsBatchSortPage = ['consultations', 'followups', 'managers'].includes(page);
  const supportsBatchDeletePage = ['consultations', 'followups', 'managers'].includes(page);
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
          ) : page === 'consultations' ? (
            <LinkageWorkspaceView
    rows={rows.consultations || []}
    allParticipants={rows.participants || []}
    cohortOptions={cohortOptions}
    counselingLogs={counselingLogs}
    programLogs={programLogs}
    followupRows={rows.followups || []}
    selectMode={selectMode}
    selectedIds={selectedIds}
    onToggleSelectId={toggleSelectId}
    onToggleSelectAllRows={toggleSelectAllRows}
    onBulkDelete={handleBulkDeleteRows}
    onOpenNew={openNew}
    onBulkSync={handleBulkSyncLinkageFromParticipants}
    onUpdateLinkageInline={updateLinkageRowInline}
    onAddCounselingLog={handleAddCounselingLog}
    onDeleteRow={remove}
  />
          ) : page === 'participants' ? (
            <ParticipantsCRMView
              rows={filtered}
              totalDbCount={(rows.participants || []).length}
              stats={participantSummaryStats}
              query={query}
              onQueryChange={setQuery}
              filters={filters}
              onFiltersChange={setFilters}
              onResetFilters={resetParticipantFilters}
              yearOptions={yearFilterOptions}
              cohortOptions={cohortOptions}
              managerOptions={managerNameOptions}
              sortState={participantSort}
              onSortColumn={handleParticipantSort}
              batchSortOpen={batchSortOpen.participants}
              onToggleBatchSort={() =>
                setBatchSortOpen((prev) => ({ ...prev, participants: !prev.participants }))
              }
              renderBatchSortBar={() => (
                <PriorityBatchSortBar
                  columns={[
                    { key: 'name', label: '이름', type: 'default' },
                    { key: 'cohort', label: '기수', type: 'default' },
                    { key: 'program_type', label: '유형', type: 'program_type' },
                    { key: 'status', label: '상태', type: 'default' },
                    { key: 'year', label: '연도', type: 'default' },
                    { key: 'manager', label: '담당 매니저', type: 'default' }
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
              selectMode={selectMode}
              selectedIds={selectedIds}
              onToggleSelectMode={toggleSelectMode}
              onToggleSelectId={toggleSelectId}
              onToggleSelectAll={toggleSelectAllRows}
              onBulkDelete={handleBulkDeleteRows}
              onBulkUpdate={handleBulkUpdateParticipants}
              onOpenCreate={openNew}
              onOpenEdit={openEdit}
              onOpenProfile={(pRow) => {
                setProfileTab('basic');
                setActiveProfileId(pRow.id);
              }}
              onUpdateInline={updateParticipantRowInline}
            />
          ) : (
            <>
              <div className="page-heading">
                <div>
                  <p className="eyebrow">DATA MANAGEMENT</p>
                  <h1>{pageTitle}</h1>
                  <p className="muted">
                    {page === 'attendance'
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

      {activeProfileParticipant && (
        <ParticipantDetailModal
          participant={activeProfileParticipant}
          cohortOptions={cohortOptions}
          managerOptions={managerNameOptions}
          attendanceRows={(rows.attendance || []).filter(
            (a) => a.participant_id === activeProfileParticipant.id
          )}
          programLogs={(extraLogs.programLogs || []).filter(
            (l) => l.participant_id === activeProfileParticipant.id
          )}
          counselingLogs={(extraLogs.counselingLogs || []).filter(
            (l) => l.participant_id === activeProfileParticipant.id
          )}
          statusLogs={(extraLogs.statusLogs || []).filter(
            (l) => l.participant_id === activeProfileParticipant.id
          )}
          linkageRow={(rows.consultations || []).find((c) => {
            if (c.participant_id === activeProfileParticipant.id) return true;
            const m = parseLinkageMeta(c);
            return (
              String(m.participant_name || resolveParticipantName(c) || '')
                .trim()
                .toLowerCase() === String(activeProfileParticipant.name || '').trim().toLowerCase()
            );
          })}
          followupRow={(rows.followups || []).find((f) => {
            if (f.participant_id === activeProfileParticipant.id) return true;
            const fu = parseFollowupDates(f);
            return (
              String(fu.participant_name || resolveParticipantName(f) || '')
                .trim()
                .toLowerCase() === String(activeProfileParticipant.name || '').trim().toLowerCase()
            );
          })}
          activeTab={profileTab}
          onChangeTab={setProfileTab}
          onClose={() => setActiveProfileId(null)}
          onUpdateBasic={async (patchFields) => {
            await updateParticipantRowInline(activeProfileParticipant, patchFields);
          }}
          onAddProgramLog={(entry) =>
            handleAddProgramLog(activeProfileParticipant.id, entry)
          }
          onAddCounselingLog={(entry) =>
            handleAddCounselingLog(activeProfileParticipant.id, entry)
          }
          onSaveLinkage={(linkageDraft) =>
            handleSaveParticipantLinkage(activeProfileParticipant, linkageDraft)
          }
          onGoLinkagePage={() => {
            setActiveProfileId(null);
            setPage('consultations');
          }}
        />
      )}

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

                  <label>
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

                  <label>
                    취업 현황
                    <input
                      type="text"
                      placeholder="예: 구직활동 중, 취업 연계 완료"
                      value={form.employment_status || ''}
                      onChange={(e) => setForm({ ...form, employment_status: e.target.value })}
                    />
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
                        연락처
                        <input
                          type="text"
                          placeholder="010-0000-0000"
                          value={form.phone || ''}
                          onChange={(e) => setForm({ ...form, phone: e.target.value })}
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
                      <label>
                        담당 매니저
                        <select
                          value={form.manager || ''}
                          onChange={(e) => setForm({ ...form, manager: e.target.value })}
                        >
                          <option value="">미배정</option>
                          {managerNameOptions.map((mName) => (
                            <option key={mName} value={mName}>
                              {mName}
                            </option>
                          ))}
                        </select>
                      </label>
                      <label>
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
                      <label>
                        수료일
                        <input
                          type="date"
                          value={form.completion_date || ''}
                          onChange={(e) => setForm({ ...form, completion_date: e.target.value })}
                        />
                      </label>
                      <label>
                        참여 시작일
                        <input
                          type="date"
                          value={form.start_date || ''}
                          onChange={(e) => setForm({ ...form, start_date: e.target.value })}
                        />
                      </label>
                      <label>
                        참여 종료일
                        <input
                          type="date"
                          value={form.end_date || ''}
                          onChange={(e) => setForm({ ...form, end_date: e.target.value })}
                        />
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

/* 참여자 관리 CRM 전용 뷰 (상단 요약 + 퀵 상태 칩 + 다중 필터 + 일괄 배정 + 핵심 7열 테이블) */
function ParticipantsCRMView({
  rows,
  totalDbCount,
  stats,
  query,
  onQueryChange,
  filters,
  onFiltersChange,
  onResetFilters,
  yearOptions,
  cohortOptions,
  managerOptions,
  sortState,
  onSortColumn,
  batchSortOpen,
  onToggleBatchSort,
  renderBatchSortBar,
  selectMode,
  selectedIds,
  onToggleSelectMode,
  onToggleSelectId,
  onToggleSelectAll,
  onBulkDelete,
  onBulkUpdate,
  onOpenCreate,
  onOpenEdit,
  onOpenProfile,
  onUpdateInline
}) {
  const [bulkManager, setBulkManager] = useState('');
  const [bulkStatus, setBulkStatus] = useState('참여중');

  const quickCounts = useMemo(() => {
    const active = rows.filter((p) => normalizeParticipantStatus(p.status) === '참여중').length;
    const completed = rows.filter((p) => isCompletedStatus(p.status)).length;
    const dropped = rows.filter((p) => isDroppedStatus(p.status)).length;
    const unassigned = rows.filter((p) => !stripRolePrefix(p.manager || '')).length;
    return {
      total: rows.length,
      active,
      completed,
      dropped,
      unassigned
    };
  }, [rows]);

  const hasActiveFilter =
    Boolean(query) ||
    filters.year !== 'ALL' ||
    filters.cohort !== 'ALL' ||
    filters.programType !== 'ALL' ||
    filters.status !== 'ALL' ||
    filters.manager !== 'ALL';

  const renderSortBtn = (key, label) => {
    const active = sortState?.key === key;
    return (
      <button
        type="button"
        className={'sort-th-btn ' + (active ? 'active' : '')}
        onClick={() => onSortColumn(key)}
      >
        <span>{label}</span>
        {active ? (
          <span className="sort-dir-mark">{sortState.direction === 'asc' ? '↑' : '↓'}</span>
        ) : (
          <ArrowUpDown size={13} className="sort-icon-muted" />
        )}
      </button>
    );
  };

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">PARTICIPANT CRM</p>
          <h1>참여자 관리</h1>
          <p className="muted">
            참여자 기본정보·기수·유형·상태·담당 매니저를 관리하고, 이름을 클릭해 상세 이력과 사후 연계를 확인합니다.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
          <button type="button" className="primary" onClick={onOpenCreate}>
            <Plus size={17} /> 참여자 등록
          </button>

          <button
            type="button"
            className={batchSortOpen ? 'primary' : 'secondary'}
            onClick={onToggleBatchSort}
          >
            <ArrowUpDown size={16} /> 열 일괄 정렬
          </button>

          <button
            type="button"
            className={selectMode ? 'danger' : 'secondary'}
            onClick={onToggleSelectMode}
          >
            <Trash2 size={16} /> {selectMode ? '선택 취소' : '일괄 선택'}
          </button>
        </div>
      </div>

      {/* 상단 요약 영역 (실제 DB 값 기준 자동 집계) */}
      <div className="stat-grid">
        <StatCard
          label="전체 참여자 수"
          value={stats.totalCount}
          unit="명"
          note="데이터베이스 등록 전체 인원"
          icon={Users}
        />
        <StatCard
          label="현재 참여 중인 인원"
          value={stats.activeCount}
          unit="명"
          note="상태 '참여중' 기준"
          icon={UserRound}
        />
        <StatCard
          label="수료 인원"
          value={stats.completedCount}
          unit="명"
          note="수료 및 조기 수료 합계"
          icon={GraduationCap}
        />
        <StatCard
          label="중도 종료 인원"
          value={stats.droppedCount}
          unit="명"
          note="중도탈락·중도 종료 기준"
          icon={AlertCircle}
        />
      </div>

      {/* 퀵 상태 칩 + 검색 및 다중 필터 영역 */}
      <div className="p-crm-toolbar">
        <div className="p-crm-toolbar-top">
          <div className="p-crm-quick-chips">
            <button
              type="button"
              className={
                'p-quick-chip ' +
                (filters.status === 'ALL' && filters.manager !== '미배정' ? 'active' : '')
              }
              onClick={() =>
                onFiltersChange((prev) => ({ ...prev, status: 'ALL', manager: 'ALL' }))
              }
            >
              <span>전체</span>
              <span className="chip-count">{quickCounts.total}</span>
            </button>
            <button
              type="button"
              className={'p-quick-chip ' + (filters.status === '참여중' ? 'active' : '')}
              onClick={() => onFiltersChange((prev) => ({ ...prev, status: '참여중' }))}
            >
              <span>참여중</span>
              <span className="chip-count">{quickCounts.active}</span>
            </button>
            <button
              type="button"
              className={'p-quick-chip ' + (filters.status === '수료' ? 'active' : '')}
              onClick={() => onFiltersChange((prev) => ({ ...prev, status: '수료' }))}
            >
              <span>수료</span>
              <span className="chip-count">{quickCounts.completed}</span>
            </button>
            <button
              type="button"
              className={'p-quick-chip ' + (filters.status === '중도종료그룹' ? 'active' : '')}
              onClick={() => onFiltersChange((prev) => ({ ...prev, status: '중도종료그룹' }))}
            >
              <span>중도 종료</span>
              <span className="chip-count">{quickCounts.dropped}</span>
            </button>
            <button
              type="button"
              className={'p-quick-chip ' + (filters.manager === '미배정' ? 'active' : '')}
              onClick={() =>
                onFiltersChange((prev) => ({
                  ...prev,
                  manager: prev.manager === '미배정' ? 'ALL' : '미배정'
                }))
              }
            >
              <span>미배정</span>
              <span className="chip-count">{quickCounts.unassigned}</span>
            </button>
          </div>

          <span style={{ fontSize: '14px', color: 'var(--muted)' }}>
            표시 <b style={{ color: 'var(--ink)' }}>{rows.length}</b>명 / 전체 {totalDbCount}명
          </span>
        </div>

        <div className="p-crm-filters-row">
          <div className="search">
            <Search size={17} />
            <input
              value={query}
              onChange={(e) => onQueryChange(e.target.value)}
              placeholder="이름 검색"
            />
          </div>

          <select
            className="crm-filter-select"
            aria-label="연도별 필터"
            value={filters.year}
            onChange={(e) => onFiltersChange((prev) => ({ ...prev, year: e.target.value }))}
          >
            <option value="ALL">연도: 전체</option>
            {yearOptions.map((yr) => (
              <option key={yr} value={yr}>
                {yr}년
              </option>
            ))}
          </select>

          <select
            className="crm-filter-select"
            aria-label="기수별 필터"
            value={filters.cohort}
            onChange={(e) => onFiltersChange((prev) => ({ ...prev, cohort: e.target.value }))}
          >
            <option value="ALL">기수: 전체</option>
            {cohortOptions.map((c) => (
              <option key={c} value={c}>
                {c}
              </option>
            ))}
          </select>

          <select
            className="crm-filter-select"
            aria-label="유형별 필터"
            value={filters.programType}
            onChange={(e) => onFiltersChange((prev) => ({ ...prev, programType: e.target.value }))}
          >
            <option value="ALL">유형: 전체</option>
            {PARTICIPANT_TYPE_OPTIONS.map((tp) => (
              <option key={tp} value={tp}>
                {tp}
              </option>
            ))}
          </select>

          <select
            className="crm-filter-select"
            aria-label="참여 상태별 필터"
            value={filters.status}
            onChange={(e) => onFiltersChange((prev) => ({ ...prev, status: e.target.value }))}
          >
            <option value="ALL">상태: 전체</option>
            {PARTICIPANT_STATUS_OPTIONS.map((st) => (
              <option key={st} value={st}>
                {st}
              </option>
            ))}
            <option value="중도종료그룹">중도 종료(전체)</option>
          </select>

          <select
            className="crm-filter-select"
            aria-label="담당 매니저별 필터"
            value={filters.manager}
            onChange={(e) => onFiltersChange((prev) => ({ ...prev, manager: e.target.value }))}
          >
            <option value="ALL">담당 매니저: 전체</option>
            <option value="미배정">미배정</option>
            {managerOptions.map((mName) => (
              <option key={mName} value={mName}>
                {mName}
              </option>
            ))}
          </select>

          {hasActiveFilter && (
            <button type="button" className="secondary" onClick={onResetFilters}>
              <RotateCcw size={14} /> 초기화
            </button>
          )}
        </div>
      </div>

      {/* 일괄 작업 바 */}
      {selectMode && (
        <div className="p-bulk-action-bar">
          <div>
            선택된 참여자: <b>{selectedIds.length}명</b>
          </div>
          <div className="p-bulk-controls">
            <select
              className="crm-filter-select"
              value={bulkManager}
              onChange={(e) => setBulkManager(e.target.value)}
            >
              <option value="">담당 매니저 일괄 지정</option>
              {managerOptions.map((m) => (
                <option key={m} value={m}>
                  {m}
                </option>
              ))}
            </select>
            <button
              type="button"
              className="secondary"
              disabled={!selectedIds.length || !bulkManager}
              onClick={() => onBulkUpdate({ manager: bulkManager })}
            >
              <UserCheck size={14} /> 담당자 적용
            </button>

            <select
              className="crm-filter-select"
              value={bulkStatus}
              onChange={(e) => setBulkStatus(e.target.value)}
            >
              {PARTICIPANT_STATUS_OPTIONS.map((st) => (
                <option key={st} value={st}>
                  {st}
                </option>
              ))}
            </select>
            <button
              type="button"
              className="secondary"
              disabled={!selectedIds.length}
              onClick={() => onBulkUpdate({ status: bulkStatus })}
            >
              상태 적용
            </button>

            <button
              type="button"
              className="danger"
              disabled={!selectedIds.length}
              onClick={onBulkDelete}
            >
              <Trash2 size={14} /> 선택 삭제
            </button>
          </div>
        </div>
      )}

      {batchSortOpen && renderBatchSortBar?.()}

      {/* 참여자 목록 테이블 (기본 7개 컬럼 구성) */}
      <div className="table-wrap grid-lined-wrap">
        <table className="grid-lined-table" style={{ textAlign: 'center', tableLayout: 'fixed' }}>
          <thead>
            <tr>
              {selectMode && (
                <th style={{ width: '44px' }}>
                  <input
                    type="checkbox"
                    aria-label="전체 선택"
                    checked={rows.length > 0 && rows.every((r) => selectedIds.includes(r.id))}
                    onChange={() => onToggleSelectAll(rows)}
                  />
                </th>
              )}
              <th style={{ width: '14%' }}>{renderSortBtn('name', '이름')}</th>
              <th style={{ width: '11%' }}>{renderSortBtn('cohort', '기수')}</th>
              <th style={{ width: '11%' }}>{renderSortBtn('program_type', '참여 유형')}</th>
              <th style={{ width: '14%' }}>{renderSortBtn('status', '참여 상태')}</th>
              <th style={{ width: '10%' }}>{renderSortBtn('year', '연도')}</th>
              <th style={{ width: '17%' }}>{renderSortBtn('manager', '담당 매니저')}</th>
              <th style={{ width: '23%' }}>상세보기 및 수정</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const pMeta = parseParticipantMeta(r);
              const normStatus = normalizeParticipantStatus(r.status || '참여중');
              const cStyle = getCohortStyle(r.cohort);
              const tStyle = getParticipantTypeStyle(pMeta.program_type);
              const sStyle = getParticipantStatusStyle(normStatus);
              const mgrClean = stripRolePrefix(r.manager || '');
              const isChecked = selectedIds.includes(r.id);

              const cSelectList = cohortOptions.includes(r.cohort)
                ? cohortOptions
                : [...cohortOptions, r.cohort || '1기'];

              return (
                <tr key={r.id} className={isChecked ? 'selected-row' : ''}>
                  {selectMode && (
                    <td>
                      <input
                        type="checkbox"
                        aria-label={`${r.name} 선택`}
                        checked={isChecked}
                        onChange={() => onToggleSelectId(r.id)}
                      />
                    </td>
                  )}

                  <td>
                    <button
                      type="button"
                      className="participant-name-link"
                      onClick={() => onOpenProfile(r)}
                      title="참여자 상세 프로필 열기"
                    >
                      {r.name}
                    </button>
                  </td>

                  <td>
                    <select
                      aria-label={`${r.name} 기수`}
                      value={r.cohort || '1기'}
                      onChange={(e) => onUpdateInline(r, { cohort: e.target.value })}
                      style={{
                        backgroundColor: cStyle.bg,
                        color: cStyle.text,
                        border: `1px solid ${cStyle.border}`,
                        borderRadius: '999px',
                        padding: '3px 10px',
                        fontWeight: 700,
                        fontSize: '13px',
                        cursor: 'pointer'
                      }}
                    >
                      {cSelectList.map((c) => (
                        <option key={c} value={c} style={{ backgroundColor: '#fff', color: '#1e293b' }}>
                          {c}
                        </option>
                      ))}
                    </select>
                  </td>

                  <td>
                    <select
                      aria-label={`${r.name} 참여 유형`}
                      value={pMeta.program_type}
                      onChange={(e) => onUpdateInline(r, { program_type: e.target.value })}
                      style={{
                        backgroundColor: tStyle.bg,
                        color: tStyle.text,
                        border: `1px solid ${tStyle.border}`,
                        borderRadius: '999px',
                        padding: '3px 10px',
                        fontWeight: 700,
                        fontSize: '13px',
                        cursor: 'pointer'
                      }}
                    >
                      {PARTICIPANT_TYPE_OPTIONS.map((tp) => (
                        <option key={tp} value={tp} style={{ backgroundColor: '#fff', color: '#1e293b' }}>
                          {tp}
                        </option>
                      ))}
                    </select>
                  </td>

                  <td>
                    <select
                      aria-label={`${r.name} 참여 상태`}
                      value={normStatus}
                      onChange={(e) => onUpdateInline(r, { status: e.target.value })}
                      style={{
                        backgroundColor: sStyle.bg,
                        color: sStyle.text,
                        border: `1px solid ${sStyle.border}`,
                        borderRadius: '999px',
                        padding: '3px 10px',
                        fontWeight: 700,
                        fontSize: '13px',
                        cursor: 'pointer'
                      }}
                    >
                      {PARTICIPANT_STATUS_OPTIONS.map((st) => (
                        <option key={st} value={st} style={{ backgroundColor: '#fff', color: '#1e293b' }}>
                          {st}
                        </option>
                      ))}
                    </select>
                  </td>

                  <td>
                    <b>{pMeta.year}년</b>
                  </td>

                  <td>
                    <select
                      aria-label={`${r.name} 담당 매니저`}
                      value={mgrClean}
                      onChange={(e) => onUpdateInline(r, { manager: e.target.value })}
                      style={{
                        fontSize: '13px',
                        padding: '4px 8px',
                        borderRadius: '8px',
                        border: '1px solid #cbd5e1',
                        backgroundColor: mgrClean ? '#f8fafc' : '#ffffff',
                        color: mgrClean ? '#0f172a' : '#94a3b8',
                        fontWeight: mgrClean ? 600 : 400,
                        maxWidth: '100%'
                      }}
                    >
                      <option value="">미배정</option>
                      {managerOptions.map((mName) => (
                        <option key={mName} value={mName}>
                          {mName}
                        </option>
                      ))}
                    </select>
                  </td>

                  <td>
                    <div className="row-actions" style={{ justifyContent: 'center' }}>
                      <button
                        type="button"
                        className="profile-open-btn"
                        onClick={() => onOpenProfile(r)}
                      >
                        상세보기
                      </button>
                      <button
                        type="button"
                        style={{ whiteSpace: 'nowrap' }}
                        onClick={() => onOpenEdit(r, 'participants')}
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
          <Empty text="조건에 맞는 참여자가 없습니다. 필터를 초기화하거나 새 참여자를 등록해 주세요." />
        )}
      </div>
    </>
  );
}

/* 참여자 상세 프로필 모달 (① 기본정보 ② 프로그램 참여 이력 ③ 상담 기록 ④ 참여 상태 ⑤ 사후 연계 정보) */
function ParticipantDetailModal({
  participant,
  cohortOptions,
  managerOptions,
  attendanceRows,
  programLogs,
  counselingLogs,
  statusLogs,
  linkageRow,
  followupRow,
  activeTab,
  onChangeTab,
  onClose,
  onUpdateBasic,
  onAddProgramLog,
  onAddCounselingLog,
  onSaveLinkage,
  onGoLinkagePage
}) {
  const meta = parseParticipantMeta(participant);
  const normStatus = normalizeParticipantStatus(participant.status || '참여중');

  const [basicDraft, setBasicDraft] = useState({
    name: participant.name || '',
    phone: participant.phone || '',
    cohort: participant.cohort || '1기',
    program_type: meta.program_type || '단기',
    year: meta.year || today.slice(0, 4),
    start_date: meta.start_date || '',
    end_date: meta.end_date || '',
    completion_date: meta.completion_date || '',
    manager: participant.manager || '',
    memo: meta.note || ''
  });

  const [progForm, setProgForm] = useState({
    program_name: '',
    participated_at: today,
    attendance_status: '출석',
    activity_note: ''
  });

  const [counselForm, setCounselForm] = useState({
    counseling_type: '정기상담',
    consulted_at: today,
    counselor_name: participant.manager || '',
    content: '',
    result: '',
    next_action: '',
    next_consult_date: ''
  });

  const [statusDraft, setStatusDraft] = useState({
    status: normStatus,
    status_date: meta.completion_date || today,
    completion_date: meta.completion_date || '',
    reason: ''
  });

  const parsedLinkage = linkageRow ? parseLinkageMeta(linkageRow) : null;
  const parsedFollowup = followupRow ? parseFollowupDates(followupRow) : null;

  const [linkageDraft, setLinkageDraft] = useState({
    programs: parsedLinkage?.programs || [],
    doc_status: parsedLinkage?.doc_status || '서류 제출전',
    employment_status: parsedLinkage?.employment_status || '진행중',
    completed: Boolean(parsedLinkage?.completed),
    note: parsedLinkage?.note || ''
  });

  useEffect(() => {
    const m = parseParticipantMeta(participant);
    setBasicDraft({
      name: participant.name || '',
      phone: participant.phone || '',
      cohort: participant.cohort || '1기',
      program_type: m.program_type || '단기',
      year: m.year || today.slice(0, 4),
      start_date: m.start_date || '',
      end_date: m.end_date || '',
      completion_date: m.completion_date || '',
      manager: participant.manager || '',
      memo: m.note || ''
    });
    setStatusDraft({
      status: normalizeParticipantStatus(participant.status || '참여중'),
      status_date: m.completion_date || today,
      completion_date: m.completion_date || '',
      reason: ''
    });
  }, [participant]);

  useEffect(() => {
    const lMeta = linkageRow ? parseLinkageMeta(linkageRow) : null;
    setLinkageDraft({
      programs: lMeta?.programs || [],
      doc_status: lMeta?.doc_status || '서류 제출전',
      employment_status: lMeta?.employment_status || '진행중',
      completed: Boolean(lMeta?.completed),
      note: lMeta?.note || ''
    });
  }, [linkageRow, participant.id]);

  const combinedProgramHistory = useMemo(() => {
    const fromLogs = (programLogs || []).map((l) => ({
      id: l.id,
      program_name: l.program_name || '프로그램 참여',
      date: l.participated_at || '',
      attendance_status: l.attendance_status || '출석',
      activity_note: l.activity_note || '-',
      source: '활동이력'
    }));
    const fromAttendance = (attendanceRows || []).map((a) => ({
      id: a.id,
      program_name: a.program_name || '정규 프로그램 출결',
      date: a.attend_date || '',
      attendance_status: a.status || '출석',
      activity_note: a.activity_summary || a.memo || '-',
      source: '출결기록'
    }));
    return [...fromLogs, ...fromAttendance].sort((a, b) =>
      String(b.date || '').localeCompare(String(a.date || ''))
    );
  }, [programLogs, attendanceRows]);

  const tabs = [
    ['basic', '① 기본정보'],
    ['programs', `② 프로그램 참여 이력 (${combinedProgramHistory.length})`],
    ['counseling', `③ 상담 기록 (${counselingLogs.length})`],
    ['status', '④ 참여 상태'],
    ['linkage', '⑤ 사후 연계 정보']
  ];

  const handleBasicSubmit = async (e) => {
    e.preventDefault();
    await onUpdateBasic(basicDraft);
  };

  const handleProgramSubmit = async (e) => {
    e.preventDefault();
    if (!progForm.program_name.trim()) return;
    await onAddProgramLog(progForm);
    setProgForm({
      program_name: '',
      participated_at: today,
      attendance_status: '출석',
      activity_note: ''
    });
  };

  const handleCounselSubmit = async (e) => {
    e.preventDefault();
    if (!counselForm.content.trim()) return;
    await onAddCounselingLog(counselForm);
    setCounselForm({
      counseling_type: '정기상담',
      consulted_at: today,
      counselor_name: participant.manager || '',
      content: '',
      result: '',
      next_action: '',
      next_consult_date: ''
    });
  };

  const handleStatusSubmit = async (e) => {
    e.preventDefault();
    await onUpdateBasic({
      status: statusDraft.status,
      status_date: statusDraft.status_date || today,
      completion_date:
        statusDraft.status === '수료' || statusDraft.status === '조기 수료'
          ? statusDraft.completion_date || statusDraft.status_date
          : statusDraft.completion_date,
      status_reason: statusDraft.reason || '상태 변경'
    });
    setStatusDraft((prev) => ({ ...prev, reason: '' }));
  };

  const handleLinkageSubmit = async (e) => {
    e.preventDefault();
    await onSaveLinkage(linkageDraft);
  };

  const toggleLinkageProg = (prog) => {
    const curr = parseProgramsList(linkageDraft.programs);
    const next = curr.includes(prog) ? curr.filter((x) => x !== prog) : [...curr, prog];
    setLinkageDraft((prev) => ({ ...prev, programs: next }));
  };

  const cStyle = getCohortStyle(participant.cohort);
  const tStyle = getParticipantTypeStyle(meta.program_type);
  const sStyle = getParticipantStatusStyle(normStatus);

  return (
    <div
      className="modal-backdrop"
      onMouseDown={(e) => {
        if (e.target === e.currentTarget) onClose();
      }}
    >
      <div className="modal modal-wide">
        <div className="modal-head">
          <div>
            <p className="eyebrow">PARTICIPANT DETAIL PROFILE</p>
            <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
              <h2 style={{ fontSize: '20px' }}>{participant.name}</h2>
              <span
                className="type-color-badge"
                style={{ backgroundColor: cStyle.bg, color: cStyle.text, borderColor: cStyle.border }}
              >
                {participant.cohort || '1기'}
              </span>
              <span
                className="type-color-badge"
                style={{ backgroundColor: tStyle.bg, color: tStyle.text, borderColor: tStyle.border }}
              >
                {meta.program_type || '단기'}
              </span>
              <span
                className="type-color-badge"
                style={{ backgroundColor: sStyle.bg, color: sStyle.text, borderColor: sStyle.border }}
              >
                {normStatus}
              </span>
            </div>
          </div>
          <button type="button" className="icon-btn" onClick={onClose}>
            <X />
          </button>
        </div>

        <div className="subtab-bar">
          {tabs.map(([key, label]) => (
            <button
              key={key}
              type="button"
              className={'subtab-btn ' + (activeTab === key ? 'active' : '')}
              onClick={() => onChangeTab(key)}
            >
              {label}
            </button>
          ))}
        </div>

        {activeTab === 'basic' && (
          <form onSubmit={handleBasicSubmit}>
            <div className="form-grid">
              <label>
                이름
                <input
                  type="text"
                  required
                  value={basicDraft.name}
                  onChange={(e) => setBasicDraft({ ...basicDraft, name: e.target.value })}
                />
              </label>
              <label>
                연락처
                <input
                  type="text"
                  placeholder="010-0000-0000"
                  value={basicDraft.phone}
                  onChange={(e) => setBasicDraft({ ...basicDraft, phone: e.target.value })}
                />
              </label>
              <label>
                기수
                <select
                  value={basicDraft.cohort}
                  onChange={(e) => setBasicDraft({ ...basicDraft, cohort: e.target.value })}
                >
                  {cohortOptions.map((c) => (
                    <option key={c} value={c}>
                      {c}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                참여 유형
                <select
                  value={basicDraft.program_type}
                  onChange={(e) => setBasicDraft({ ...basicDraft, program_type: e.target.value })}
                >
                  {PARTICIPANT_TYPE_OPTIONS.map((tp) => (
                    <option key={tp} value={tp}>
                      {tp}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                참여 연도
                <select
                  value={basicDraft.year}
                  onChange={(e) => setBasicDraft({ ...basicDraft, year: e.target.value })}
                >
                  {PARTICIPANT_YEAR_OPTIONS.map((yr) => (
                    <option key={yr} value={yr}>
                      {yr}년
                    </option>
                  ))}
                </select>
              </label>
              <label>
                담당 매니저
                <select
                  value={basicDraft.manager}
                  onChange={(e) => setBasicDraft({ ...basicDraft, manager: e.target.value })}
                >
                  <option value="">미배정</option>
                  {managerOptions.map((mName) => (
                    <option key={mName} value={mName}>
                      {mName}
                    </option>
                  ))}
                </select>
              </label>
              <label>
                참여 시작일
                <input
                  type="date"
                  value={basicDraft.start_date}
                  onChange={(e) => setBasicDraft({ ...basicDraft, start_date: e.target.value })}
                />
              </label>
              <label>
                참여 종료일
                <input
                  type="date"
                  value={basicDraft.end_date}
                  onChange={(e) => setBasicDraft({ ...basicDraft, end_date: e.target.value })}
                />
              </label>
              <label className="wide">
                수료일
                <input
                  type="date"
                  value={basicDraft.completion_date}
                  onChange={(e) => setBasicDraft({ ...basicDraft, completion_date: e.target.value })}
                />
              </label>
              <label className="wide">
                기본 메모
                <textarea
                  rows="3"
                  value={basicDraft.memo}
                  onChange={(e) => setBasicDraft({ ...basicDraft, memo: e.target.value })}
                />
              </label>
            </div>
            <div className="modal-actions">
              <button type="submit" className="primary">
                기본정보 저장
              </button>
            </div>
          </form>
        )}

        {activeTab === 'programs' && (
          <div>
            <form onSubmit={handleProgramSubmit} className="profile-log-form">
              <div className="form-grid">
                <label>
                  참여 프로그램명
                  <input
                    type="text"
                    required
                    placeholder="예: 자아탐색 워크숍, 직무역량 교육"
                    value={progForm.program_name}
                    onChange={(e) => setProgForm({ ...progForm, program_name: e.target.value })}
                  />
                </label>
                <label>
                  참여 날짜
                  <input
                    type="date"
                    required
                    value={progForm.participated_at}
                    onChange={(e) => setProgForm({ ...progForm, participated_at: e.target.value })}
                  />
                </label>
                <label>
                  출석 여부
                  <select
                    value={progForm.attendance_status}
                    onChange={(e) =>
                      setProgForm({ ...progForm, attendance_status: e.target.value })
                    }
                  >
                    {ATTENDANCE_STATUS_OPTIONS.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  활동 내용
                  <input
                    type="text"
                    placeholder="주요 활동 및 참여 내용"
                    value={progForm.activity_note}
                    onChange={(e) => setProgForm({ ...progForm, activity_note: e.target.value })}
                  />
                </label>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '10px' }}>
                <button type="submit" className="primary">
                  + 참여 기록 추가
                </button>
              </div>
            </form>

            <div className="table-wrap" style={{ marginTop: '14px' }}>
              <table className="grid-lined-table">
                <thead>
                  <tr>
                    <th>참여 날짜</th>
                    <th>참여 프로그램명</th>
                    <th>출석 여부</th>
                    <th>활동 내용</th>
                    <th>구분</th>
                  </tr>
                </thead>
                <tbody>
                  {combinedProgramHistory.map((item) => (
                    <tr key={item.id}>
                      <td>{item.date || '-'}</td>
                      <td>
                        <b>{item.program_name}</b>
                      </td>
                      <td>
                        <span className="pill">{item.attendance_status}</span>
                      </td>
                      <td>{item.activity_note}</td>
                      <td>
                        <span className="muted tiny">{item.source}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
              {!combinedProgramHistory.length && (
                <Empty text="등록된 프로그램 참여 이력이 없습니다." />
              )}
            </div>
          </div>
        )}

        {activeTab === 'counseling' && (
          <div>
            <form onSubmit={handleCounselSubmit} className="profile-log-form">
              <div className="form-grid">
                <label>
                  상담 구분
                  <select
                    value={counselForm.counseling_type || '정기상담'}
                    onChange={(e) =>
                      setCounselForm({ ...counselForm, counseling_type: e.target.value })
                    }
                  >
                    {COUNSELING_TYPE_OPTIONS.map((ct) => (
                      <option key={ct} value={ct}>
                        {ct}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  상담 날짜
                  <input
                    type="date"
                    required
                    value={counselForm.consulted_at}
                    onChange={(e) =>
                      setCounselForm({ ...counselForm, consulted_at: e.target.value })
                    }
                  />
                </label>
                <label>
                  상담 담당자
                  <input
                    type="text"
                    placeholder="담당 매니저 이름"
                    value={counselForm.counselor_name}
                    onChange={(e) =>
                      setCounselForm({ ...counselForm, counselor_name: e.target.value })
                    }
                  />
                </label>
                <label>
                  다음 상담 예정일
                  <input
                    type="date"
                    value={counselForm.next_consult_date}
                    onChange={(e) =>
                      setCounselForm({ ...counselForm, next_consult_date: e.target.value })
                    }
                  />
                </label>
                <label className="wide">
                  상담 내용
                  <textarea
                    rows="2"
                    required
                    placeholder="상담 주요 내용 입력"
                    value={counselForm.content}
                    onChange={(e) => setCounselForm({ ...counselForm, content: e.target.value })}
                  />
                </label>
                <label>
                  상담 결과
                  <input
                    type="text"
                    placeholder="예: 목표 설정 완료, 연계 동의"
                    value={counselForm.result}
                    onChange={(e) => setCounselForm({ ...counselForm, result: e.target.value })}
                  />
                </label>
                <label>
                  후속 조치
                  <input
                    type="text"
                    placeholder="후속 조치 사항 입력"
                    value={counselForm.next_action}
                    onChange={(e) =>
                      setCounselForm({ ...counselForm, next_action: e.target.value })
                    }
                  />
                </label>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '10px' }}>
                <button type="submit" className="primary">
                  + 상담 기록 저장
                </button>
              </div>
            </form>

            <div className="profile-history-stack" style={{ marginTop: '14px' }}>
              {counselingLogs.map((c) => (
                <div key={c.id} className="profile-history-card">
                  <div className="profile-history-head">
                    <b>
                      [{c.counseling_type || '상담'}] {c.consulted_at} ·{' '}
                      {c.counselor_name || '담당자 미기재'}
                    </b>
                    {c.next_consult_date && (
                      <span className="pill">다음 상담: {c.next_consult_date}</span>
                    )}
                  </div>
                  <p style={{ margin: '6px 0' }}>{c.content}</p>
                  <div className="muted tiny">
                    결과: {c.result || '-'} / 후속 조치: {c.next_action || '-'}
                  </div>
                </div>
              ))}
              {!counselingLogs.length && <Empty text="등록된 상담 기록이 없습니다." />}
            </div>
          </div>
        )}

        {activeTab === 'status' && (
          <div>
            <form onSubmit={handleStatusSubmit} className="profile-log-form">
              <div className="form-grid">
                <label>
                  참여 상태 변경
                  <select
                    value={statusDraft.status}
                    onChange={(e) => setStatusDraft({ ...statusDraft, status: e.target.value })}
                  >
                    {PARTICIPANT_STATUS_OPTIONS.map((st) => (
                      <option key={st} value={st}>
                        {st}
                      </option>
                    ))}
                  </select>
                </label>
                <label>
                  상태 변경일
                  <input
                    type="date"
                    value={statusDraft.status_date}
                    onChange={(e) =>
                      setStatusDraft({ ...statusDraft, status_date: e.target.value })
                    }
                  />
                </label>
                <label className="wide">
                  수료일(해당 시)
                  <input
                    type="date"
                    value={statusDraft.completion_date}
                    onChange={(e) =>
                      setStatusDraft({ ...statusDraft, completion_date: e.target.value })
                    }
                  />
                </label>
                <label className="wide">
                  변경 사유 / 비고
                  <input
                    type="text"
                    placeholder="상태 변경 사유를 입력하세요"
                    value={statusDraft.reason}
                    onChange={(e) => setStatusDraft({ ...statusDraft, reason: e.target.value })}
                  />
                </label>
              </div>
              <div style={{ display: 'flex', justifyContent: 'flex-end', marginTop: '10px' }}>
                <button type="submit" className="primary">
                  상태 저장 및 이력 기록
                </button>
              </div>
            </form>

            <div className="profile-history-stack" style={{ marginTop: '14px' }}>
              <b style={{ fontSize: '14px' }}>상태 변경 이력</b>
              {statusLogs.map((log) => (
                <div key={log.id} className="profile-history-card">
                  <div className="profile-history-head">
                    <span>
                      {log.previous_status ? <b>{log.previous_status}</b> : <span>신규</span>}
                      {' → '}
                      <b>{log.new_status}</b>
                    </span>
                    <span className="muted tiny">
                      {log.changed_at} · {log.changed_by || '담당자'}
                    </span>
                  </div>
                  <div className="muted tiny" style={{ marginTop: '4px' }}>
                    사유: {log.reason || '-'}
                  </div>
                </div>
              ))}
              {!statusLogs.length && <Empty text="기록된 상태 변경 이력이 없습니다." />}
            </div>
          </div>
        )}

        {activeTab === 'linkage' && (
          <form onSubmit={handleLinkageSubmit}>
            <div className="form-grid">
              <label className="wide">
                연계 프로그램 (다중 선택)
                <div style={{ display: 'flex', flexWrap: 'wrap', gap: '8px', marginTop: '6px' }}>
                  {LINKAGE_SELECTABLE_PROGRAMS.map((prog) => {
                    const selected = parseProgramsList(linkageDraft.programs).includes(prog);
                    const st = getProgramStyle(prog);
                    return (
                      <button
                        key={prog}
                        type="button"
                        onClick={() => toggleLinkageProg(prog)}
                        style={{
                          padding: '6px 12px',
                          borderRadius: '999px',
                          fontSize: '13px',
                          fontWeight: selected ? 700 : 500,
                          border: selected ? `2px solid ${st.text}` : `1px solid ${st.border}`,
                          backgroundColor: selected ? st.bg : '#ffffff',
                          color: st.text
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
                서류 제출 상태
                <select
                  value={linkageDraft.doc_status}
                  onChange={(e) =>
                    setLinkageDraft({ ...linkageDraft, doc_status: e.target.value })
                  }
                >
                  {LINKAGE_DOC_STATUSES.map((st) => (
                    <option key={st} value={st}>
                      {st}
                    </option>
                  ))}
                </select>
              </label>

              <label>
                취업 현황
                <input
                  type="text"
                  placeholder="예: 구직활동 중, 취업 연계 완료"
                  value={linkageDraft.employment_status}
                  onChange={(e) =>
                    setLinkageDraft({ ...linkageDraft, employment_status: e.target.value })
                  }
                />
              </label>

              <label className="wide">
                사후관리 진행 상황 (1차·2차·3차 연계)
                <div className="followup-mini-grid">
                  <span>
                    1차: <b>{parsedFollowup?.round1_date || '미등록'}</b>
                  </span>
                  <span>
                    2차: <b>{parsedFollowup?.round2_date || '미등록'}</b>
                  </span>
                  <span>
                    3차: <b>{parsedFollowup?.round3_date || '미등록'}</b>
                  </span>
                </div>
              </label>

              <label className="wide">
                연계 비고 / 특이사항
                <textarea
                  rows="3"
                  value={linkageDraft.note}
                  onChange={(e) => setLinkageDraft({ ...linkageDraft, note: e.target.value })}
                />
              </label>
            </div>

            <div className="modal-actions between">
              <button type="button" className="secondary" onClick={onGoLinkagePage}>
                <ExternalLink size={14} /> 사후연계 메뉴에서 보기
              </button>
              <button type="submit" className="primary">
                사후 연계 정보 저장
              </button>
            </div>
          </form>
        )}
      </div>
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
        <button type="submit" className="primary">
          변경사항 저장
        </button>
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
              <p className="muted wide">
                등록된 공지가 없습니다. 우측 상단 &apos;+ 공지 추가&apos;를 눌러 추가하세요.
              </p>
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
              onChange={(e) =>
                setDraft({ ...draft, followup_schedule_keyword: e.target.value })
              }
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
        <button type="submit" className="primary">
          변경사항 저장
        </button>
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
          <p className="muted">
            사이드바 메뉴 이름·순서와 대시보드 표시 항목을 탭별로 직접 수정합니다.
          </p>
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
              <p>
                위·아래 화살표로 사이드바 순서를 변경하고, 원하는 메뉴명을 입력하거나 숨길 수 있습니다.
              </p>
            </div>
          </div>

          <div className="form-grid">
            {currentOrder.map((id, idx) => {
              const defaultLabel = navMap[id] || id;
              const isHidden = draft.hidden_menus.includes(id);
              return (
                <div key={id} className="event-row wide" style={{ gap: '12px' }}>
                  <div
                    className="order-btns"
                    style={{ display: 'flex', alignItems: 'center', gap: '4px' }}
                  >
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
            <button type="submit" className="primary">
              설정 저장
            </button>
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
        <p>
          Supabase 프로젝트를 생성한 뒤 환경변수를 설정하면 데이터 저장 기능을 사용할 수 있습니다.
        </p>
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

  const activeRecruit = dashConfig.recruit_cohorts?.[selectedCohort] || {
    short: '',
    mid: '',
    long: ''
  };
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
          <p style={{ color: 'inherit' }}>
            {siteConfig?.welcome_subtitle || '청도지 사업단의 주요 현황을 한눈에 확인할 수 있습니다.'}
          </p>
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
                  <p>{dashConfig.week_section_sub || `${weekRange.start} ~ ${weekRange.end}`}</p>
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
                  <button
                    type="button"
                    className="text-button"
                    onClick={() => onNavigate('participants')}
                  >
                    참여자 관리 →
                  </button>
                </div>
              </div>

              {cohortChartData.total > 0 ? (
                <div className="cohort-pie-wrap">
                  <div className="cohort-pie-chart-box">
                    <svg
                      viewBox="0 0 140 140"
                      className="cohort-pie-svg"
                      aria-label="기수별 참여자 비율 원형 그래프"
                    >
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
  const safeRules =
    Array.isArray(rules) && rules.length > 0
      ? rules
      : [{ key: columns[0]?.key || '', direction: 'asc' }];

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
              placeholder="직접 입력"
              value={customInput}
              onChange={(e) => setCustomInput(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  e.preventDefault();
                  addCustomProgram();
                }
              }}
              style={{
                flex: 1,
                minWidth: 0,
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
                border: '1px solid #94a3b8',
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

function DataTable({
  page,
  rows,
  allParticipants = [],
  cohortOptions = DEFAULT_COHORT_OPTIONS,
  participantName,
  getParticipantType,
  getLinkedProgram,
  getLinkedPrograms,
  onEdit,
  onDelete,
  onUpdateAttendanceInline,
  selectMode = false,
  selectedIds = [],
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
  if (!rows.length) return <Empty text="표시할 데이터가 없습니다." />;

  if (page === 'managers') {
    const allChecked = rows.length > 0 && rows.every((r) => selectedIds.includes(r.id));
    return (
      <div className="table-wrap">
        <table className="grid-lined-table" style={{ textAlign: 'center', tableLayout: 'fixed' }}>
          <thead>
            <tr>
              {selectMode && (
                <th style={{ width: '44px' }}>
                  <input
                    type="checkbox"
                    checked={allChecked}
                    onChange={() => onToggleSelectAllRows(rows)}
                    aria-label="전체 선택"
                  />
                </th>
              )}
              <th style={{ width: '28%' }}>
                <SortableHeader
                  label="담당자명"
                  active={managerSort?.key === 'name'}
                  direction={managerSort?.direction}
                  onClick={() => onSortManager('name')}
                />
              </th>
              <th style={{ width: '24%' }}>
                <SortableHeader
                  label="담당역할"
                  active={managerSort?.key === 'role'}
                  direction={managerSort?.direction}
                  onClick={() => onSortManager('role')}
                />
              </th>
              <th style={{ width: selectMode ? '36%' : '48%' }}>관리</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const roleVal = r.role || '매니저';
              const roleStyle = getManagerRoleStyle(roleVal);
              const isSelected = selectedIds.includes(r.id);
              return (
                <tr key={r.id} className={isSelected ? 'selected-row' : ''}>
                  {selectMode && (
                    <td>
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => onToggleSelectId(r.id)}
                        aria-label={`${r.name} 선택`}
                      />
                    </td>
                  )}
                  <td style={{ fontSize: '15px', fontWeight: 700, color: '#0f172a' }}>
                    {r.name}
                  </td>
                  <td>
                    <span
                      className="type-color-badge"
                      style={{
                        backgroundColor: roleStyle.bg,
                        color: roleStyle.text,
                        borderColor: roleStyle.border,
                        fontSize: '14px'
                      }}
                    >
                      {roleVal}
                    </span>
                  </td>
                  <td>
                    <div className="row-actions" style={{ justifyContent: 'center' }}>
                      <button
                        type="button"
                        style={{ whiteSpace: 'nowrap' }}
                        onClick={() => onEdit(r)}
                      >
                        수정
                      </button>
                      <button
                        type="button"
                        className="danger"
                        style={{ whiteSpace: 'nowrap' }}
                        onClick={() => onDelete(r.id)}
                      >
                        삭제
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  }

  if (page === 'attendance') {
    return (
      <div className="table-wrap">
        <table className="grid-lined-table" style={{ textAlign: 'center', tableLayout: 'fixed' }}>
          <thead>
            <tr>
              <th style={{ width: '16%' }}>일자</th>
              <th style={{ width: '22%' }}>참여자</th>
              <th style={{ width: '16%' }}>출결 상태</th>
              <th style={{ width: '28%' }}>비고</th>
              <th style={{ width: '18%' }}>관리</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const stVal = r.status || '출석';
              return (
                <tr key={r.id}>
                  <td>
                    <input
                      type="date"
                      value={normalizeDateInput(r.attend_date) || ''}
                      onChange={(e) =>
                        onUpdateAttendanceInline?.(r, { attend_date: e.target.value })
                      }
                      style={{
                        fontSize: '14px',
                        padding: '4px 6px',
                        borderRadius: '6px',
                        border: '1px solid #cbd5e1',
                        backgroundColor: '#ffffff',
                        color: '#0f172a',
                        maxWidth: '100%'
                      }}
                    />
                  </td>

                  <td>
                    <select
                      value={r.participant_id || ''}
                      onChange={(e) =>
                        onUpdateAttendanceInline?.(r, { participant_id: e.target.value })
                      }
                      style={{
                        fontSize: '14px',
                        fontWeight: 600,
                        padding: '4px 8px',
                        borderRadius: '8px',
                        border: '1px solid #cbd5e1',
                        backgroundColor: '#f8fafc',
                        color: '#0f172a',
                        maxWidth: '100%'
                      }}
                    >
                      <option value="">참여자 선택</option>
                      {allParticipants.map((p) => (
                        <option key={p.id} value={p.id}>
                          {p.name} ({p.cohort || '1기'})
                        </option>
                      ))}
                    </select>
                  </td>

                  <td>
                    <select
                      value={stVal}
                      onChange={(e) => onUpdateAttendanceInline?.(r, { status: e.target.value })}
                      style={{
                        fontSize: '14px',
                        fontWeight: 700,
                        padding: '4px 10px',
                        borderRadius: '999px',
                        border: '1px solid #cbd5e1',
                        backgroundColor: stVal === '출석' ? '#DCFCE7' : '#FEF3C7',
                        color: stVal === '출석' ? '#166534' : '#92400E',
                        cursor: 'pointer'
                      }}
                    >
                      {ATTENDANCE_STATUS_OPTIONS.map((opt) => (
                        <option
                          key={opt}
                          value={opt}
                          style={{ backgroundColor: '#ffffff', color: '#0f172a' }}
                        >
                          {opt}
                        </option>
                      ))}
                    </select>
                  </td>

                  <td>
                    <input
                      type="text"
                      value={r.memo || ''}
                      placeholder="비고 입력"
                      onChange={(e) => onUpdateAttendanceInline?.(r, { memo: e.target.value })}
                      style={{
                        width: '100%',
                        fontSize: '14px',
                        padding: '4px 8px',
                        borderRadius: '6px',
                        border: '1px solid #cbd5e1',
                        backgroundColor: '#ffffff',
                        color: '#0f172a'
                      }}
                    />
                  </td>

                  <td>
                    <div className="row-actions" style={{ justifyContent: 'center' }}>
                      <button
                        type="button"
                        style={{ whiteSpace: 'nowrap' }}
                        onClick={() => onEdit(r)}
                      >
                        수정
                      </button>
                      <button
                        type="button"
                        className="danger"
                        style={{ whiteSpace: 'nowrap' }}
                        onClick={() => onDelete(r.id)}
                      >
                        삭제
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  }

  if (page === 'consultations') {
    const allChecked = rows.length > 0 && rows.every((r) => selectedIds.includes(r.id));
    const cohortSelectList = cohortOptions.length > 0 ? cohortOptions : DEFAULT_COHORT_OPTIONS;
    return (
      <div className="table-wrap">
        <table className="grid-lined-table" style={{ textAlign: 'center', tableLayout: 'fixed' }}>
          <thead>
            <tr>
              {selectMode && (
                <th style={{ width: '40px' }}>
                  <input
                    type="checkbox"
                    checked={allChecked}
                    onChange={() => onToggleSelectAllRows(rows)}
                    aria-label="전체 선택"
                  />
                </th>
              )}
              <th style={{ width: '10%' }}>
                <SortableHeader
                  label="이름"
                  active={linkageSort?.key === 'name'}
                  direction={linkageSort?.direction}
                  onClick={() => onSortLinkage('name')}
                />
              </th>
              <th style={{ width: '9%' }}>
                <SortableHeader
                  label="기수"
                  active={linkageSort?.key === 'cohort'}
                  direction={linkageSort?.direction}
                  onClick={() => onSortLinkage('cohort')}
                />
              </th>
              <th style={{ width: '9%' }}>
                <SortableHeader
                  label="유형"
                  active={linkageSort?.key === 'program_type'}
                  direction={linkageSort?.direction}
                  onClick={() => onSortLinkage('program_type')}
                />
              </th>
              <th style={{ width: '21%' }}>
                <SortableHeader
                  label="사후연계 프로그램"
                  active={linkageSort?.key === 'program'}
                  direction={linkageSort?.direction}
                  onClick={() => onSortLinkage('program')}
                />
              </th>
              <th style={{ width: '13%' }}>
                <SortableHeader
                  label="서류 제출 상태"
                  active={linkageSort?.key === 'doc_status'}
                  direction={linkageSort?.direction}
                  onClick={() => onSortLinkage('doc_status')}
                />
              </th>
              <th style={{ width: '16%' }}>특이사항</th>
              <th style={{ width: '7%' }}>
                <SortableHeader
                  label="완료"
                  active={linkageSort?.key === 'completed'}
                  direction={linkageSort?.direction}
                  onClick={() => onSortLinkage('completed')}
                />
              </th>
              <th style={{ width: selectMode ? '11%' : '11%' }}>관리</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const meta = parseLinkageMeta(r);
              const nameVal = meta.participant_name || participantName(r.participant_id);
              const cohortVal = meta.cohort || '1기';
              const cohortChoices = cohortSelectList.includes(cohortVal)
                ? cohortSelectList
                : [...cohortSelectList, cohortVal];
              const cStyle = getCohortStyle(cohortVal);
              const typeVal = getParticipantType
                ? getParticipantType(nameVal, meta.program_type)
                : meta.program_type;
              const tStyle = getParticipantTypeStyle(typeVal);
              const progList = meta.programs;
              const docStatusVal = meta.doc_status || '서류 제출전';
              const docStyle = getDocStatusStyle(docStatusVal);
              const isCompleted = Boolean(meta.completed);
              const isSelected = selectedIds.includes(r.id);

              return (
                <tr key={r.id} className={isSelected ? 'selected-row' : ''}>
                  {selectMode && (
                    <td>
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => onToggleSelectId(r.id)}
                        aria-label={`${nameVal} 선택`}
                      />
                    </td>
                  )}
                  <td
                    style={{
                      fontSize: '15px',
                      fontWeight: 700,
                      color: '#0f172a',
                      wordBreak: 'keep-all'
                    }}
                  >
                    {nameVal}
                  </td>
                  <td>
                    <select
                      aria-label={`${nameVal} 기수`}
                      value={cohortVal}
                      onChange={(e) =>
                        onUpdateLinkageInline?.(r, { cohort: e.target.value })
                      }
                      style={{
                        backgroundColor: cStyle.bg,
                        color: cStyle.text,
                        border: `1px solid ${cStyle.border}`,
                        borderRadius: '999px',
                        padding: '3px 8px',
                        fontWeight: 700,
                        fontSize: '13px',
                        cursor: 'pointer',
                        maxWidth: '100%'
                      }}
                    >
                      {cohortChoices.map((c) => (
                        <option
                          key={c}
                          value={c}
                          style={{ backgroundColor: '#ffffff', color: '#0f172a' }}
                        >
                          {c}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <select
                      aria-label={`${nameVal} 유형`}
                      value={typeVal}
                      onChange={(e) =>
                        onUpdateLinkageInline?.(r, { program_type: e.target.value })
                      }
                      style={{
                        backgroundColor: tStyle.bg,
                        color: tStyle.text,
                        border: `1px solid ${tStyle.border}`,
                        borderRadius: '999px',
                        padding: '3px 8px',
                        fontWeight: 700,
                        fontSize: '13px',
                        cursor: 'pointer',
                        maxWidth: '100%'
                      }}
                    >
                      {PARTICIPANT_TYPE_OPTIONS.map((tp) => (
                        <option
                          key={tp}
                          value={tp}
                          style={{ backgroundColor: '#ffffff', color: '#0f172a' }}
                        >
                          {tp}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td style={{ fontSize: '14px' }}>
                    <MultiProgramCellPicker
                      programs={progList}
                      onChangePrograms={(nextProgs) =>
                        onUpdateLinkageInline?.(r, { programs: nextProgs })
                      }
                    />
                  </td>
                  <td>
                    <select
                      aria-label={`${nameVal} 서류 제출 상태`}
                      value={docStatusVal}
                      onChange={(e) => onChangeLinkageDocStatus?.(r, e.target.value)}
                      style={{
                        backgroundColor: docStyle.bg,
                        color: docStyle.text,
                        border: `1px solid ${docStyle.border}`,
                        borderRadius: '999px',
                        padding: '3px 10px',
                        fontWeight: 700,
                        fontSize: '13px',
                        cursor: 'pointer',
                        maxWidth: '100%'
                      }}
                    >
                      {LINKAGE_DOC_STATUSES.map((st) => (
                        <option
                          key={st}
                          value={st}
                          style={{ backgroundColor: '#ffffff', color: '#0f172a' }}
                        >
                          {st}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td
                    style={{
                      fontSize: '14px',
                      color: '#334155',
                      whiteSpace: 'pre-line',
                      wordBreak: 'break-word'
                    }}
                  >
                    {meta.note || '-'}
                  </td>
                  <td>
                    <input
                      type="checkbox"
                      checked={isCompleted}
                      onChange={() => onToggleLinkageCompleted?.(r)}
                      aria-label={`${nameVal} 완료 여부`}
                      style={{ width: '18px', height: '18px', cursor: 'pointer' }}
                    />
                  </td>
                  <td>
                    <div
                      className="row-actions"
                      style={{ justifyContent: 'center', gap: '4px', flexWrap: 'nowrap' }}
                    >
                      <button
                        type="button"
                        style={{ padding: '5px 8px', fontSize: '13px', whiteSpace: 'nowrap' }}
                        onClick={() => onEdit(r)}
                      >
                        수정
                      </button>
                      <button
                        type="button"
                        className="danger"
                        style={{ padding: '5px 8px', fontSize: '13px', whiteSpace: 'nowrap' }}
                        onClick={() => onDelete(r.id)}
                      >
                        삭제
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  }

  if (page === 'followups') {
    const allChecked = rows.length > 0 && rows.every((r) => selectedIds.includes(r.id));
    const cohortSelectList = cohortOptions.length > 0 ? cohortOptions : DEFAULT_COHORT_OPTIONS;
    return (
      <div className="table-wrap">
        <table className="grid-lined-table" style={{ textAlign: 'center', tableLayout: 'fixed' }}>
          <thead>
            <tr>
              {selectMode && (
                <th style={{ width: '40px' }}>
                  <input
                    type="checkbox"
                    checked={allChecked}
                    onChange={() => onToggleSelectAllRows(rows)}
                    aria-label="전체 선택"
                  />
                </th>
              )}
              <th style={{ width: '10%' }}>
                <SortableHeader
                  label="이름"
                  active={followupSort?.key === 'name'}
                  direction={followupSort?.direction}
                  onClick={() => onSortFollowup('name')}
                />
              </th>
              <th style={{ width: '9%' }}>
                <SortableHeader
                  label="기수"
                  active={followupSort?.key === 'cohort'}
                  direction={followupSort?.direction}
                  onClick={() => onSortFollowup('cohort')}
                />
              </th>
              <th style={{ width: '9%' }}>
                <SortableHeader
                  label="유형"
                  active={followupSort?.key === 'program_type'}
                  direction={followupSort?.direction}
                  onClick={() => onSortFollowup('program_type')}
                />
              </th>
              <th style={{ width: '20%' }}>
                <SortableHeader
                  label="사후연계 프로그램"
                  active={followupSort?.key === 'program'}
                  direction={followupSort?.direction}
                  onClick={() => onSortFollowup('program')}
                />
              </th>
              <th style={{ width: '13.5%' }}>
                <SortableHeader
                  label="사후관리 1차"
                  active={followupSort?.key === 'round1'}
                  direction={followupSort?.direction}
                  onClick={() => onSortFollowup('round1')}
                />
              </th>
              <th style={{ width: '13.5%' }}>
                <SortableHeader
                  label="사후관리 2차"
                  active={followupSort?.key === 'round2'}
                  direction={followupSort?.direction}
                  onClick={() => onSortFollowup('round2')}
                />
              </th>
              <th style={{ width: '13.5%' }}>
                <SortableHeader
                  label="사후관리 3차"
                  active={followupSort?.key === 'round3'}
                  direction={followupSort?.direction}
                  onClick={() => onSortFollowup('round3')}
                />
              </th>
              <th style={{ width: '12%' }}>관리</th>
            </tr>
          </thead>
          <tbody>
            {rows.map((r) => {
              const fu = parseFollowupDates(r);
              const nameVal = fu.participant_name || participantName(r.participant_id);
              const cohortVal = fu.cohort || '1기';
              const cohortChoices = cohortSelectList.includes(cohortVal)
                ? cohortSelectList
                : [...cohortSelectList, cohortVal];
              const cStyle = getCohortStyle(cohortVal);
              const typeVal = getParticipantType
                ? getParticipantType(nameVal, fu.program_type)
                : fu.program_type;
              const tStyle = getParticipantTypeStyle(typeVal);
              const progList =
                fu.programs.length > 0
                  ? fu.programs
                  : getLinkedPrograms
                  ? getLinkedPrograms(nameVal, fu.program)
                  : parseProgramsList(fu.program);
              const isSelected = selectedIds.includes(r.id);

              return (
                <tr key={r.id} className={isSelected ? 'selected-row' : ''}>
                  {selectMode && (
                    <td>
                      <input
                        type="checkbox"
                        checked={isSelected}
                        onChange={() => onToggleSelectId(r.id)}
                        aria-label={`${nameVal} 선택`}
                      />
                    </td>
                  )}
                  <td
                    style={{
                      fontSize: '15px',
                      fontWeight: 700,
                      color: '#0f172a',
                      wordBreak: 'keep-all'
                    }}
                  >
                    {nameVal}
                  </td>
                  <td>
                    <select
                      aria-label={`${nameVal} 기수`}
                      value={cohortVal}
                      onChange={(e) =>
                        onUpdateFollowupInline?.(r, { cohort: e.target.value })
                      }
                      style={{
                        backgroundColor: cStyle.bg,
                        color: cStyle.text,
                        border: `1px solid ${cStyle.border}`,
                        borderRadius: '999px',
                        padding: '3px 8px',
                        fontWeight: 700,
                        fontSize: '13px',
                        cursor: 'pointer',
                        maxWidth: '100%'
                      }}
                    >
                      {cohortChoices.map((c) => (
                        <option
                          key={c}
                          value={c}
                          style={{ backgroundColor: '#ffffff', color: '#0f172a' }}
                        >
                          {c}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td>
                    <select
                      aria-label={`${nameVal} 유형`}
                      value={typeVal}
                      onChange={(e) =>
                        onUpdateFollowupInline?.(r, { program_type: e.target.value })
                      }
                      style={{
                        backgroundColor: tStyle.bg,
                        color: tStyle.text,
                        border: `1px solid ${tStyle.border}`,
                        borderRadius: '999px',
                        padding: '3px 8px',
                        fontWeight: 700,
                        fontSize: '13px',
                        cursor: 'pointer',
                        maxWidth: '100%'
                      }}
                    >
                      {PARTICIPANT_TYPE_OPTIONS.map((tp) => (
                        <option
                          key={tp}
                          value={tp}
                          style={{ backgroundColor: '#ffffff', color: '#0f172a' }}
                        >
                          {tp}
                        </option>
                      ))}
                    </select>
                  </td>
                  <td style={{ fontSize: '14px' }}>
                    <MultiProgramCellPicker
                      programs={progList}
                      onChangePrograms={(nextProgs) =>
                        onUpdateFollowupInline?.(r, { programs: nextProgs })
                      }
                    />
                  </td>
                  <td>
                    <input
                      type="date"
                      value={fu.round1_date || ''}
                      onChange={(e) =>
                        onChangeFollowupRound?.(r, 'round1_date', e.target.value)
                      }
                      aria-label={`${nameVal} 사후관리 1차`}
                      style={{
                        fontSize: '13px',
                        padding: '4px 6px',
                        borderRadius: '6px',
                        border: '1px solid #cbd5e1',
                        backgroundColor: '#ffffff',
                        color: '#0f172a',
                        maxWidth: '100%'
                      }}
                    />
                  </td>
                  <td>
                    <input
                      type="date"
                      value={fu.round2_date || ''}
                      onChange={(e) =>
                        onChangeFollowupRound?.(r, 'round2_date', e.target.value)
                      }
                      aria-label={`${nameVal} 사후관리 2차`}
                      style={{
                        fontSize: '13px',
                        padding: '4px 6px',
                        borderRadius: '6px',
                        border: '1px solid #cbd5e1',
                        backgroundColor: '#ffffff',
                        color: '#0f172a',
                        maxWidth: '100%'
                      }}
                    />
                  </td>
                  <td>
                    <input
                      type="date"
                      value={fu.round3_date || ''}
                      onChange={(e) =>
                        onChangeFollowupRound?.(r, 'round3_date', e.target.value)
                      }
                      aria-label={`${nameVal} 사후관리 3차`}
                      style={{
                        fontSize: '13px',
                        padding: '4px 6px',
                        borderRadius: '6px',
                        border: '1px solid #cbd5e1',
                        backgroundColor: '#ffffff',
                        color: '#0f172a',
                        maxWidth: '100%'
                      }}
                    />
                  </td>
                  <td>
                    <div
                      className="row-actions"
                      style={{ justifyContent: 'center', gap: '4px', flexWrap: 'nowrap' }}
                    >
                      <button
                        type="button"
                        style={{ padding: '5px 8px', fontSize: '13px', whiteSpace: 'nowrap' }}
                        onClick={() => onEdit(r)}
                      >
                        수정
                      </button>
                      <button
                        type="button"
                        className="danger"
                        style={{ padding: '5px 8px', fontSize: '13px', whiteSpace: 'nowrap' }}
                        onClick={() => onDelete(r.id)}
                      >
                        삭제
                      </button>
                    </div>
                  </td>
                </tr>
              );
            })}
          </tbody>
        </table>
      </div>
    );
  }

  return null;
}

function CalendarPage({ rows, month, setMonth, onAdd, onAddOnDate, onEdit }) {
  const [selectedCategory, setSelectedCategory] = useState('ALL');
  const [selectedDay, setSelectedDay] = useState(today);
  const [dayModalOpen, setDayModalOpen] = useState(false);

  const year = month.getFullYear();
  const m = month.getMonth();
  const first = new Date(year, m, 1);
  const startDay = first.getDay();
  const daysInMonth = new Date(year, m + 1, 0).getDate();
  const cells = [];
  for (let i = 0; i < startDay; i++) cells.push(null);
  for (let d = 1; d <= daysInMonth; d++) cells.push(d);

  const categoryFilteredSchedules = useMemo(() => {
    if (selectedCategory === 'ALL') return rows.schedules || [];
    return (rows.schedules || []).filter((s) => (s.category || '기타') === selectedCategory);
  }, [rows.schedules, selectedCategory]);

  const byDay = {};
  categoryFilteredSchedules.forEach((s) => {
    const d = s.start_at?.slice(0, 10);
    if (!d) return;
    byDay[d] = byDay[d] || [];
    byDay[d].push(s);
  });

  Object.keys(byDay).forEach((d) => {
    byDay[d].sort((a, b) => String(a.start_at || '').localeCompare(String(b.start_at || '')));
  });

  const selectedSchedules = useMemo(() => {
    const list = byDay[selectedDay] || [];
    return [...list].sort((a, b) => String(a.start_at || '').localeCompare(String(b.start_at || '')));
  }, [byDay, selectedDay]);

  const monthScheduleCount = useMemo(() => {
    const prefix = `${year}-${pad2(m + 1)}-`;
    return categoryFilteredSchedules.filter((s) => String(s.start_at || '').startsWith(prefix))
      .length;
  }, [categoryFilteredSchedules, year, m]);

  const handleDayClick = (dateStr) => {
    setSelectedDay(dateStr);
    setDayModalOpen(true);
  };

  const selectedHolidayName = getHolidayName(selectedDay);

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">SCHEDULE CALENDAR</p>
          <h1>사업단 일정</h1>
          <p className="muted">
            월간 일정을 확인하고 날짜를 클릭해 세부 일정을 조회하거나 등록합니다.
          </p>
        </div>
        <div className="month-nav">
          <button onClick={() => setMonth(new Date(year, m - 1, 1))}>
            <ChevronLeft size={16} />
          </button>
          <b>
            {year}년 {m + 1}월
          </b>
          <button onClick={() => setMonth(new Date(year, m + 1, 1))}>
            <ChevronRight size={16} />
          </button>
          <button className="primary" onClick={onAdd}>
            <Plus size={16} /> 일정 등록
          </button>
        </div>
      </div>

      <div className="calendar-filter-bar">
        <div className="category-filter-pills">
          <button
            type="button"
            className={'cat-pill ' + (selectedCategory === 'ALL' ? 'active' : '')}
            onClick={() => setSelectedCategory('ALL')}
          >
            전체 일정
          </button>
          {SCHEDULE_CATEGORIES.map((cat) => {
            const st = getCategoryStyle(cat);
            const active = selectedCategory === cat;
            return (
              <button
                key={cat}
                type="button"
                className={'cat-pill ' + (active ? 'active' : '')}
                style={
                  active
                    ? { backgroundColor: st.border, borderColor: st.border, color: '#ffffff' }
                    : { backgroundColor: st.bg, borderColor: st.border, color: st.text }
                }
                onClick={() => setSelectedCategory(cat)}
              >
                {cat}
              </button>
            );
          })}
        </div>
        <span className="muted">
          이번 달 일정 <b>{monthScheduleCount}</b>건 · 날짜 클릭 시 상세 일정 창 열림
        </span>
      </div>

      <div className="calendar-panel-full">
        <div className="calendar panel">
          <div className="cal-head">
            {['일', '월', '화', '수', '목', '금', '토'].map((d, idx) => (
              <div
                key={d}
                className={
                  idx === 0 ? 'sun-head' : idx === 6 ? 'sat-head' : ''
                }
              >
                {d}
              </div>
            ))}
          </div>
          <div className="cal-grid">
            {cells.map((d, i) => {
              if (!d) return <div key={i} className="cal-cell empty" />;
              const dateStr = `${year}-${pad2(m + 1)}-${pad2(d)}`;
              const dayOfWeek = new Date(year, m, d).getDay();
              const holidayName = getHolidayName(dateStr);
              const isSundayOrHoliday = dayOfWeek === 0 || Boolean(holidayName);
              const isSaturday = dayOfWeek === 6 && !isSundayOrHoliday;

              const dayItems = byDay[dateStr] || [];
              const visibleItems = dayItems.slice(0, 3);
              const overflowCount = dayItems.length - visibleItems.length;
              const isSelected = selectedDay === dateStr;
              const isTodayCell = dateStr === today;

              return (
                <div
                  key={i}
                  onClick={() => handleDayClick(dateStr)}
                  className={
                    'cal-cell ' +
                    (isTodayCell ? 'today ' : '') +
                    (isSelected ? 'selected ' : '') +
                    (isSundayOrHoliday ? 'is-holiday-cell ' : '') +
                    (isSaturday ? 'is-sat-cell ' : '')
                  }
                >
                  <div className="cal-day-top">
                    <span
                      className={
                        'cal-day ' +
                        (isSundayOrHoliday ? 'holiday-num' : isSaturday ? 'sat-num' : '')
                      }
                    >
                      {d}
                    </span>
                    {holidayName && <span className="holiday-tag">{holidayName}</span>}
                    {dayItems.length > 0 && (
                      <span className="cal-count-badge">{dayItems.length}</span>
                    )}
                  </div>

                  <div className="cal-events-stack">
                    {visibleItems.map((s) => {
                      const st = getCategoryStyle(s.category);
                      const timeLabel = formatTimeShort(s);
                      return (
                        <button
                          key={s.id}
                          type="button"
                          className="cal-event-chip"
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
                          {timeLabel && <span className="chip-time">{timeLabel}</span>}
                          <span className="chip-title">{s.title}</span>
                        </button>
                      );
                    })}
                    {overflowCount > 0 && (
                      <span className="cal-more-chip">+{overflowCount}건 더보기</span>
                    )}
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      </div>

      {dayModalOpen && (
        <div
          className="modal-backdrop"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setDayModalOpen(false);
          }}
        >
          <div className="modal modal-wide">
            <div className="modal-head">
              <div>
                <p className="eyebrow">DAILY SCHEDULE DETAIL</p>
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
                  <h2>{formatKoreanDateShort(selectedDay)} 일정</h2>
                  {selectedHolidayName && (
                    <span className="holiday-badge-inline">{selectedHolidayName}</span>
                  )}
                </div>
                <p className="muted" style={{ marginTop: '4px' }}>
                  총 <b>{selectedSchedules.length}</b>건의 일정이 등록되어 있습니다.
                </p>
              </div>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setDayModalOpen(false)}
              >
                <X />
              </button>
            </div>

            <div className="day-modal-actions-top">
              <button
                type="button"
                className="primary"
                onClick={() => {
                  setDayModalOpen(false);
                  onAddOnDate ? onAddOnDate(selectedDay) : onAdd();
                }}
              >
                <Plus size={15} /> 이 날짜에 일정 추가
              </button>
            </div>

            {selectedSchedules.length ? (
              <div className="day-detail-list">
                {selectedSchedules.map((s) => {
                  const st = getCategoryStyle(s.category);
                  const mgrs = extractScheduleManagers(s);
                  const timeRange = formatScheduleTimeRange(s);
                  return (
                    <div
                      key={s.id}
                      className="day-detail-card"
                      style={{ borderLeftColor: st.border }}
                    >
                      <div className="day-detail-card-top">
                        <div className="day-detail-title-wrap">
                          <span
                            className="cat-mini-badge"
                            style={{ backgroundColor: st.badgeBg, color: st.badgeText }}
                          >
                            {s.category || '기타'}
                          </span>
                          <b>{s.title}</b>
                        </div>
                        <button
                          type="button"
                          className="secondary day-edit-btn"
                          onClick={() => {
                            setDayModalOpen(false);
                            onEdit(s);
                          }}
                        >
                          <Pencil size={13} /> 수정
                        </button>
                      </div>

                      <div className="day-detail-meta">
                        {timeRange && (
                          <span>
                            <Clock3 size={14} /> {timeRange}
                          </span>
                        )}
                        {s.location && (
                          <span>
                            <MapPin size={14} /> {s.location}
                          </span>
                        )}
                        {Number(s.expected_count) > 0 && (
                          <span>
                            <Users size={14} /> 참여 {s.expected_count}명
                          </span>
                        )}
                        {mgrs.length > 0 && (
                          <span>
                            <UserRound size={14} /> {mgrs.join(', ')}
                          </span>
                        )}
                      </div>

                      {s.description && <p className="day-detail-desc">{s.description}</p>}
                    </div>
                  );
                })}
              </div>
            ) : (
              <Empty text="선택한 날짜에 등록된 일정이 없습니다." />
            )}
          </div>
        </div>
      )}
    </>
  );
}

function Stats({ rows }) {
  const active = rows.participants.filter(
    (p) => normalizeParticipantStatus(p.status) === '참여중'
  ).length;
  const completed = rows.participants.filter((p) => isCompletedStatus(p.status)).length;
  const dropped = rows.participants.filter((p) => isDroppedStatus(p.status)).length;
  const present = rows.attendance.filter((a) => a.status === '출석').length;
  const rate = rows.attendance.length
    ? Math.round((present / rows.attendance.length) * 100)
    : 0;

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">PERFORMANCE ANALYTICS</p>
          <h1>성과 통계</h1>
          <p className="muted">참여자 현황과 출석률, 사후연계·사후관리 지표를 집계합니다.</p>
        </div>
      </div>
      <div className="stat-grid">
        <StatCard label="전체 참여자" value={rows.participants.length} unit="명" note="등록 기준" icon={Users} />
        <StatCard
          label="참여중 / 수료 / 중도"
          value={`${active}/${completed}/${dropped}`}
          unit="명"
          note="실시간 상태 집계"
          icon={GraduationCap}
        />
        <StatCard label="출석률" value={rate} unit="%" note={`${present}/${rows.attendance.length}건 출석`} icon={ClipboardCheck} />
        <StatCard label="사후연계 건수" value={rows.consultations.length} unit="건" note="등록 기준" icon={Link2} />
      </div>
    </>
  );
}

function LinkageWorkspaceView({
  rows,
  allParticipants,
  cohortOptions,
  counselingLogs,
  programLogs,
  followupRows,
  selectMode,
  selectedIds,
  onToggleSelectId,
  onToggleSelectAllRows,
  onBulkDelete,
  onOpenNew,
  onBulkSync,
  onUpdateLinkageInline,
  onAddCounselingLog,
  onDeleteRow
}) {
  const [searchText, setSearchText] = useState('');
  const [cohortFilter, setCohortFilter] = useState('ALL');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [programFilter, setProgramFilter] = useState('ALL');
  const [docFilter, setDocFilter] = useState('ALL');
  const [empFilter, setEmpFilter] = useState('ALL');
  const [manageFilter, setManageFilter] = useState('ALL');
  const [showAdvancedTools, setShowAdvancedTools] = useState(false);

  const [currentPage, setCurrentPage] = useState(1);
  const pageSize = 10;

  // 우측 고정 상세 패널 상태 (새 창/모달 대신 우측에 고정 렌더링)
  const [selectedRowId, setSelectedRowId] = useState(null);
  const [panelClosedByUser, setPanelClosedByUser] = useState(false);
  const [detailTab, setDetailTab] = useState('basic'); // basic | history | docs | employment | note

  // 패널 내 빠른 편집 드래프트
  const [activityDraft, setActivityDraft] = useState({
    consulted_at: new Date().toISOString().slice(0, 10),
    content: ''
  });
  const [noteDraft, setNoteDraft] = useState('');
  const [customProgInput, setCustomProgInput] = useState('');

  // rows와 참여자 마스터 정보 결합
  const enrichedRows = useMemo(() => {
    return (rows || []).map((r) => {
      const meta = parseLinkageMeta(r);
      const matchedP =
        (allParticipants || []).find((p) => p.id === r.participant_id) ||
        (allParticipants || []).find(
          (p) =>
            String(p.name || '').trim().toLowerCase() ===
            String(meta.participant_name || '').trim().toLowerCase()
        ) ||
        null;
      const pMeta = matchedP ? parseParticipantMeta(matchedP) : {};
      const displayName = meta.participant_name || matchedP?.name || '이름 미상';
      const cohort = meta.cohort || matchedP?.cohort || '1기';
      const programType = meta.program_type || pMeta.program_type || '단기';
      const programs =
        Array.isArray(meta.programs) && meta.programs.length > 0
          ? meta.programs
          : [];
      const docStatus = normalizeLinkageDocStatus(meta.doc_status);
      const empStatus = normalizeLinkageEmpStatus(meta.employment_status, meta.completed);
      const manageStatus = meta.completed ? '관리 완료' : '관리 중';

      return {
        raw: r,
        id: r.id,
        participantId: matchedP?.id || r.participant_id || null,
        participantObj: matchedP,
        displayName,
        cohort,
        programType,
        programs,
        docStatus,
        empStatus,
        manageStatus,
        completed: Boolean(meta.completed),
        note: meta.note || '',
        phone: matchedP?.phone || meta.phone || '',
        completionDate: pMeta.completion_date || pMeta.end_date || meta.completion_date || '',
        consultedAt: r.consulted_at || '',
        createdAt: r.created_at || r.consulted_at || '',
        checklist: meta.checklist || {
          completion_cert: docStatus === '제출완료',
          linkage_form: docStatus === '제출완료',
          job_reg_cert: docStatus === '제출완료',
          evidence_doc: false
        },
        companyName: meta.company_name || ''
      };
    });
  }, [rows, allParticipants]);

  // 상단 4개 KPI 통계
  const kpiStats = useMemo(() => {
    const total = enrichedRows.length;
    const unsubmitted = enrichedRows.filter((item) => item.docStatus === '미제출').length;
    const employed = enrichedRows.filter((item) => item.empStatus === '취업').length;
    const incomplete = enrichedRows.filter((item) => !item.completed).length;

    const nowYm = new Date().toISOString().slice(0, 7);
    const recentAdded = enrichedRows.filter((item) =>
      String(item.createdAt || '').startsWith(nowYm)
    ).length;

    const pct = (n) => (total > 0 ? ((n / total) * 100).toFixed(1) : '0.0');

    return {
      total,
      recentAdded,
      unsubmitted,
      unsubmittedPct: pct(unsubmitted),
      employed,
      employedPct: pct(employed),
      incomplete,
      incompletePct: pct(incomplete)
    };
  }, [enrichedRows]);

  // 퀵 필터 카운트 (기수/유형)
  const quickCounts = useMemo(() => {
    const cohortMap = {};
    const typeMap = { 단기: 0, 중기: 0, 장기: 0 };
    enrichedRows.forEach((item) => {
      cohortMap[item.cohort] = (cohortMap[item.cohort] || 0) + 1;
      if (typeMap[item.programType] !== undefined) {
        typeMap[item.programType] += 1;
      }
    });
    return { cohortMap, typeMap };
  }, [enrichedRows]);

  // 필터 적용
  const filteredList = useMemo(() => {
    const q = searchText.trim().toLowerCase();
    return enrichedRows.filter((item) => {
      if (cohortFilter !== 'ALL' && item.cohort !== cohortFilter) return false;
      if (typeFilter !== 'ALL' && item.programType !== typeFilter) return false;
      if (programFilter !== 'ALL') {
        if (programFilter === '없음') {
          if (item.programs.length > 0) return false;
        } else if (!item.programs.includes(programFilter)) {
          return false;
        }
      }
      if (docFilter !== 'ALL' && item.docStatus !== docFilter) return false;
      if (empFilter !== 'ALL' && item.empStatus !== empFilter) return false;
      if (manageFilter !== 'ALL' && item.manageStatus !== manageFilter) return false;

      if (!q) return true;
      return (
        item.displayName.toLowerCase().includes(q) ||
        item.cohort.toLowerCase().includes(q) ||
        item.programType.toLowerCase().includes(q) ||
        item.programs.join(', ').toLowerCase().includes(q) ||
        item.note.toLowerCase().includes(q)
      );
    });
  }, [
    enrichedRows,
    searchText,
    cohortFilter,
    typeFilter,
    programFilter,
    docFilter,
    empFilter,
    manageFilter
  ]);

  const totalPages = Math.max(1, Math.ceil(filteredList.length / pageSize));
  const safePage = Math.min(currentPage, totalPages);
  const paginatedRows = useMemo(() => {
    const start = (safePage - 1) * pageSize;
    return filteredList.slice(start, start + pageSize);
  }, [filteredList, safePage]);

  // 기본 첫 번째 행 자동 선택 (사용자가 X로 닫지 않은 경우)
  useEffect(() => {
    if (panelClosedByUser) return;
    if (!filteredList.length) {
      setSelectedRowId(null);
      return;
    }
    const exists = filteredList.some((item) => item.id === selectedRowId);
    if (!exists) {
      setSelectedRowId(filteredList[0].id);
    }
  }, [filteredList, selectedRowId, panelClosedByUser]);

  const activeItem = useMemo(
    () => enrichedRows.find((item) => item.id === selectedRowId) || null,
    [enrichedRows, selectedRowId]
  );

  useEffect(() => {
    if (activeItem) {
      setNoteDraft(activeItem.note || '');
    }
  }, [activeItem?.id]);

  // 선택된 참여자의 활동/상담 이력 통합
  const activeHistoryLogs = useMemo(() => {
    if (!activeItem) return [];
    const list = [];

    (counselingLogs || []).forEach((log) => {
      if (activeItem.participantId && log.participant_id === activeItem.participantId) {
        list.push({
          id: `c-${log.id}`,
          date: formatDotDate(log.consulted_at),
          text: log.result ? `${log.content} - ${log.result}` : log.content,
          color: '#2563EB'
        });
      }
    });

    (programLogs || []).forEach((log) => {
      if (activeItem.participantId && log.participant_id === activeItem.participantId) {
        list.push({
          id: `p-${log.id}`,
          date: formatDotDate(log.participated_at),
          text: `${log.program_name || '프로그램'} 참여${log.activity_note ? ` (${log.activity_note})` : ''}`,
          color: '#7C3AED'
        });
      }
    });

    if (activeItem.consultedAt) {
      list.push({
        id: `base-${activeItem.id}`,
        date: formatDotDate(activeItem.consultedAt),
        text:
          activeItem.programs.length > 0
            ? `${activeItem.programs.join(', ')} 사후연계 등록`
            : '사후연계 대상자 등록',
        color: '#059669'
      });
    }

    return list.sort((a, b) => String(b.date).localeCompare(String(a.date)));
  }, [activeItem, counselingLogs, programLogs]);

  const handleOpenDetailPanel = (item) => {
    setSelectedRowId(item.id);
    setPanelClosedByUser(false);
  };

  const handleResetFilters = () => {
    setSearchText('');
    setCohortFilter('ALL');
    setTypeFilter('ALL');
    setProgramFilter('ALL');
    setDocFilter('ALL');
    setEmpFilter('ALL');
    setManageFilter('ALL');
    setCurrentPage(1);
  };

  const handleExportCsv = () => {
    const headers = ['이름', '기수', '유형', '사후관리 연계 프로그램', '서류 제출 상태', '취업 현황', '관리 상태', '특이사항'];
    const csvRows = [
      headers.join(','),
      ...filteredList.map((item) =>
        [
          item.displayName,
          item.cohort,
          item.programType,
          item.programs.length ? item.programs.join(' / ') : '없음',
          item.docStatus,
          item.empStatus,
          item.manageStatus,
          item.note
        ]
          .map((v) => `"${String(v ?? '').replace(/"/g, '""')}"`)
          .join(',')
      )
    ];
    const blob = new Blob(['\uFEFF' + csvRows.join('\n')], { type: 'text/csv;charset=utf-8;' });
    const link = document.createElement('a');
    link.href = URL.createObjectURL(blob);
    link.download = `사후연계_관리_${new Date().toISOString().slice(0, 10)}.csv`;
    link.click();
  };

  const handleToggleProgramForActive = (prog) => {
    if (!activeItem) return;
    const exists = activeItem.programs.includes(prog);
    const nextPrograms = exists
      ? activeItem.programs.filter((p) => p !== prog)
      : [...activeItem.programs, prog];
    onUpdateLinkageInline(activeItem.raw, { programs: nextPrograms });
  };

  const handleAddCustomProgramForActive = () => {
    if (!activeItem) return;
    const trimmed = customProgInput.trim();
    if (!trimmed) return;
    const nextPrograms = Array.from(new Set([...activeItem.programs, trimmed]));
    onUpdateLinkageInline(activeItem.raw, { programs: nextPrograms });
    setCustomProgInput('');
  };

  const handleAddPanelActivity = async (e) => {
    e.preventDefault();
    if (!activeItem || !activityDraft.content.trim()) return;
    if (activeItem.participantId && onAddCounselingLog) {
      await onAddCounselingLog(activeItem.participantId, {
        consulted_at: activityDraft.consulted_at,
        content: activityDraft.content.trim(),
        result: activeItem.empStatus
      });
    }
    setActivityDraft((prev) => ({ ...prev, content: '' }));
  };

  // 진행 현황 4단계 상태 계산
  const getProgressSteps = (item) => {
    const hasProgram = item.programs.length > 0;
    const step1 = hasProgram ? 'done' : 'pending';
    const step2 =
      item.docStatus === '제출완료'
        ? 'done'
        : item.docStatus === '제출예정'
        ? 'active'
        : 'pending';
    const step3 =
      item.empStatus === '취업'
        ? 'done'
        : item.empStatus === '취업 준비'
        ? 'active'
        : 'pending';
    const step4 = item.completed ? 'done' : 'pending';

    return [
      { key: 'prog', label: '프로그램 연계', statusText: hasProgram ? '완료' : '예정', state: step1 },
      {
        key: 'doc',
        label: '서류 제출',
        statusText: item.docStatus === '제출완료' ? '완료' : item.docStatus === '제출예정' ? '진행 중' : '예정',
        state: step2
      },
      {
        key: 'emp',
        label: '취업 연계',
        statusText: item.empStatus === '취업' ? '완료' : item.empStatus === '취업 준비' ? '진행 중' : '예정',
        state: step3
      },
      { key: 'done', label: '관리 완료', statusText: item.completed ? '완료' : '예정', state: step4 }
    ];
  };

  const startCount = filteredList.length === 0 ? 0 : (safePage - 1) * pageSize + 1;
  const endCount = Math.min(safePage * pageSize, filteredList.length);

  return (
    <div className="linkage-dashboard-wrap">
      {/* 상단 페이지 타이틀 & 우측 액션 버튼 */}
      <div className="page-heading">
        <div>
          <p className="eyebrow">DATA MANAGEMENT</p>
          <h1>사후 연계 관리</h1>
          <p className="muted">참여자의 수료 이후 프로그램 연계, 서류 제출, 취업 현황을 통합 관리합니다.</p>
        </div>

        <div style={{ display: 'flex', gap: '8px', alignItems: 'center', flexWrap: 'wrap' }}>
          {selectedIds.length > 0 && (
            <button type="button" className="danger" onClick={onBulkDelete}>
              <Trash2 size={15} /> 선택 {selectedIds.length}건 삭제
            </button>
          )}
          <button type="button" className="linkage-btn-outline" onClick={handleExportCsv}>
            엑셀 다운로드
          </button>
          <button type="button" className="linkage-btn-primary" onClick={onOpenNew}>
            <Plus size={16} /> 참여자 등록
          </button>
        </div>
      </div>

      {/* 4단 KPI 요약 카드 */}
      <div className="linkage-kpi-grid">
        <div className="linkage-kpi-card tone-blue">
          <div className="linkage-kpi-icon">
            <Users size={18} />
          </div>
          <div className="linkage-kpi-body">
            <span className="linkage-kpi-label">전체 참여자</span>
            <strong className="linkage-kpi-value">{kpiStats.total}명</strong>
            <span className="linkage-kpi-sub">전월 대비 +{kpiStats.recentAdded} ↑</span>
          </div>
          <Users size={64} className="linkage-kpi-watermark" />
        </div>

        <div className="linkage-kpi-card tone-rose">
          <div className="linkage-kpi-icon">
            <AlertCircle size={18} />
          </div>
          <div className="linkage-kpi-body">
            <span className="linkage-kpi-label">서류 미제출</span>
            <strong className="linkage-kpi-value">{kpiStats.unsubmitted}명</strong>
            <span className="linkage-kpi-sub">전체의 {kpiStats.unsubmittedPct}%</span>
          </div>
          <ClipboardCheck size={64} className="linkage-kpi-watermark" />
        </div>

        <div className="linkage-kpi-card tone-mint">
          <div className="linkage-kpi-icon">
            <GraduationCap size={18} />
          </div>
          <div className="linkage-kpi-body">
            <span className="linkage-kpi-label">취업 연계</span>
            <strong className="linkage-kpi-value">{kpiStats.employed}명</strong>
            <span className="linkage-kpi-sub">전체의 {kpiStats.employedPct}%</span>
          </div>
          <GraduationCap size={64} className="linkage-kpi-watermark" />
        </div>

        <div className="linkage-kpi-card tone-amber">
          <div className="linkage-kpi-icon">
            <Clock3 size={18} />
          </div>
          <div className="linkage-kpi-body">
            <span className="linkage-kpi-label">관리 미완료</span>
            <strong className="linkage-kpi-value">{kpiStats.incomplete}명</strong>
            <span className="linkage-kpi-sub">전체의 {kpiStats.incompletePct}%</span>
          </div>
          <Clock3 size={64} className="linkage-kpi-watermark" />
        </div>
      </div>

      {/* 2단 검색 & 필터 카드 */}
      <div className="linkage-filter-card">
        <div className="linkage-filter-top">
          <div className="linkage-search-box">
            <Search size={16} />
            <input
              value={searchText}
              onChange={(e) => {
                setSearchText(e.target.value);
                setCurrentPage(1);
              }}
              placeholder="이름, 프로그램, 특이사항을 검색하세요..."
            />
          </div>

          <select
            className="linkage-select"
            value={cohortFilter}
            onChange={(e) => {
              setCohortFilter(e.target.value);
              setCurrentPage(1);
            }}
          >
            <option value="ALL">기수 전체</option>
            {cohortOptions.map((c) => (
              <option key={c} value={c}>{c}</option>
            ))}
          </select>

          <select
            className="linkage-select"
            value={typeFilter}
            onChange={(e) => {
              setTypeFilter(e.target.value);
              setCurrentPage(1);
            }}
          >
            <option value="ALL">유형 전체</option>
            {PARTICIPANT_TYPE_OPTIONS.map((t) => (
              <option key={t} value={t}>{t}</option>
            ))}
          </select>

          <select
            className="linkage-select"
            value={programFilter}
            onChange={(e) => {
              setProgramFilter(e.target.value);
              setCurrentPage(1);
            }}
          >
            <option value="ALL">프로그램 전체</option>
            {LINKAGE_SELECTABLE_PROGRAMS.map((p) => (
              <option key={p} value={p}>{p}</option>
            ))}
            <option value="없음">없음</option>
          </select>

          <select
            className="linkage-select"
            value={docFilter}
            onChange={(e) => {
              setDocFilter(e.target.value);
              setCurrentPage(1);
            }}
          >
            <option value="ALL">서류상태 전체</option>
            {LINKAGE_DOC_STATUSES.map((st) => (
              <option key={st} value={st}>{st}</option>
            ))}
          </select>

          <select
            className="linkage-select"
            value={empFilter}
            onChange={(e) => {
              setEmpFilter(e.target.value);
              setCurrentPage(1);
            }}
          >
            <option value="ALL">취업상태 전체</option>
            {LINKAGE_EMP_STATUSES.map((st) => (
              <option key={st} value={st}>{st}</option>
            ))}
          </select>

          <select
            className="linkage-select"
            value={manageFilter}
            onChange={(e) => {
              setManageFilter(e.target.value);
              setCurrentPage(1);
            }}
          >
            <option value="ALL">관리상태 전체</option>
            {LINKAGE_MANAGE_STATUSES.map((st) => (
              <option key={st} value={st}>{st}</option>
            ))}
          </select>

          <button
            type="button"
            className="linkage-filter-icon-btn"
            title="필터 초기화 및 추가 도구"
            onClick={() => setShowAdvancedTools((prev) => !prev)}
          >
            <Settings size={16} />
          </button>
        </div>

        {/* 퀵 필터 칩 행 */}
        <div className="linkage-quick-chips">
          <button
            type="button"
            className={`linkage-chip ${cohortFilter === 'ALL' && typeFilter === 'ALL' ? 'active' : ''}`}
            onClick={() => {
              setCohortFilter('ALL');
              setTypeFilter('ALL');
              setCurrentPage(1);
            }}
          >
            전체 {enrichedRows.length}
          </button>

          {['1기', '2기', '3기'].map((c) => (
            <button
              key={c}
              type="button"
              className={`linkage-chip tone-cohort ${cohortFilter === c ? 'active' : ''}`}
              onClick={() => {
                setCohortFilter((prev) => (prev === c ? 'ALL' : c));
                setCurrentPage(1);
              }}
            >
              {c} {quickCounts.cohortMap[c] || 0}
            </button>
          ))}

          {['단기', '중기', '장기'].map((tp) => (
            <button
              key={tp}
              type="button"
              className={`linkage-chip tone-type ${typeFilter === tp ? 'active' : ''}`}
              onClick={() => {
                setTypeFilter((prev) => (prev === tp ? 'ALL' : tp));
                setCurrentPage(1);
              }}
            >
              {tp} {quickCounts.typeMap[tp] || 0}
            </button>
          ))}

          {showAdvancedTools && (
            <div style={{ marginLeft: 'auto', display: 'flex', gap: '6px' }}>
              <button type="button" className="secondary" onClick={onBulkSync}>
                참여자 DB 일괄 연동
              </button>
              <button type="button" className="secondary" onClick={handleResetFilters}>
                필터 초기화
              </button>
            </div>
          )}
        </div>
      </div>

      {/* 메인 2열 분할 영역: 좌측 테이블 + 우측 고정 상세 패널 */}
      <div className={`linkage-split-layout ${activeItem ? 'has-panel' : ''}`}>
        {/* 좌측 테이블 카드 */}
        <div className="linkage-table-card">
          <div className="linkage-table-scroll">
            <table className="linkage-clean-table">
              <thead>
                <tr>
                  <th style={{ width: '40px' }}>
                    <input
                      type="checkbox"
                      aria-label="현재 페이지 전체 선택"
                      checked={
                        paginatedRows.length > 0 &&
                        paginatedRows.every((item) => selectedIds.includes(item.id))
                      }
                      onChange={() => onToggleSelectAllRows(paginatedRows.map((i) => i.raw))}
                    />
                  </th>
                  <th>이름</th>
                  <th>기수</th>
                  <th>유형</th>
                  <th>사후관리 연계 프로그램</th>
                  <th>서류 제출 상태</th>
                  <th>취업 현황</th>
                  <th>관리 상태</th>
                  <th style={{ width: '74px' }}>상세</th>
                </tr>
              </thead>
              <tbody>
                {paginatedRows.map((item) => {
                  const isSelected = activeItem?.id === item.id;
                  const isChecked = selectedIds.includes(item.id);
                  const cohortSt = getCohortStyle(item.cohort);
                  const typeSt = getParticipantTypeStyle(item.programType);

                  return (
                    <tr
                      key={item.id}
                      className={isSelected ? 'active-detail-row' : ''}
                      onClick={() => handleOpenDetailPanel(item)}
                    >
                      <td onClick={(e) => e.stopPropagation()}>
                        <input
                          type="checkbox"
                          checked={isChecked}
                          onChange={() => onToggleSelectId(item.id)}
                        />
                      </td>
                      <td>
                        <strong className="linkage-name-cell">{item.displayName}</strong>
                      </td>
                      <td>
                        <span
                          className="linkage-pill"
                          style={{ backgroundColor: cohortSt.bg, color: cohortSt.text }}
                        >
                          {item.cohort}
                        </span>
                      </td>
                      <td>
                        <span
                          className="linkage-pill"
                          style={{ backgroundColor: typeSt.bg, color: typeSt.text }}
                        >
                          {item.programType}
                        </span>
                      </td>
                      <td>
                        <div className="linkage-prog-cell">
                          {item.programs.length === 0 ? (
                            <span className="linkage-prog-tag empty">미연계</span>
                          ) : (
                            item.programs.map((prog) => {
                              const st = getLinkageProgramChipStyle(prog);
                              return (
                                <span
                                  key={prog}
                                  className="linkage-prog-tag"
                                  style={{ backgroundColor: st.bg, color: st.text }}
                                >
                                  <i style={{ backgroundColor: st.dot }} />
                                  {prog}
                                </span>
                              );
                            })
                          )}
                        </div>
                      </td>
                      <td>
                        <span className={`linkage-status-pill doc-${item.docStatus}`}>
                          {item.docStatus}
                        </span>
                      </td>
                      <td>
                        <span className={`linkage-status-pill emp-${item.empStatus.replace(/\s+/g, '')}`}>
                          {item.empStatus}
                        </span>
                      </td>
                      <td>
                        <span className={`linkage-status-pill mng-${item.completed ? 'done' : 'ing'}`}>
                          {item.manageStatus}
                        </span>
                      </td>
                      <td onClick={(e) => e.stopPropagation()}>
                        <button
                          type="button"
                          className={`linkage-view-btn ${isSelected ? 'active' : ''}`}
                          onClick={() => handleOpenDetailPanel(item)}
                        >
                          보기
                        </button>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>

            {!paginatedRows.length && (
              <Empty text="조건에 해당하는 사후연계 참여자가 없습니다." />
            )}
          </div>

          {/* 하단 페이지네이션 바 */}
          <div className="linkage-pagination-bar">
            <span className="linkage-page-info">
              총 {filteredList.length}건 중 {startCount}-{endCount}건 표시
            </span>

            <div className="linkage-page-buttons">
              <button
                type="button"
                disabled={safePage <= 1}
                onClick={() => setCurrentPage((p) => Math.max(1, p - 1))}
              >
                <ChevronLeft size={14} />
              </button>
              {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pageNum) => (
                <button
                  key={pageNum}
                  type="button"
                  className={safePage === pageNum ? 'active' : ''}
                  onClick={() => setCurrentPage(pageNum)}
                >
                  {pageNum}
                </button>
              ))}
              <button
                type="button"
                disabled={safePage >= totalPages}
                onClick={() => setCurrentPage((p) => Math.min(totalPages, p + 1))}
              >
                <ChevronRight size={14} />
              </button>
            </div>
          </div>
        </div>

        {/* 우측 고정 상세 패널 (새 창/모달 없음) */}
        {activeItem && (
          <aside className="linkage-right-panel" aria-label="참여자 사후연계 상세 패널">
            {/* 패널 상단 프로필 헤더 */}
            <div className="linkage-panel-header">
              <div className="linkage-panel-profile">
                <div className="linkage-panel-avatar">
                  <UserRound size={24} />
                </div>
                <div>
                  <div className="linkage-panel-title-row">
                    <h3>{activeItem.displayName}</h3>
                    <span
                      className="linkage-pill"
                      style={{
                        backgroundColor: getCohortStyle(activeItem.cohort).bg,
                        color: getCohortStyle(activeItem.cohort).text
                      }}
                    >
                      {activeItem.cohort}
                    </span>
                    <span
                      className="linkage-pill"
                      style={{
                        backgroundColor: getParticipantTypeStyle(activeItem.programType).bg,
                        color: getParticipantTypeStyle(activeItem.programType).text
                      }}
                    >
                      {activeItem.programType}
                    </span>
                    <span className={`linkage-status-pill emp-${activeItem.empStatus.replace(/\s+/g, '')}`}>
                      {activeItem.empStatus}
                    </span>
                  </div>
                </div>
              </div>

              <button
                type="button"
                className="linkage-panel-close"
                title="상세 패널 닫기"
                onClick={() => {
                  setPanelClosedByUser(true);
                  setSelectedRowId(null);
                }}
              >
                <X size={18} />
              </button>
            </div>

            {/* 패널 5개 탭 네비게이션 */}
            <div className="linkage-panel-tabs">
              {[
                ['basic', '기본정보'],
                ['history', '사후관리 이력'],
                ['docs', '서류 관리'],
                ['employment', '취업 현황'],
                ['note', '특이사항']
              ].map(([key, label]) => (
                <button
                  key={key}
                  type="button"
                  className={detailTab === key ? 'active' : ''}
                  onClick={() => setDetailTab(key)}
                >
                  {label}
                </button>
              ))}
            </div>

            {/* 탭 1: 기본정보 (첨부 시안 동일 구조) */}
            {detailTab === 'basic' && (
              <div className="linkage-panel-body">
                <section className="linkage-panel-section">
                  <h4 className="linkage-sec-title">
                    <UserCheck size={15} /> 기본정보
                  </h4>
                  <dl className="linkage-info-dl">
                    <div>
                      <dt>연락처</dt>
                      <dd>{activeItem.phone || '미등록'}</dd>
                    </div>
                    <div>
                      <dt>수료일</dt>
                      <dd>{formatDotDate(activeItem.completionDate)}</dd>
                    </div>
                    <div>
                      <dt>참여 프로그램</dt>
                      <dd>
                        <strong>
                          {activeItem.programs.length > 0
                            ? activeItem.programs.join(', ')
                            : '미연계'}
                        </strong>
                      </dd>
                    </div>
                  </dl>
                </section>

                <section className="linkage-panel-section">
                  <h4 className="linkage-sec-title">
                    <Users size={15} /> 사후관리 진행 현황
                  </h4>
                  <div className="linkage-stepper">
                    {getProgressSteps(activeItem).map((step) => (
                      <div key={step.key} className={`linkage-step-item state-${step.state}`}>
                        <div className="linkage-step-circle">
                          {step.state !== 'pending' ? '✓' : ''}
                        </div>
                        <span className="linkage-step-label">{step.label}</span>
                        <small className="linkage-step-sub">{step.statusText}</small>
                      </div>
                    ))}
                  </div>
                </section>

                <section className="linkage-panel-section">
                  <div className="linkage-sec-head-between">
                    <h4 className="linkage-sec-title">
                      <History size={15} /> 최근 활동 이력
                    </h4>
                    <button
                      type="button"
                      className="linkage-more-link"
                      onClick={() => setDetailTab('history')}
                    >
                      더보기 &gt;
                    </button>
                  </div>

                  <ul className="linkage-activity-list">
                    {activeHistoryLogs.slice(0, 3).map((log) => (
                      <li key={log.id}>
                        <i style={{ backgroundColor: log.color }} />
                        <span className="date">{log.date}</span>
                        <span className="desc">{log.text}</span>
                      </li>
                    ))}
                    {activeHistoryLogs.length === 0 && (
                      <li className="empty-log">등록된 최근 활동 이력이 없습니다.</li>
                    )}
                  </ul>
                </section>
              </div>
            )}

            {/* 탭 2: 사후관리 이력 */}
            {detailTab === 'history' && (
              <div className="linkage-panel-body">
                <form className="linkage-panel-form" onSubmit={handleAddPanelActivity}>
                  <label>
                    활동 일자
                    <input
                      type="date"
                      value={activityDraft.consulted_at}
                      onChange={(e) =>
                        setActivityDraft((prev) => ({ ...prev, consulted_at: e.target.value }))
                      }
                    />
                  </label>
                  <label>
                    상담 / 사후관리 활동 내용
                    <input
                      type="text"
                      placeholder="예: 취업 상담 - 취업 준비 현황 확인"
                      value={activityDraft.content}
                      onChange={(e) =>
                        setActivityDraft((prev) => ({ ...prev, content: e.target.value }))
                      }
                    />
                  </label>
                  <button type="submit" className="linkage-btn-primary" style={{ width: '100%' }}>
                    활동 이력 추가
                  </button>
                </form>

                <ul className="linkage-activity-list" style={{ marginTop: '14px' }}>
                  {activeHistoryLogs.map((log) => (
                    <li key={log.id}>
                      <i style={{ backgroundColor: log.color }} />
                      <span className="date">{log.date}</span>
                      <span className="desc">{log.text}</span>
                    </li>
                  ))}
                </ul>
              </div>
            )}

            {/* 탭 3: 서류 관리 */}
            {detailTab === 'docs' && (
              <div className="linkage-panel-body">
                <section className="linkage-panel-section">
                  <h4 className="linkage-sec-title">서류 제출 상태 변경</h4>
                  <div className="linkage-segmented-group">
                    {LINKAGE_DOC_STATUSES.map((st) => (
                      <button
                        key={st}
                        type="button"
                        className={activeItem.docStatus === st ? 'active' : ''}
                        onClick={() => onUpdateLinkageInline(activeItem.raw, { doc_status: st })}
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </section>

                <section className="linkage-panel-section">
                  <h4 className="linkage-sec-title">제출 서류 체크리스트</h4>
                  <div className="linkage-checklist">
                    {[
                      ['completion_cert', '청년도전지원사업 수료확인서'],
                      ['linkage_form', '사후연계 프로그램 신청서'],
                      ['job_reg_cert', '워크넷 구직등록확인증'],
                      ['evidence_doc', '취업 / 직업훈련 증빙서류']
                    ].map(([key, label]) => {
                      const checked = Boolean(activeItem.checklist?.[key]);
                      return (
                        <label key={key} className="linkage-check-row">
                          <input
                            type="checkbox"
                            checked={checked}
                            onChange={() => {
                              const nextChecklist = {
                                ...activeItem.checklist,
                                [key]: !checked
                              };
                              onUpdateLinkageInline(activeItem.raw, { checklist: nextChecklist });
                            }}
                          />
                          <span>{label}</span>
                        </label>
                      );
                    })}
                  </div>
                </section>
              </div>
            )}

            {/* 탭 4: 취업 현황 및 연계 프로그램 */}
            {detailTab === 'employment' && (
              <div className="linkage-panel-body">
                <section className="linkage-panel-section">
                  <h4 className="linkage-sec-title">취업 현황</h4>
                  <div className="linkage-segmented-group">
                    {LINKAGE_EMP_STATUSES.map((st) => (
                      <button
                        key={st}
                        type="button"
                        className={activeItem.empStatus === st ? 'active' : ''}
                        onClick={() =>
                          onUpdateLinkageInline(activeItem.raw, { employment_status: st })
                        }
                      >
                        {st}
                      </button>
                    ))}
                  </div>
                </section>

                <section className="linkage-panel-section">
                  <h4 className="linkage-sec-title">사후관리 연계 프로그램 (다중 선택)</h4>
                  <div className="linkage-prog-picker-grid">
                    {LINKAGE_SELECTABLE_PROGRAMS.map((prog) => {
                      const active = activeItem.programs.includes(prog);
                      return (
                        <button
                          key={prog}
                          type="button"
                          className={`linkage-prog-pick-btn ${active ? 'active' : ''}`}
                          onClick={() => handleToggleProgramForActive(prog)}
                        >
                          {active ? '✓ ' : '+ '}
                          {prog}
                        </button>
                      );
                    })}
                  </div>
                  <div style={{ display: 'flex', gap: '6px', marginTop: '8px' }}>
                    <input
                      type="text"
                      placeholder="기타 프로그램 직접 추가"
                      value={customProgInput}
                      onChange={(e) => setCustomProgInput(e.target.value)}
                      style={{ flex: 1, padding: '6px 10px', borderRadius: '8px', border: '1px solid #cbd5e1' }}
                    />
                    <button type="button" className="secondary" onClick={handleAddCustomProgramForActive}>
                      추가
                    </button>
                  </div>
                </section>

                <section className="linkage-panel-section">
                  <h4 className="linkage-sec-title">관리 상태</h4>
                  <div className="linkage-segmented-group">
                    <button
                      type="button"
                      className={!activeItem.completed ? 'active' : ''}
                      onClick={() => onUpdateLinkageInline(activeItem.raw, { completed: false })}
                    >
                      관리 중
                    </button>
                    <button
                      type="button"
                      className={activeItem.completed ? 'active' : ''}
                      onClick={() => onUpdateLinkageInline(activeItem.raw, { completed: true })}
                    >
                      관리 완료
                    </button>
                  </div>
                </section>
              </div>
            )}

            {/* 탭 5: 특이사항 */}
            {detailTab === 'note' && (
              <div className="linkage-panel-body">
                <section className="linkage-panel-section">
                  <h4 className="linkage-sec-title">특이사항 메모</h4>
                  <textarea
                    rows={5}
                    value={noteDraft}
                    onChange={(e) => setNoteDraft(e.target.value)}
                    placeholder="상담 특이사항, 취업처 정보, 후속 조치 사항을 입력하세요."
                    style={{
                      width: '100%',
                      padding: '10px 12px',
                      borderRadius: '10px',
                      border: '1px solid #cbd5e1',
                      resize: 'vertical'
                    }}
                  />
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginTop: '10px' }}>
                    <button
                      type="button"
                      className="danger"
                      onClick={() => onDeleteRow('consultations', activeItem.id)}
                    >
                      대상자 삭제
                    </button>
                    <button
                      type="button"
                      className="linkage-btn-primary"
                      onClick={() => onUpdateLinkageInline(activeItem.raw, { note: noteDraft })}
                    >
                      특이사항 저장
                    </button>
                  </div>
                </section>
              </div>
            )}
          </aside>
        )}
      </div>
    </div>
  );
}

export default App;
