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
  MessageSquareText,
  MessageSquare,
  MessageCircle,
  Heart,
  Image as ImageIcon,
  Send,
  CornerDownRight,
  Copy,
  Check,
  Printer,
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
  Eye,
  Save,
  Pencil,
  FileText,
  Clock,
  CheckCircle2,
  Sparkles,
  Award,
  Briefcase,
  Building2,
  BookOpen,
  Compass,
  Rocket,
  FileX2
} from 'lucide-react';
import AuthScreen from './AuthScreen';

const url = import.meta.env.VITE_SUPABASE_URL;
const anon = import.meta.env.VITE_SUPABASE_ANON_KEY;
const supabase =
  url && anon
    ? createClient(url, anon, {
        auth: {
          storage: window.sessionStorage, // 탭 종료 시 인증 토큰 자동 삭제
          persistSession: true,
          autoRefreshToken: true
        }
      })
    : null;

const nav = [
  ['dashboard', '대시보드', LayoutDashboard],
  ['schedules', '사업단 일정', CalendarDays],
  ['participants', '참여자 관리', Users],
  ['attendance', '출결 관리', ClipboardCheck],
  ['consultations', '사후연계', Link2],
  ['followups', '사후관리', GraduationCap],
  ['guides', '참여자 안내', MessageSquareText],
  ['board', '게시판', MessageSquare],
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
  '직업훈련',
  '미래내일 일경험',
  '구직자 도약 패키지',
  '취업'
];
const LINKAGE_SELECTABLE_PROGRAMS = [
  '국민취업지원제도',
  '직업훈련',
  '미래내일 일경험',
  '구직자 도약 패키지',
  '취업'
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
  '구직자 도약 패키지': { bg: '#F4DDE2', text: '#9F1239', border: '#FDA4AF' },
  '취업': { bg: '#DCEEFB', text: '#0C4A6E', border: '#7DD3FC' }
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
  '선임매니저': { bg: '#F3E8FF', text: '#6B21A8', border: '#D8B4FE' },
  '선임 매니저': { bg: '#F3E8FF', text: '#6B21A8', border: '#D8B4FE' },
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

const PARTICIPANT_YEAR_PALETTE = {
  '2025': { bg: '#E2E8F0', text: '#334155', border: '#CBD5E1' },
  '2026': { bg: '#DCEBFA', text: '#1E3A8A', border: '#93C5FD' },
  '2027': { bg: '#D9F0EC', text: '#115E59', border: '#5EEAD4' },
  '2028': { bg: '#FCE6D5', text: '#9A3412', border: '#FDBA74' }
};

const getParticipantYearStyle = (yearVal) => {
  const y = String(yearVal || '').replace(/[^0-9]/g, '').trim();
  if (PARTICIPANT_YEAR_PALETTE[y]) return PARTICIPANT_YEAR_PALETTE[y];
  if (!y) return { bg: '#f1f5f9', text: '#475569', border: '#cbd5e1' };
  let hash = 0;
  for (let i = 0; i < y.length; i += 1) {
    hash = (hash * 31 + y.charCodeAt(i)) >>> 0;
  }
  return COHORT_PALETTE[hash % COHORT_PALETTE.length];
};

const CLOSE_COUNSELING_MAX_BY_TYPE = {
  '장기': 20,
  '중기': 12,
  '단기': 2
};

const normalizeCloseCounselingLogs = (rawLogs) => {
  if (!Array.isArray(rawLogs)) return [];
  return rawLogs
    .map((item, idx) => ({
      id: item?.id || `cc_${idx}_${Date.now()}`,
      date: normalizeDateInput(item?.date || '') || String(item?.date || '').trim(),
      content: String(item?.content || '').trim(),
      manager: String(item?.manager || '').trim()
    }))
    .filter((item) => item.date || item.content || item.manager);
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
  )
    .replace(/[^0-9]/g, '')
    .trim();
  const year = /^\d{4}$/.test(rawYear) ? rawYear : today.slice(0, 4);
  const rawType = String(record?.program_type || parsed.program_type || parsed.type || '단기').trim();
  const program_type = PARTICIPANT_TYPE_OPTIONS.includes(rawType) ? rawType : '단기';
  const note =
    parsed.note !== undefined
      ? String(parsed.note)
      : record?.memo && !String(record.memo).trim().startsWith('{')
      ? String(record.memo)
      : '';

  const first_consult_date =
    normalizeDateInput(record?.first_consult_date || parsed.first_consult_date || '') || '';
  const completion_date =
    normalizeDateInput(record?.completion_date || parsed.completion_date || '') || '';
  const close_counseling_logs = normalizeCloseCounselingLogs(parsed.close_counseling_logs);

  return {
    year,
    program_type,
    note,
    first_consult_date,
    completion_date,
    close_counseling_logs
  };
};

const buildParticipantPayload = (srcForm, existingRow = null, ownerId = null, actorName = '') => {
  const existingMeta = existingRow ? parseParticipantMeta(existingRow) : {};
  const yearVal = /^\d{4}$/.test(String(srcForm.year || '').replace(/[^0-9]/g, '').trim())
    ? String(srcForm.year).replace(/[^0-9]/g, '').trim()
    : today.slice(0, 4);
  const typeVal = PARTICIPANT_TYPE_OPTIONS.includes(srcForm.program_type)
    ? srcForm.program_type
    : '단기';
  const noteVal = String(srcForm.memo ?? '').trim();
  const firstConsultVal =
    srcForm.first_consult_date !== undefined
      ? normalizeDateInput(srcForm.first_consult_date)
      : existingMeta.first_consult_date || '';
  const completionVal =
    srcForm.completion_date !== undefined
      ? normalizeDateInput(srcForm.completion_date)
      : existingMeta.completion_date || '';
  const closeLogsVal =
    srcForm.close_counseling_logs !== undefined
      ? normalizeCloseCounselingLogs(srcForm.close_counseling_logs)
      : existingMeta.close_counseling_logs || [];

  const memoJson = JSON.stringify({
    year: yearVal,
    program_type: typeVal,
    note: noteVal,
    first_consult_date: firstConsultVal,
    completion_date: completionVal,
    close_counseling_logs: closeLogsVal
  });

  const resolvedUserId = existingRow?.user_id || ownerId || null;

  return {
    name: String(srcForm.name || '').trim(),
    phone: String(srcForm.phone || existingRow?.phone || '').trim(),
    cohort: String(srcForm.cohort || '1기').trim(),
    manager: String(srcForm.manager || existingRow?.manager || actorName || '').trim(),
    status: normalizeParticipantStatus(srcForm.status || '참여중'),
    memo: memoJson,
    ...(resolvedUserId ? { user_id: resolvedUserId } : {})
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
  banner_height: 120,
  sidebar_logo_image: '', // 추가: 모든 PC 공용 사이드바 로고
  sidebar_bg_image: '',
  page_bg_image: '',
  login_logo_image: '',   // 추가: 모든 PC 공용 로그인 원형 아이콘
  login_bg_image: '',     // 추가: 모든 PC 공용 로그인 배경화면
  profile_photo_image: '', // ◀ 추가: 사이드바·로그인·게시판 공용 프로필 사진
  today_section_title: '오늘의 일정',
  today_section_sub: '당일 예정된 세부 일정 및 건수',
  week_section_title: '이번주 주요 일정',
  week_section_sub: '이번 주 예정 프로그램 및 세부 일정',
  followup_section_title: '사후관리 활동 현황',
  followup_target: 20,
  followup_schedule_keyword: '사후관리',
  recruit_section_title: '참여자 모집 일정',
  recruit_default_cohort: '1기',
  recruit_cohorts: DEFAULT_RECRUIT_COHORTS,
  checklist_items: [],
  checklist_updated_at: '' 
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
    banner_height:
      Number.isFinite(Number(incoming.banner_height)) && Number(incoming.banner_height) >= 80
        ? Math.min(360, Math.max(80, Number(incoming.banner_height)))
        : DEFAULT_DASHBOARD_CONFIG.banner_height,
    sidebar_logo_image: typeof incoming.sidebar_logo_image === 'string' ? incoming.sidebar_logo_image : '',
    sidebar_bg_image: typeof incoming.sidebar_bg_image === 'string' ? incoming.sidebar_bg_image : '',
    page_bg_image: typeof incoming.page_bg_image === 'string' ? incoming.page_bg_image : '',
    login_logo_image: typeof incoming.login_logo_image === 'string' ? incoming.login_logo_image : '',
    login_bg_image: typeof incoming.login_bg_image === 'string' ? incoming.login_bg_image : '',
    profile_photo_image: typeof incoming.profile_photo_image === 'string' ? incoming.profile_photo_image : '',
    profile_photos_by_user:
      incoming.profile_photos_by_user && typeof incoming.profile_photos_by_user === 'object'
        ? incoming.profile_photos_by_user
        : {},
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
  // 기존 단일 completed 데이터가 true였던 행은 등록된 프로그램 전체가 완료된 것으로 호환 처리
  const rawCompletedList = Array.isArray(meta.completed_programs)
    ? parseProgramsList(meta.completed_programs).filter((p) => programs.includes(p))
    : meta.completed
    ? [...programs]
    : [];
  const completed =
    programs.length > 0
      ? rawCompletedList.length > 0 && rawCompletedList.length === programs.length
      : Boolean(meta.completed);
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
    completed_programs: rawCompletedList,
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

const FOLLOWUP_STATUS_FILTERS = [
  { key: 'ALL', label: '사후관리 현황 전체' },
  { key: '0', label: '0/3회 완료 (0%)' },
  { key: '1', label: '1/3회 완료 (33%)' },
  { key: '2', label: '2/3회 완료 (67%)' },
  { key: '3', label: '3/3회 완료 (100%)' },
  { key: 'DUE_SOON', label: '사후관리 필요 (예정일 도래/경과)' }
];

const addOneMonthDate = (dateStr) => {
  const norm = normalizeDateInput(dateStr);
  if (!norm) return '';
  const [y, m, d] = norm.split('-').map(Number);
  const nextMonthDate = new Date(y, m, d);
  const targetMonth = m % 12;
  if (nextMonthDate.getMonth() !== targetMonth) {
    nextMonthDate.setDate(0);
  }
  return formatLocalDate(nextMonthDate);
};

const formatSlashYMD = (dateStr) => {
  const norm = normalizeDateInput(dateStr);
  return norm ? norm.replace(/-/g, '/') : '-';
};

const parseFollowupRecord = (record) => {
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
  } else if (record?.memo && typeof record.memo === 'object') {
    parsed = record.memo;
  }

  const program_type = PARTICIPANT_TYPE_OPTIONS.includes(parsed.program_type)
    ? parsed.program_type
    : '단기';
  const rawProgSource = parsed.programs !== undefined ? parsed.programs : parsed.program || '';
  const programs = parseProgramsList(rawProgSource);
  const program = formatProgramsDisplay(programs);

  const round1_date = normalizeDateInput(parsed.round1_date || '');
  const round2_date = normalizeDateInput(parsed.round2_date || '');
  const round3_date = normalizeDateInput(parsed.round3_date || '');

  const dateRoundsCount = [round1_date, round2_date, round3_date].filter(Boolean).length;
  const completedCount =
    parsed.completed_count !== undefined && parsed.completed_count !== null && parsed.completed_count !== ''
      ? Math.min(3, Math.max(0, Number(parsed.completed_count) || 0))
      : dateRoundsCount;

  const percentMap = { 0: 0, 1: 33, 2: 67, 3: 100 };
  const progressPercent = percentMap[completedCount] ?? 0;

  const latest_date =
    normalizeDateInput(parsed.latest_date || '') ||
    [round1_date, round2_date, round3_date].filter(Boolean).sort().slice(-1)[0] ||
    normalizeDateInput(record?.activity_date || '') ||
    '';

  const next_due_date = latest_date
    ? normalizeDateInput(parsed.next_due_date || '') || addOneMonthDate(latest_date)
    : '';

  return {
    participant_name: record?.participant_name || parsed.participant_name || '',
    cohort: record?.cohort || parsed.cohort || '1기',
    program_type,
    programs,
    program,
    round1_date,
    round2_date,
    round3_date,
    completedCount,
    progressPercent,
    latest_date,
    next_due_date,
    note: parsed.note !== undefined ? String(parsed.note) : String(record?.activity_name || '')
  };
};

const emptyForms = {
  participants: { name: '', year: today.slice(0, 4), cohort: '1기', program_type: '단기', status: '참여중', first_consult_date: '', completion_date: '', memo: '' },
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

const VALID_PAGE_IDS = [
  'dashboard',
  'schedules',
  'participants',
  'attendance',
  'consultations',
  'followups',
  'guides',
  'board',
  'managers',
  'stats',
  'settings'
];

const parseBoardTimestamp = (isoStr) => {
  if (!isoStr) return NaN;
  const raw = String(isoStr).trim();
  const normalized =
    /^\d{4}-\d{2}-\d{2}[T ]\d{2}:\d{2}/.test(raw) && !/(Z|[+-]\d{2}:?\d{2})$/i.test(raw)
      ? `${raw.replace(' ', 'T')}Z`
      : raw;
  return new Date(normalized).getTime();
};

// 사이드바 게시판 버튼 옆 'OO초/분/시간/일 전' 표시용 포맷터
const formatSidebarBoardAgo = (isoStr, nowMs = Date.now()) => {
  const ts = parseBoardTimestamp(isoStr);
  if (Number.isNaN(ts)) return '';
  const diffSec = Math.max(1, Math.floor((nowMs - ts) / 1000));
  if (diffSec < 60) return `${diffSec}초 전`;
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}분 전`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour}시간 전`;
  const diffDay = Math.floor(diffHour / 24);
  return `${diffDay}일 전`;
};

const getInitialPage = () => {
  try {
    const hashPage = window.location.hash.replace(/^#\/?/, '').trim();
    if (VALID_PAGE_IDS.includes(hashPage)) return hashPage;
    const saved = localStorage.getItem('cheongdoji_active_page');
    if (VALID_PAGE_IDS.includes(saved)) return saved;
  } catch (_) {}
  return 'dashboard';
};

function App() {
  const [page, setPage] = useState(getInitialPage);
  const [pageRefreshKey, setPageRefreshKey] = useState(0);
  const [session, setSession] = useState(null);
  const [authReady, setAuthReady] = useState(false);
  const [managerPresence, setManagerPresence] = useState({}); 

  const cleanMgrLabel = (raw = '') =>
    String(raw || '')
      .replace(/^(선임\s*매니저|매니저)\s*/g, '')
      .trim();

  const updateManagerLoginStatus = async (user, isLoggedIn) => {
    if (!supabase || !user) return;

    const meta = user.user_metadata || {};
    const targetName =
      cleanMgrLabel(meta.full_name || meta.name || '') ||
      (user.email ? user.email.split('@')[0] : '');
    const targetRole = meta.role || '매니저';
    const nowIso = new Date().toISOString();

    const { data: list, error } = await supabase.from('managers').select('*');
    if (error) {
      console.error('managers 조회 실패:', error.message);
      return;
    }

    const found = (list || []).find((m) => {
      if (m.user_id && String(m.user_id) === String(user.id)) return true;
      if (
        m.email &&
        user.email &&
        String(m.email).trim().toLowerCase() === String(user.email).trim().toLowerCase()
      ) {
        return true;
      }
      return targetName && cleanMgrLabel(m.name) === targetName;
    });

    if (found) {
      await supabase
        .from('managers')
        .update({
          user_id: user.id,
          email: user.email || found.email || null,
          is_logged_in: Boolean(isLoggedIn),
          last_seen_at: nowIso
        })
        .eq('id', found.id);
    } else if (isLoggedIn && targetName) {
      await supabase.from('managers').insert({
        name: targetName,
        role: targetRole,
        memo: '',
        phone: '',
        is_active: true,
        user_id: user.id,
        email: user.email || null,
        is_logged_in: true,
        last_seen_at: nowIso
      });
    }

    if (typeof load === 'function') {
      await load();
    }
  };

  const sessionRef = useRef(null);
  sessionRef.current = session;

  useEffect(() => {
    if (!supabase) {
      setAuthReady(true);
      return;
    }

    let active = true;

    const initAuth = async () => {
      const { data } = await supabase.auth.getSession();
      if (!active) return;

      const currentSess = data?.session || null;
      if (currentSess?.user) {
        const { data: userData, error: userErr } = await supabase.auth.getUser();
        if (!active) return;
        if (userErr || !userData?.user) {
          await supabase.auth.signOut();
          setSession(null);
          setAuthReady(true);
          return;
        }
      }

      setSession(currentSess);
      setAuthReady(true);
    };

    initAuth();

    const { data: listener } = supabase.auth.onAuthStateChange(async (event, nextSession) => {
      if (!active) return;

      if (event === 'SIGNED_OUT') {
        const prevUser = sessionRef.current?.user;
        if (prevUser && supabase) {
          await supabase
            .from('managers')
            .update({ is_logged_in: false, last_seen_at: new Date().toISOString() })
            .eq('user_id', prevUser.id);
        }
        setSession(null);
        return;
      }

      if (nextSession?.user && (event === 'SIGNED_IN' || event === 'TOKEN_REFRESHED' || event === 'USER_UPDATED')) {
        const { data: userData, error: userErr } = await supabase.auth.getUser();
        if (!active) return;
        if (userErr || !userData?.user) {
          await supabase.auth.signOut();
          setSession(null);
          return;
        }
      }

      setSession(nextSession);
      if (event === 'SIGNED_IN' && nextSession?.user && typeof updateManagerLoginStatus === 'function') {
        await updateManagerLoginStatus(nextSession.user, true);
      }
    });

    return () => {
      active = false;
      listener?.subscription?.unsubscribe();
    };
  }, []);

  const currentUserId = session?.user?.id || null;

  // ▼ [App.jsx - const currentUserId = session?.user?.id || null; 바로 아래에 추가]
  const AWAY_TIMEOUT_MS = 30 * 60 * 1000; // 30분
  const awayTimerRef = useRef(null);
  const awayStatusRef = useRef('로그인'); // '로그인' | '자리비움'

  const updateCurrentManagerPresence = async (nextStatus) => {
    if (!supabase || !session?.user) return;
    awayStatusRef.current = nextStatus;

    const u = session.user;
    const isOnline = nextStatus === '로그인';
    const nowIso = new Date().toISOString();
    const cleanName = stripRolePrefix(
      u.user_metadata?.full_name ||
        u.user_metadata?.name ||
        (u.email ? u.email.split('@')[0] : '')
    ).trim();
    const userEmail = String(u.email || '').trim().toLowerCase();

    const matched = (rows.managers || []).find((m) => {
      if (m.user_id && String(m.user_id) === String(u.id)) return true;
      if (m.email && userEmail && String(m.email).trim().toLowerCase() === userEmail) return true;
      return cleanName && stripRolePrefix(m.name).trim() === cleanName;
    });

    const patchPayload = {
      is_logged_in: isOnline,
      status: nextStatus,
      last_seen_at: nowIso
    };

    if (matched?.id) {
      await supabase.from('managers').update(patchPayload).eq('id', matched.id);
    } else if (u.id) {
      await supabase.from('managers').update(patchPayload).eq('user_id', u.id);
    }
  };

  useEffect(() => {
    if (!supabase || !session?.user) return;

    const AWAY_STORAGE_KEY = `cheongdoji_away_hidden_at_${session.user.id}`;

    const clearAwayTimer = () => {
      if (awayTimerRef.current) {
        clearTimeout(awayTimerRef.current);
        awayTimerRef.current = null;
      }
    };

    const markActiveLogin = () => {
      clearAwayTimer();
      try {
        localStorage.removeItem(AWAY_STORAGE_KEY);
      } catch (_) {}
      if (awayStatusRef.current !== '로그인') {
        updateCurrentManagerPresence('로그인');
      }
    };

    const scheduleAwayAfter30Min = () => {
      clearAwayTimer();
      let hiddenAt = Date.now();
      try {
        const saved = Number(localStorage.getItem(AWAY_STORAGE_KEY) || 0);
        if (saved > 0) hiddenAt = saved;
        else localStorage.setItem(AWAY_STORAGE_KEY, String(hiddenAt));
      } catch (_) {}

      const remaining = Math.max(0, AWAY_TIMEOUT_MS - (Date.now() - hiddenAt));
      awayTimerRef.current = setTimeout(() => {
        updateCurrentManagerPresence('자리비움');
      }, remaining);
    };

    const handleVisibilityChange = () => {
      if (document.hidden) {
        scheduleAwayAfter30Min();
      } else {
        markActiveLogin();
      }
    };

    // 페이지 최초 진입/새로고침 시 활성화 상태라면 즉시 '로그인' 반영
    if (!document.hidden) {
      updateCurrentManagerPresence('로그인');
    } else {
      scheduleAwayAfter30Min();
    }

    document.addEventListener('visibilitychange', handleVisibilityChange);
    window.addEventListener('focus', markActiveLogin);

    return () => {
      clearAwayTimer();
      document.removeEventListener('visibilitychange', handleVisibilityChange);
      window.removeEventListener('focus', markActiveLogin);
    };
  }, [session?.user?.id]);

  // 로그인 상태 동기화 + 1분 하트비트 + 창 닫기(pagehide) 오프라인 처리 (하나로 통합)
  useEffect(() => {
    if (!supabase || !session?.user) return;

    const activeUser = session.user;
    updateManagerLoginStatus(activeUser, true);

    const timer = setInterval(() => {
      supabase
        .from('managers')
        .update({
          is_logged_in: true,
          last_seen_at: new Date().toISOString()
        })
        .eq('user_id', activeUser.id)
        .then(() => {});
    }, 60000);

    const handlePageHide = () => {
      if (!url || !anon) return;
      const token = session?.access_token || anon;
      fetch(
        `${url}/rest/v1/managers?user_id=eq.${encodeURIComponent(activeUser.id)}`,
        {
          method: 'PATCH',
          headers: {
            apikey: anon,
            Authorization: `Bearer ${token}`,
            'Content-Type': 'application/json',
            Prefer: 'return=minimal'
          },
          body: JSON.stringify({
            is_logged_in: false,
            last_seen_at: new Date().toISOString()
          }),
          keepalive: true
        }
      ).catch(() => {});
    };

    window.addEventListener('pagehide', handlePageHide);

    const channel = supabase
      .channel('realtime-managers-status')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'managers' },
        () => {
          if (typeof load === 'function') load();
        }
      )
      .subscribe();

    return () => {
      clearInterval(timer);
      window.removeEventListener('pagehide', handlePageHide);
      supabase.removeChannel(channel);
    };
  }, [supabase, session?.user?.id]);

  // 로그아웃 버튼 핸들러
  const handleLogout = async () => {
    if (!supabase) return;
    if (session?.user?.id) {
      await supabase
        .from('managers')
        .update({ is_logged_in: false, status: '로그아웃', last_seen_at: new Date().toISOString() })
        .eq('user_id', session.user.id);
    }
    await supabase.auth.signOut();
    const activeUser = session?.user;

    if (supabase && activeUser) {
      try {
        await updateManagerLoginStatus(activeUser, false);
      } catch (err) {
        console.warn('오프라인 상태 업데이트 중 오류:', err);
      }
    }

    if (supabase) {
      try {
        await supabase.auth.signOut({ scope: 'local' });
      } catch (err) {
        console.error('signOut 오류:', err);
      }
    }

    Object.keys(localStorage).forEach((k) => {
      if (k.startsWith('sb-') && k.endsWith('-auth-token')) {
        localStorage.removeItem(k);
      }
    });
    setSession(null);
  };

  const [rows, setRows] = useState({
  participants: [],
  allParticipants: [], // 담당자별 인원 집계용 전체 참여자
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

  // 게시판 최신 글 작성 시각 및 사이드바 배지 실시간 갱신
  const [latestBoardPostAt, setLatestBoardPostAt] = useState(null);
  const [boardBadgeNow, setBoardBadgeNow] = useState(() => Date.now());

  const fetchLatestBoardPostTime = async () => {
    const getLatestFromLocal = () => {
      try {
        const raw = localStorage.getItem(BOARD_LOCAL_STORAGE_KEY);
        const parsed = raw ? JSON.parse(raw) : [];
        if (Array.isArray(parsed) && parsed.length > 0) {
          const sorted = [...parsed].sort(
            (a, b) =>
              (parseBoardTimestamp(b.created_at) || 0) -
              (parseBoardTimestamp(a.created_at) || 0)
          );
          return sorted[0]?.created_at || null;
        }
      } catch (_) {}
      return null;
    };

    if (!supabase) {
      setLatestBoardPostAt(getLatestFromLocal());
      return;
    }

    const { data, error } = await supabase
      .from('manager_board_posts')
      .select('created_at')
      .order('created_at', { ascending: false })
      .limit(1)
      .maybeSingle();

    if (!error) {
      setLatestBoardPostAt(data?.created_at || getLatestFromLocal());
    } else {
      setLatestBoardPostAt(getLatestFromLocal());
    }
  };

  useEffect(() => {
    if (!authReady) return;
    fetchLatestBoardPostTime();

    if (!supabase) return;
    const boardChannel = supabase
      .channel('sidebar-board-latest-watch')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'manager_board_posts' },
        () => fetchLatestBoardPostTime()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(boardChannel);
    };
  }, [authReady, supabase]);

  useEffect(() => {
    if (!latestBoardPostAt) return;
    const timer = setInterval(() => {
      setBoardBadgeNow(Date.now());
    }, 1000);
    return () => clearInterval(timer);
  }, [latestBoardPostAt]);

  const sidebarBoardBadgeText = useMemo(
    () => formatSidebarBoardAgo(latestBoardPostAt, boardBadgeNow),
    [latestBoardPostAt, boardBadgeNow]
  );

  const sidebarMenuBadges = useMemo(() => {
    // 1. 참여자 관리: 데이터베이스 인원수
    const participantCount = (rows.participants || []).length;

    // 2. 사후연계: 연계율 완료 건수와 동일 (완료 체크된 행 기준, 연계 프로그램 수만큼 합산)
    const linkageCount = (rows.consultations || []).reduce((sum, c) => {
      const meta = parseLinkageMeta(c);
      return sum + (meta.completed_programs?.length || 0);
    }, 0);

    // 3. 담당자 관리: ManagerManagementSection의 getManagerPresenceState와 동일한 기준으로 로그인 인원 집계
    const onlineManagerCount = (rows.managers || []).filter((m) => {
      if (!m) return false;
      const st = String(m.status || '').trim();
      if (st === '자리비움' || st === '로그아웃' || st === '오프라인') return false;
      return (
        m.is_logged_in === true ||
        m.logged_in === true ||
        m.online === true ||
        st === '로그인'
      );
    }).length;

    return {
      participants: `${participantCount}명`,
      consultations: `${linkageCount}건`,
      managers: `${onlineManagerCount}명 로그인`
    };
  }, [
    rows.participants,
    rows.consultations,
    rows.managers
  ]);

  // 열 일괄 정렬 패널 토글 (닫아도 설정값 유지)
  const [batchSortOpen, setBatchSortOpen] = useState({
    participants: false,
    consultations: false,
    followups: false,
    managers: false
  });

  const sidebarLogoImg = siteConfig?.dashboard_config?.sidebar_logo_image || '';
  const sidebarLogoInputRef = useRef(null);

  const sidebarBgImg = siteConfig?.dashboard_config?.sidebar_bg_image || '';
  const sidebarBgInputRef = useRef(null);

  const handleSidebarBgChange = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !file.type.startsWith('image/')) return;

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = async () => {
        const maxSide = 1080;
        const scale =
          Math.max(img.width, img.height) > maxSide
            ? maxSide / Math.max(img.width, img.height)
            : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const encoded = canvas.toDataURL('image/jpeg', 0.85);

        await saveSettings({
          ...siteConfig,
          dashboard_config: {
            ...(siteConfig.dashboard_config || {}),
            sidebar_bg_image: encoded
          }
        });
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  };

  const pageBgImg = siteConfig?.dashboard_config?.page_bg_image || '';
  const pageBgInputRef = useRef(null);

  const handlePageBgChange = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !file.type.startsWith('image/')) return;

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = async () => {
        const maxSide = 1600;
        const scale =
          Math.max(img.width, img.height) > maxSide
            ? maxSide / Math.max(img.width, img.height)
            : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const encoded = canvas.toDataURL('image/jpeg', 0.85);

        await saveSettings({
          ...siteConfig,
          dashboard_config: {
            ...(siteConfig.dashboard_config || {}),
            page_bg_image: encoded
          }
        });
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  };

  const handleResetPageBg = async (e) => {
    e.preventDefault();
    if (!pageBgImg) return;
    if (!confirm('페이지 배경 이미지를 기본 배경으로 초기화할까요?')) return;
    await saveSettings({
      ...siteConfig,
      dashboard_config: {
        ...(siteConfig.dashboard_config || {}),
        page_bg_image: ''
      }
    });
  };

  // 계정(user_id)별 프로필 사진 맵
  const profilePhotosByUser = useMemo(() => {
    const raw = siteConfig?.dashboard_config?.profile_photos_by_user;
    return raw && typeof raw === 'object' ? raw : {};
  }, [siteConfig?.dashboard_config?.profile_photos_by_user]);

  // 본인 계정의 프로필 사진만 조회 (전역 공용 이미지로 모든 계정에 뿌리지 않음)
  const profilePhotoImg = currentUserId ? (profilePhotosByUser[currentUserId] || '') : '';
  const profilePhotoInputRef = useRef(null);

  // 참여자 관리 정렬 (priorityRules: [{ key, direction }]) - 페이지 이동 시에도 유지
  const [participantSort, setParticipantSort] = useState({ key: 'name', direction: 'asc' });
  const [participantBatchRules, setParticipantBatchRules] = useState([
    { key: 'name', direction: 'asc' }
  ]);
  const [participantBatchSortActive, setParticipantBatchSortActive] = useState(false);
  const [participantBatchOpen, setParticipantBatchOpen] = useState(false);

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

  // ▼ [추가] 계정별 열 일괄 정렬 설정 저장 및 불러오기
  const persistUserSortPrefs = async (overrideState = {}) => {
    const prefs = {
      participants: {
        rules: overrideState.participantRules ?? participantBatchRules,
        active: overrideState.participantActive ?? participantBatchSortActive
      },
      consultations: {
        rules: overrideState.linkageRules ?? linkageBatchRules,
        active: overrideState.linkageActive ?? linkageBatchSortActive
      },
      followups: {
        rules: overrideState.followupRules ?? followupBatchRules,
        active: overrideState.followupActive ?? followupBatchSortActive
      },
      managers: {
        rules: overrideState.managerRules ?? managerBatchRules,
        active: overrideState.managerActive ?? managerBatchSortActive
      }
    };

    const localKey = currentUserId
      ? `cheongdoji_sort_prefs_${currentUserId}`
      : 'cheongdoji_sort_prefs_guest';

    try {
      localStorage.setItem(localKey, JSON.stringify(prefs));
    } catch (_) {}

    if (supabase && currentUserId) {
      await supabase.from('site_settings').upsert(
        {
          id: `user_sort_prefs_${currentUserId}`,
          dashboard_config: {
            owner_user_id: currentUserId,
            sort_prefs: prefs
          },
          updated_at: new Date().toISOString()
        },
        { onConflict: 'id' }
      );
    }
  };

  useEffect(() => {
    if (!authReady) return;

    const applyLoadedPrefs = (prefs) => {
      if (!prefs || typeof prefs !== 'object') return;
      if (prefs.participants) {
        if (Array.isArray(prefs.participants.rules) && prefs.participants.rules.length > 0) {
          setParticipantBatchRules(prefs.participants.rules);
        }
        setParticipantBatchSortActive(Boolean(prefs.participants.active));
      }
      if (prefs.consultations) {
        if (Array.isArray(prefs.consultations.rules) && prefs.consultations.rules.length > 0) {
          setLinkageBatchRules(prefs.consultations.rules);
        }
        setLinkageBatchSortActive(Boolean(prefs.consultations.active));
      }
      if (prefs.followups) {
        if (Array.isArray(prefs.followups.rules) && prefs.followups.rules.length > 0) {
          setFollowupBatchRules(prefs.followups.rules);
        }
        setFollowupBatchSortActive(Boolean(prefs.followups.active));
      }
      if (prefs.managers) {
        if (Array.isArray(prefs.managers.rules) && prefs.managers.rules.length > 0) {
          setManagerBatchRules(prefs.managers.rules);
        }
        setManagerBatchSortActive(Boolean(prefs.managers.active));
      }
    };

    const loadUserSortPrefs = async () => {
      const localKey = currentUserId
        ? `cheongdoji_sort_prefs_${currentUserId}`
        : 'cheongdoji_sort_prefs_guest';

      // 1) localStorage에서 즉시 복원
      try {
        const cached = localStorage.getItem(localKey);
        if (cached) {
          applyLoadedPrefs(JSON.parse(cached));
        } else {
          // 계정 전환 시 이전 계정 상태 초기화
          setParticipantBatchRules([{ key: 'name', direction: 'asc' }]);
          setParticipantBatchSortActive(false);
          setLinkageBatchRules([{ key: 'name', direction: 'asc' }]);
          setLinkageBatchSortActive(false);
          setFollowupBatchRules([{ key: 'name', direction: 'asc' }]);
          setFollowupBatchSortActive(false);
          setManagerBatchRules([{ key: 'name', direction: 'asc' }]);
          setManagerBatchSortActive(false);
        }
      } catch (_) {}

      // 2) Supabase 계정 전용 행에서 최신 정렬 설정 동기화
      if (!supabase || !currentUserId) return;
      const { data, error: fetchErr } = await supabase
        .from('site_settings')
        .select('dashboard_config')
        .eq('id', `user_sort_prefs_${currentUserId}`)
        .maybeSingle();

      if (!fetchErr && data?.dashboard_config?.sort_prefs) {
        const serverPrefs = data.dashboard_config.sort_prefs;
        applyLoadedPrefs(serverPrefs);
        try {
          localStorage.setItem(localKey, JSON.stringify(serverPrefs));
        } catch (_) {}
      }
    };

    loadUserSortPrefs();
  }, [authReady, currentUserId]);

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
  // 로그인한 계정을 담당자(managers) 데이터베이스에 자동 동기화
  const syncAuthenticatedManager = async (activeSession, existingManagers = []) => {
    if (!supabase || !activeSession?.user) return false;
    const u = activeSession.user;
    const metaName = stripRolePrefix(
      u.user_metadata?.full_name || u.user_metadata?.name || (u.email ? u.email.split('@')[0] : '')
    ).trim();
    if (!metaName) return false;

    const metaRole = MANAGER_ROLES.includes(u.user_metadata?.role)
      ? u.user_metadata.role
      : '매니저';
    const userEmail = String(u.email || '').trim().toLowerCase();

    const matched = (existingManagers || []).find((m) => {
      if (m.user_id && String(m.user_id) === String(u.id)) return true;
      if (m.email && userEmail && String(m.email).trim().toLowerCase() === userEmail) return true;
      return stripRolePrefix(m.name).trim() === metaName;
    });

    if (!matched) {
      const insertCandidates = [
        { name: metaName, role: metaRole, user_id: u.id, email: u.email || '', memo: '' },
        { name: metaName, role: metaRole, memo: '' }
      ];
      for (const candidate of insertCandidates) {
        const { error: insErr } = await supabase.from('managers').insert(candidate);
        if (!insErr) return true;
      }
      return false;
    }

    const needsPatch =
      (!matched.user_id && u.id) ||
      (!matched.email && u.email) ||
      (u.user_metadata?.role && MANAGER_ROLES.includes(u.user_metadata.role) && matched.role !== u.user_metadata.role);

    if (needsPatch) {
      await supabase
        .from('managers')
        .update({
          role: metaRole,
          ...(u.id ? { user_id: u.id } : {}),
          ...(u.email ? { email: u.email } : {})
        })
        .eq('id', matched.id);
      return true;
    }
    return false;
  };

  const load = async (uid = currentUserId) => {
    if (!supabase) return;
    const effectiveUid = uid || sessionRef.current?.user?.id || null;
    if (!effectiveUid) return; // 로그인 계정이 확정되기 전에는 DB를 조회하지 않음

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
        if (n === 'participants' || n === 'consultations' || n === 'followups') {
          q = q.eq('user_id', effectiveUid);
        }
        return q;
      })
    );

    const nextRows = {
      participants: [],
      allParticipants: [], // ★ 1. 초기 속성 추가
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

const allParticipantsRes = await supabase
      .from('participants')
      .select('id, name, cohort, manager, status, memo');
    if (allParticipantsRes.error) {
      errors.push(`allParticipants: ${allParticipantsRes.error.message}`);
    } else {
      nextRows.allParticipants = allParticipantsRes.data || [];
    }

    if (errors.length) {
      setError(errors.join(' / '));
    }
    setRows(nextRows);
    await loadSettings();
    setLoading(false);
  };

  useEffect(() => {
    if (!authReady) return;
    if (!currentUserId) {
      setRows({
        participants: [],
        allParticipants: [],
        schedules: [],
        attendance: [],
        consultations: [],
        followups: [],
        managers: []
      });
      loadSettings(); // 로그인 전 화면에서도 로고·배경 이미지 로드
      return;
    }
    load(currentUserId);
  }, [authReady, currentUserId]);

  useEffect(() => {
    if (!supabase || !currentUserId) return;
    const ch = supabase
      .channel(`workspace-live-${currentUserId}`)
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

    // 서버에 저장된 최신 dashboard_config를 먼저 조회하여 다른 계정의 개별 설정이 덮어씌워지지 않게 병합
    const { data: latestRow } = await supabase
      .from('site_settings')
      .select('dashboard_config')
      .eq('id', 'default')
      .maybeSingle();

    const serverDash = normalizeDashboardConfig(latestRow?.dashboard_config);
    const incomingDash = normalizeDashboardConfig(nextConfig.dashboard_config);
    const orderedMenus = normalizeMenuOrder(nextConfig.menu_order);

    const mergedByUser = {
      ...(latestRow?.dashboard_config?.pm_class_cards_by_user || {}),
      ...(nextConfig.dashboard_config?.pm_class_cards_by_user || {})
    };

    const mergedPhotosByUser = {
      ...(latestRow?.dashboard_config?.profile_photos_by_user || {}),
      ...(nextConfig.dashboard_config?.profile_photos_by_user || {})
    };

    const mergedDash = {
      ...serverDash,
      ...incomingDash,
      pm_class_cards_by_user: mergedByUser,
      profile_photos_by_user: mergedPhotosByUser,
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
    setSavedNotice('');
  };

  const handleProfilePhotoChange = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !file.type.startsWith('image/')) return;
    if (!currentUserId) return;

    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = async () => {
        const maxSide = 240;
        const scale =
          Math.max(img.width, img.height) > maxSide
            ? maxSide / Math.max(img.width, img.height)
            : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        const encoded = canvas.toDataURL('image/png');

        await saveSettings({
          ...siteConfig,
          dashboard_config: {
            ...(siteConfig.dashboard_config || {}),
            profile_photos_by_user: {
              ...(siteConfig.dashboard_config?.profile_photos_by_user || {}),
              [currentUserId]: encoded
            }
          }
        });
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  };

  const handleSidebarLogoChange = (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file || !file.type.startsWith('image/')) return;

  const reader = new FileReader();
  reader.onload = () => {
    const img = new Image();
    img.onload = async () => {
      const maxSide = 240;
      const scale =
        Math.max(img.width, img.height) > maxSide
          ? maxSide / Math.max(img.width, img.height)
          : 1;
      const canvas = document.createElement('canvas');
      canvas.width = Math.max(1, Math.round(img.width * scale));
      canvas.height = Math.max(1, Math.round(img.height * scale));
      const ctx = canvas.getContext('2d');
      ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
      const encoded = canvas.toDataURL('image/png');

      // Supabase site_settings에 저장 -> 모든 담당자 PC 실시간 반영
      await saveSettings({
        ...siteConfig,
        dashboard_config: {
          ...(siteConfig.dashboard_config || {}),
          sidebar_logo_image: encoded
        }
      });
    };
    img.src = String(reader.result || '');
  };
  reader.readAsDataURL(file);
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
        first_consult_date: '',
        completion_date: '',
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
        first_consult_date: pMeta.first_consult_date || '',
        completion_date: pMeta.completion_date || '',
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

    if ((table === 'participants' || table === 'consultations' || table === 'followups') && !currentUserId) {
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
      payload = buildParticipantPayload(form, existingRow, currentUserId, actorName);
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
      if ((table === 'participants' || table === 'consultations' || table === 'followups') && currentUserId) {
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
      first_consult_date:
        patchFields.first_consult_date !== undefined
          ? patchFields.first_consult_date
          : currentMeta.first_consult_date,
      completion_date:
        patchFields.completion_date !== undefined
          ? patchFields.completion_date
          : currentMeta.completion_date,
      close_counseling_logs:
        patchFields.close_counseling_logs !== undefined
          ? patchFields.close_counseling_logs
          : currentMeta.close_counseling_logs,
      memo: patchFields.memo !== undefined ? patchFields.memo : currentMeta.note
    };
    const updatedPayload = buildParticipantPayload(mergedForm, row, currentUserId, currentUserName);
    let upQuery = supabase
      .from('participants')
      .update(updatedPayload)
      .eq('id', row.id);
    if (currentUserId) {
      upQuery = upQuery.eq('user_id', currentUserId);
    }
    const { error: upErr } = await upQuery;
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
    const rawNextCompleted =
      patchMeta.completed_programs !== undefined
        ? parseProgramsList(patchMeta.completed_programs)
        : currentMeta.completed_programs || [];
    const validCompletedPrograms = rawNextCompleted.filter((p) => nextPrograms.includes(p));
    const nextCompletedBool =
      nextPrograms.length > 0
        ? validCompletedPrograms.length === nextPrograms.length
        : Boolean(patchMeta.completed ?? currentMeta.completed);

    const nextMeta = {
      ...currentMeta,
      ...patchMeta,
      programs: nextPrograms,
      program: nextProgramDisplay,
      completed_programs: validCompletedPrograms,
      completed: nextCompletedBool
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

  // [사후관리] 행 수정 핸들러 (상세보기 저장 및 횟수/일자/메모 반영)
  const updateFollowupRowInline = async (rowOrId, patchMeta = {}) => {
    if (!supabase || !currentUserId) return;
    const targetRow =
      typeof rowOrId === 'object' && rowOrId !== null
        ? rowOrId
        : (rows.followups || []).find((item) => item.id === rowOrId);
    if (!targetRow?.id) return;

    const currentParsed = parseFollowupRecord(targetRow);
    const currentDates = parseFollowupDates(targetRow);
    const pName =
      patchMeta.participant_name !== undefined
        ? String(patchMeta.participant_name || '').trim()
        : currentDates.participant_name || resolveParticipantName(targetRow);

    const matchedParticipant = findParticipantRecord(pName);
    const nextCohort =
      patchMeta.cohort !== undefined
        ? String(patchMeta.cohort || '1기').trim()
        : matchedParticipant?.cohort || currentDates.cohort || '1기';

    const nextType =
      patchMeta.program_type !== undefined
        ? patchMeta.program_type
        : matchedParticipant
        ? parseParticipantMeta(matchedParticipant).program_type
        : currentDates.program_type || '단기';

    const basePrograms =
      patchMeta.programs !== undefined
        ? parseProgramsList(patchMeta.programs)
        : patchMeta.program !== undefined
        ? parseProgramsList(patchMeta.program)
        : currentDates.programs.length > 0
        ? currentDates.programs
        : getLinkedProgramsForParticipant(pName, currentDates.program);

    const nextProgramDisplay = formatProgramsDisplay(basePrograms);

    const nextCompletedCount =
      patchMeta.completedCount !== undefined && patchMeta.completedCount !== null
        ? Math.min(3, Math.max(0, Number(patchMeta.completedCount) || 0))
        : currentParsed.completedCount;

    const nextRound1 =
      patchMeta.round1_date !== undefined
        ? normalizeDateInput(patchMeta.round1_date)
        : currentDates.round1_date;
    const nextRound2 =
      patchMeta.round2_date !== undefined
        ? normalizeDateInput(patchMeta.round2_date)
        : currentDates.round2_date;
    const nextRound3 =
      patchMeta.round3_date !== undefined
        ? normalizeDateInput(patchMeta.round3_date)
        : currentDates.round3_date;

    const nextLatestDate =
      patchMeta.latest_date !== undefined
        ? normalizeDateInput(patchMeta.latest_date)
        : currentParsed.latest_date ||
          nextRound3 ||
          nextRound2 ||
          nextRound1 ||
          normalizeDateInput(targetRow.activity_date || '');

    const nextDueDate = nextLatestDate
      ? patchMeta.next_due_date !== undefined
        ? normalizeDateInput(patchMeta.next_due_date) || addOneMonthDate(nextLatestDate)
        : addOneMonthDate(nextLatestDate)
      : '';

    const nextNote =
      patchMeta.note !== undefined ? String(patchMeta.note) : String(currentDates.note || '');

    const memoObj = {
      participant_name: pName,
      cohort: nextCohort,
      program_type: nextType,
      programs: basePrograms,
      program: nextProgramDisplay,
      completed_count: nextCompletedCount,
      latest_date: nextLatestDate,
      next_due_date: nextDueDate,
      round1_date: nextRound1,
      round2_date: nextRound2,
      round3_date: nextRound3,
      note: nextNote
    };

    const updatedPayload = {
      participant_id: matchedParticipant?.id || targetRow.participant_id || null,
      activity_date: nextLatestDate || targetRow.activity_date || today,
      activity_name: nextNote || '사후관리',
      status: patchMeta.actorName || targetRow.status || '참여',
      memo: JSON.stringify(memoObj)
    };

    let q = supabase.from('followups').update(updatedPayload).eq('id', targetRow.id);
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
    if ((table === 'participants' || table === 'consultations' || table === 'followups') && currentUserId) {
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

  // [사후관리] DB 일괄 연동 시 [수료] 및 [장기수료] 참여자 기준으로 연동 + [사후연계] 프로그램 연동
  const handleBulkSyncFollowupFromParticipants = async () => {
    if (!supabase || !currentUserId) {
      setError('로그인 정보가 확인되지 않아 일괄 연동을 진행할 수 없습니다.');
      return;
    }
    const allP = rows.participants || [];
    const completedParticipants = allP.filter((p) => {
      const rawSt = String(p?.status || '').trim();
      const normSt = normalizeParticipantStatus(rawSt);
      return rawSt === '수료' || rawSt === '장기수료' || normSt === '수료' || normSt === '장기수료';
    });
    if (!completedParticipants.length) {
      setError('사후관리 연동 대상인 [수료] 또는 [장기수료] 참여자가 없습니다.');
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

    completedParticipants.forEach((p) => {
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

    if (toUpdate.length) {
      const updateResults = await Promise.all(
        toUpdate.map((item) =>
          supabase
            .from('followups')
            .update(item.payload)
            .eq('id', item.id)
            .eq('user_id', currentUserId)
        )
      );
      const firstUpdateErr = updateResults.find((res) => res?.error)?.error;
      if (firstUpdateErr) {
        setError(firstUpdateErr.message);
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
    if ((table === 'participants' || table === 'consultations' || table === 'followups') && currentUserId) {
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
    persistUserSortPrefs({ participantRules: nextRules, participantActive: hasValid });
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
    persistUserSortPrefs({ linkageRules: nextRules, linkageActive: hasValid });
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
    persistUserSortPrefs({ followupRules: nextRules, followupActive: hasValid });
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
    persistUserSortPrefs({ managerRules: nextRules, managerActive: hasValid });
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
      return;
    }
    try {
      localStorage.setItem('cheongdoji_active_page', page);
      if (window.location.hash !== `#${page}`) {
        window.history.replaceState(null, '', `#${page}`);
      }
    } catch (_) {}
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
              diff = (mA.completed_programs?.length || 0) - (mB.completed_programs?.length || 0);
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
  return (
    <AuthScreen
      supabase={supabase}
      brandTitle={siteConfig.brand_title}
      siteConfig={siteConfig}
      onSaveSettings={saveSettings}
    />
  );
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
    <div
      className={'app-shell' + (pageBgImg ? ' has-page-bg' : '')}
      style={
        pageBgImg
          ? {
              backgroundImage: `linear-gradient(rgba(248, 250, 252, 0.78), rgba(241, 245, 249, 0.84)), url(${pageBgImg})`,
              backgroundSize: 'cover',
              backgroundPosition: 'center',
              backgroundAttachment: 'fixed'
            }
          : undefined
      }
    >
      <aside
        className={'sidebar ' + (mobileNav ? 'show' : '')}
        style={
          sidebarBgImg
            ? {
                backgroundImage: `linear-gradient(rgba(255, 255, 255, 0.62), rgba(248, 250, 252, 0.72)), url(${sidebarBgImg})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center'
              }
            : undefined
        }
      >
        <div className="brand">
          <button
            type="button"
            className="sidebar-brand-circle"
            onClick={() => sidebarLogoInputRef.current?.click()}
            title="클릭하여 원형 로고 사진 첨부/변경"
          >
            {sidebarLogoImg ? (
              <img
                src={sidebarLogoImg}
                alt="사이드바 로고"
                className="sidebar-brand-circle-img"
              />
            ) : (
              <span>청</span>
            )}
          </button>
          <input
            ref={sidebarLogoInputRef}
            type="file"
            accept="image/*"
            hidden
            onChange={handleSidebarLogoChange}
          />
          <input
            ref={sidebarBgInputRef}
            type="file"
            accept="image/*"
            hidden
            onChange={handleSidebarBgChange}
          />
          <input
            ref={pageBgInputRef}
            type="file"
            accept="image/*"
            hidden
            onChange={handlePageBgChange}
          />
          <div style={{ minWidth: 0, flex: 1 }}>
            <b
              className="brand-title-clickable"
              onClick={() => sidebarBgInputRef.current?.click()}
              title="클릭하여 사이드바 배경 이미지 첨부/변경"
              style={{
                overflow: 'hidden',
                textOverflow: 'ellipsis',
                whiteSpace: 'nowrap',
                cursor: 'pointer'
              }}
            >
              {siteConfig.brand_title || '청도지 WORKSPACE'}
            </b>
            <small
              className="brand-subtitle-clickable"
              onClick={() => pageBgInputRef.current?.click()}
              onContextMenu={handleResetPageBg}
              title="클릭하여 전체 페이지 배경 이미지 변경 (우클릭 시 초기화)"
              style={{
                display: 'block',
                cursor: 'pointer'
              }}
            >
              {siteConfig.brand_subtitle || 'TEAM MANAGEMENT'}
            </small>
          </div>
          <button className="mobile-close" onClick={() => setMobileNav(false)}>
            <X />
          </button>
        </div>

        <nav>
          {visibleNav.map(([id, defaultLabel, Icon]) => {
            const badgeText =
              id === 'schedules' || id === 'followups'
                ? ''
                : id === 'board'
                ? sidebarBoardBadgeText
                : sidebarMenuBadges[id];

            const isManagersBadge = id === 'managers';
            const isParticipantsBadge = id === 'participants';
            const isLinkageBadge = id === 'consultations' || id === 'linkage';
            const isBoardBadge = id === 'board';

            // 메뉴별 배지 색상 구성
            const badgeStyle = isManagersBadge
              ? {
                  backgroundColor: '#dcfce7',
                  color: '#15803d',
                  border: '1px solid #86efac',
                  boxShadow: 'none'
                }
              : isParticipantsBadge
              ? {
                  backgroundColor: '#fdf2f2',
                  color: '#b91c1c',
                  border: '1px solid #fecaca',
                  boxShadow: 'none'
                }
              : isLinkageBadge
              ? {
                  backgroundColor: '#e0f2fe',
                  color: '#0369a1',
                  border: '1px solid #7dd3fc',
                  boxShadow: 'none'
                }
              : isBoardBadge
              ? {
                  backgroundColor: '#f3e8ff',
                  color: '#6b21a8',
                  border: '1px solid #d8b4fe',
                  boxShadow: 'none'
                }
              : {
                  backgroundColor: '#2563eb',
                  color: '#ffffff',
                  border: '1px solid #1d4ed8',
                  boxShadow: '0 1px 2px rgba(37, 99, 235, 0.25)'
                };

            return (
              <button
                key={id}
                className={'nav-item ' + (page === id ? 'active' : '')}
                onClick={() => {
                  if (page === id) {
                    setPageRefreshKey((prev) => prev + 1);
                    load(currentUserId);
                  } else {
                    setPage(id);
                  }
                  setQuery('');
                  setSavedNotice('');
                  resetRowSelection();
                  setMobileNav(false);
                }}
              >
                <Icon size={18} />
                <span>{getMenuLabel(id, defaultLabel)}</span>
                {badgeText && (
                  <span
                    style={{
                      marginLeft: 'auto',
                      padding: '2px 8px',
                      borderRadius: '999px',
                      fontSize: '11px',
                      fontWeight: 700,
                      lineHeight: 1.3,
                      whiteSpace: 'nowrap',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '5px',
                      ...badgeStyle
                    }}
                  >
                    {isManagersBadge && (
                      <span
                        aria-hidden="true"
                        style={{
                          width: '7px',
                          height: '7px',
                          borderRadius: '50%',
                          backgroundColor: '#22c55e',
                          flexShrink: 0
                        }}
                      />
                    )}
                    <span>{badgeText}</span>
                  </span>
                )}
              </button>
            );
          })}
        </nav>
        <div className="sidebar-bottom">
          <div className="user-chip">
  <input
    ref={profilePhotoInputRef}
    type="file"
    accept="image/*"
    hidden
    onChange={handleProfilePhotoChange}
  />
  <div
    className="sidebar-circle-avatar"
    aria-label="프로필 사진 변경"
    title="클릭하여 프로필 사진 변경"
    onClick={() => profilePhotoInputRef.current?.click()}
    style={{ cursor: 'pointer' }}
  >
    {profilePhotoImg ? (
      <img
        src={profilePhotoImg}
        alt={currentUserName}
        style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
      />
    ) : (
      <svg viewBox="0 0 64 64" width="100%" height="100%" fill="none">
        <circle cx="32" cy="22" r="10.5" fill="currentColor" fillOpacity="0.9" />
        <path
          d="M8 60C10.2 45.8 19.8 36.5 32 36.5C44.2 36.5 53.8 45.8 56 60C49.2 62.6 40.8 64 32 64C23.2 64 14.8 62.6 8 60Z"
          fill="currentColor"
          fillOpacity="0.9"
        />
      </svg>
    )}
  </div>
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
            <PatchNotesBadge siteConfig={siteConfig} onSaveSettings={saveSettings} />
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

          <div key={`${page}-${pageRefreshKey}`}>
          {page === 'dashboard' ? (
            <Dashboard
              rows={rows}
              siteConfig={siteConfig}
              notice={savedNotice}
              onSaveSettings={saveSettings}
              onNavigate={setPage}
              onAddTodaySchedule={openNewOnDate}
              currentUserId={currentUserId}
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
              siteConfig={siteConfig}
              onSaveSettings={saveSettings}
              onAdd={openNew}
              onAddOnDate={openNewOnDate}
              onEdit={(r) => {
                setPage('schedules');
                openEdit(r);
              }}
            />
          ) : page === 'guides' ? (
            <ParticipantGuidesSection
              supabase={supabase}
              currentUserName={currentUserName}
              siteConfig={siteConfig}
              onSaveSettings={saveSettings}
            />
          ) : page === 'board' ? (
            <ManagerBoardSection
              supabase={supabase}
              managers={rows.managers || []}
              currentUserName={currentUserName}
              currentUserRole={currentUserRole}
              currentUserId={currentUserId}
              currentUserEmail={session?.user?.email || ''}
              siteConfig={siteConfig}
              onSaveSettings={saveSettings}
              profilePhotoImg={profilePhotoImg}
              profilePhotosByUser={profilePhotosByUser}
              onBoardUpdated={fetchLatestBoardPostTime}
            />
          ) : page === 'participants' ? (
            <ParticipantManagementSection
              pageTitle={pageTitle}
              participants={rows.participants || []}
              consultations={rows.consultations || []}
              cohortOptions={cohortOptions}
              currentUserName={currentUserName}
              currentUserId={currentUserId}
              siteConfig={siteConfig}
              onSaveSettings={saveSettings}
              batchSortOpen={participantBatchOpen}
              onToggleBatchSort={() => setParticipantBatchOpen((prev) => !prev)}
              batchRules={participantBatchRules}
              batchSortActive={participantBatchSortActive}
              onApplyBatchRules={applyParticipantBatchRules}
              onResetBatchRules={() => {
                const defaultRule = [{ key: 'name', direction: 'asc' }];
                setParticipantBatchRules(defaultRule);
                setParticipantBatchSortActive(false);
                persistUserSortPrefs({ participantRules: defaultRule, participantActive: false });
              }}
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
          ) : page === 'consultations' ? (
            <LinkageManagementSection
              pageTitle={pageTitle}
              siteConfig={siteConfig}
              onSaveSettings={saveSettings}
              rows={filtered}
              allConsultations={rows.consultations || []}
              allParticipants={rows.participants || []}
              cohortOptions={cohortOptions}
              participantName={participantName}
              getParticipantType={(nameVal, fallbackType) =>
                getParticipantTypeForName(nameVal, fallbackType)
              }
              onOpenNew={openNew}
              onBulkSync={handleBulkSyncLinkageFromParticipants}
              batchSortOpen={batchSortOpen.consultations}
              onToggleBatchSort={() =>
                setBatchSortOpen((prev) => ({
                  ...prev,
                  consultations: !prev.consultations
                }))
              }
              batchRules={linkageBatchRules}
              batchSortActive={linkageBatchSortActive}
              onApplyBatchRules={applyLinkageBatchRules}
              onResetBatchRules={() => {
                const defaultRule = [{ key: 'name', direction: 'asc' }];
                setLinkageBatchRules(defaultRule);
                setLinkageBatchSortActive(false);
                persistUserSortPrefs({ linkageRules: defaultRule, linkageActive: false });
              }}
              selectedIds={selectedIds}
              onToggleSelectId={toggleSelectId}
              onToggleSelectAllRows={toggleSelectAllRows}
              onBulkDeleteRows={handleBulkDeleteRows}
              linkageSort={linkageSort}
              onSortLinkage={handleLinkageSort}
              onEdit={openEdit}
              onDelete={remove}
              onUpdateLinkageInline={updateLinkageRowInline}
              onToggleLinkageCompleted={(row) => {
                const m = parseLinkageMeta(row);
                updateLinkageRowInline(row, { completed: !m.completed });
              }}
              onChangeLinkageDocStatus={(row, nextStatus) => {
                updateLinkageRowInline(row, { doc_status: nextStatus });
              }}
            />
          ) : page === 'followups' ? (
            <FollowupManagementSection
              pageTitle={pageTitle}
              siteConfig={siteConfig}
              onSaveSettings={saveSettings}
              rows={rows.followups}
              allFollowups={rows.followups}
              allParticipants={rows.participants}
              allConsultations={rows.consultations}
              cohortOptions={cohortOptions}
              currentUserName={currentUserName}
              batchSortOpen={Boolean(batchSortOpen.followups)}
              onToggleBatchSort={() =>
                setBatchSortOpen((prev) => ({
                  ...prev,
                  followups: !prev.followups
                }))
              }
              batchRules={followupBatchRules}
              batchSortActive={followupBatchSortActive}
              onApplyBatchRules={applyFollowupBatchRules}
              onResetBatchRules={() => {
                const defaultRule = [{ key: 'name', direction: 'asc' }];
                setFollowupBatchRules(defaultRule);
                setFollowupBatchSortActive(false);
                persistUserSortPrefs({ followupRules: defaultRule, followupActive: false });
              }}
              selectedIds={selectedIds}
              onToggleSelectId={toggleSelectId}
              onToggleSelectAllRows={toggleSelectAllRows}
              onBulkDeleteRows={handleBulkDeleteRows}
              onOpenNew={openNew}
              onBulkSync={handleBulkSyncFollowupFromParticipants}
              onUpdateFollowupRow={updateFollowupRowInline}
            />
          ) : page === 'managers' ? (
            <ManagerManagementSection
              pageTitle={pageTitle}
  siteConfig={siteConfig}
  onSaveSettings={saveSettings}
  managers={rows.managers || []}
  participants={rows.allParticipants || []}
  currentUserName={currentUserName}
  currentUserEmail={session.user?.email || ''}
  currentUserId={currentUserId}
  profilePhotoImg={profilePhotoImg}
  profilePhotosByUser={profilePhotosByUser}
              batchSortOpen={batchSortOpen.managers}
              onToggleBatchSort={() =>
                setBatchSortOpen((prev) => ({
                  ...prev,
                  managers: !prev.managers
                }))
              }
              batchRules={managerBatchRules}
              batchSortActive={managerBatchSortActive}
              onApplyBatchRules={applyManagerBatchRules}
              onResetBatchRules={() => {
                const defaultRule = [{ key: 'name', direction: 'asc' }];
                setManagerBatchRules(defaultRule);
                setManagerBatchSortActive(false);
                persistUserSortPrefs({ managerRules: defaultRule, managerActive: false });
              }}
              onOpenNew={openNew}
              onOpenEdit={(r) => openEdit(r, 'managers')}
              onDeleteRow={remove}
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
</div>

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
                              {yr}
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
                        초기 상담일 (연/월/일)
                        <input
                          type="date"
                          value={form.first_consult_date || ''}
                          onChange={(e) =>
                            setForm({ ...form, first_consult_date: e.target.value })
                          }
                        />
                      </label>
                      <label>
                        최종 수료일 (연/월/일)
                        <input
                          type="date"
                          value={form.completion_date || ''}
                          onChange={(e) =>
                            setForm({ ...form, completion_date: e.target.value })
                          }
                        />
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

function DashboardEditForm({ dashConfig, onSave, onPreviewBannerHeight, notice }) {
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
            상단 배너 세로폭 실시간 조절 ({draft.banner_height ?? 120}px)
            <div style={{ display: 'flex', alignItems: 'center', gap: '12px', marginTop: '6px' }}>
              <input
                type="range"
                min={80}
                max={360}
                step={4}
                value={draft.banner_height ?? 120}
                onChange={(e) => {
                  const nextH = Number(e.target.value);
                  setDraft((prev) => ({ ...prev, banner_height: nextH }));
                  onPreviewBannerHeight?.(nextH);
                }}
                style={{ flex: 1, cursor: 'pointer' }}
              />
              <input
                type="number"
                min={80}
                max={360}
                step={1}
                value={draft.banner_height ?? 120}
                onChange={(e) => {
                  const raw = Number(e.target.value);
                  const clamped = Number.isFinite(raw) ? Math.min(360, Math.max(80, raw)) : 120;
                  setDraft((prev) => ({ ...prev, banner_height: clamped }));
                  onPreviewBannerHeight?.(clamped);
                }}
                style={{ width: '84px', textAlign: 'right' }}
              />
              <span>px</span>
            </div>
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
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
            <h1 style={{ margin: 0 }}>사이트 설정</h1>
            <PageHelpBadge
              helpKey="settings"
              title="사이트 설정"
              defaultText="사이드바 브랜드 문구와 메뉴 이름·순서·숨김 여부를 설정하고, 대시보드 항목 설정 탭에서 공지사항·배너·모집 일정을 관리할 수 있습니다."
              siteConfig={config}
              onSaveSettings={onSave}
            />
          </div>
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
        <form onSubmit={handleSubmit}>
        <div className="site-settings-split-grid">
          {/* 왼쪽 칸: 브랜드 및 안내 문구 */}
          <div className="panel">
            <div className="panel-head">
              <div>
                <h2>브랜드 및 안내 문구</h2>
                <p>사이드바와 대시보드 상단에 표시되는 텍스트입니다.</p>
              </div>
            </div>

            <div className="settings-stack-list">
              <label className="settings-stack-field">
                <span>사이드바 메인 제목</span>
                <input
                  type="text"
                  value={draft.brand_title || ''}
                  onChange={(e) => setDraft({ ...draft, brand_title: e.target.value })}
                />
              </label>

              <label className="settings-stack-field">
                <span>사이드바 부제</span>
                <input
                  type="text"
                  value={draft.brand_subtitle || ''}
                  onChange={(e) => setDraft({ ...draft, brand_subtitle: e.target.value })}
                />
              </label>

              <label className="settings-stack-field">
                <span>대시보드 인사말</span>
                <input
                  type="text"
                  value={draft.welcome_title || ''}
                  onChange={(e) => setDraft({ ...draft, welcome_title: e.target.value })}
                />
              </label>

              <label className="settings-stack-field">
                <span>대시보드 설명 문구</span>
                <input
                  type="text"
                  value={draft.welcome_subtitle || ''}
                  onChange={(e) => setDraft({ ...draft, welcome_subtitle: e.target.value })}
                />
              </label>
            </div>
          </div>

          {/* 오른쪽 칸: 메뉴 이름·순서 및 노출 설정 */}
          <div className="panel">
            <div className="panel-head">
              <div>
                <h2>메뉴 이름·순서 및 노출 설정</h2>
                <p>위·아래 화살표로 사이드바 순서를 변경하고, 원하는 메뉴명을 입력하거나 숨길 수 있습니다.</p>
              </div>
            </div>

            <div className="settings-stack-list">
              {currentOrder.map((id, idx) => {
                const defaultLabel = navMap[id] || id;
                const isHidden = draft.hidden_menus.includes(id);
                return (
                  <div key={id} className="settings-menu-item-row">
                    <div className="order-btns" style={{ marginLeft: 0 }}>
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

                    <div className="settings-menu-item-body">
                      <div className="settings-menu-item-header">
                        <b>기본 메뉴: {defaultLabel}</b>
                        <label className="settings-menu-hide-check">
                          <input
                            type="checkbox"
                            checked={isHidden}
                            onChange={() => toggleHidden(id)}
                          />
                          <span>숨기기</span>
                        </label>
                      </div>
                      <input
                        type="text"
                        placeholder={defaultLabel}
                        value={draft.custom_labels?.[id] ?? ''}
                        onChange={(e) => changeLabel(id, e.target.value)}
                      />
                    </div>
                  </div>
                );
              })}
            </div>
          </div>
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

function Dashboard({
  rows,
  siteConfig,
  notice,
  onSaveSettings,
  onNavigate,
  onAddTodaySchedule,
  currentUserId
}) {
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
    } else if (cohortKeys.length > 0 && !cohortKeys.includes(selectedCohort)) {
      setSelectedCohort(cohortKeys[0]);
    }
  }, [dashConfig.recruit_default_cohort, cohortKeys, selectedCohort]);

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

  const [bannerHeight, setBannerHeight] = useState(
    () => normalizeDashboardConfig(siteConfig?.dashboard_config).banner_height
  );

  useEffect(() => {
    setBannerHeight(normalizeDashboardConfig(siteConfig?.dashboard_config).banner_height);
  }, [siteConfig?.dashboard_config?.banner_height]);

  const handleCommitBannerHeight = (nextHeight) => {
    const clamped = Math.min(360, Math.max(80, Number(nextHeight) || 120));
    setBannerHeight(clamped);
    onSaveSettings?.({
      ...siteConfig,
      dashboard_config: {
        ...dashConfig,
        banner_height: clamped
      }
    });
  };

  const [selectedChartYear, setSelectedChartYear] = useState('all');

  // ▼ 개인 계정별 체크리스트 상태 및 관리 로직
  const userChecklistRowId = currentUserId ? `user_checklist_${currentUserId}` : null;
  const localChecklistKey = currentUserId
    ? `cheongdoji_personal_checklist_${currentUserId}`
    : 'cheongdoji_personal_checklist_guest';

  const [checklistItems, setChecklistItems] = useState([]);
  const [checklistUpdatedAt, setChecklistUpdatedAt] = useState('');
  const [newCheckText, setNewCheckText] = useState('');
  const [isRefreshingChecklist, setIsRefreshingChecklist] = useState(false);

  // 로그인한 계정의 개인 체크리스트 불러오기 (DB 우선, 로컬 백업 폴백)
  const loadPersonalChecklist = async () => {
    // 1) localStorage 캐시 로드 부분에 날짜 체크 추가
    try {
      const cached = localStorage.getItem(localChecklistKey);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (Array.isArray(parsed?.items)) {
          const cachedDateStr = parsed.updatedAt ? formatLocalDate(new Date(parsed.updatedAt)) : '';
          const todayStr = formatLocalDate(new Date());
          const normalizedItems =
            cachedDateStr && cachedDateStr !== todayStr
              ? parsed.items.map((item) => ({ ...item, done: false }))
              : parsed.items;
          setChecklistItems(normalizedItems);
          setChecklistUpdatedAt(parsed.updatedAt || '');
        }
      } else {
        setChecklistItems([]);
        setChecklistUpdatedAt('');
      }
    } catch (_) {}

    // 2) Supabase DB 로드 부분에 날짜 체크 및 DB 동기화 추가
    if (!supabase || !userChecklistRowId) return;
    const { data, error: fetchErr } = await supabase
      .from('site_settings')
      .select('dashboard_config')
      .eq('id', userChecklistRowId)
      .maybeSingle();

    if (!fetchErr && data?.dashboard_config) {
      let items = Array.isArray(data.dashboard_config.checklist_items)
        ? data.dashboard_config.checklist_items
        : [];
      let updatedAt = data.dashboard_config.checklist_updated_at || '';

      const updatedDateStr = updatedAt ? formatLocalDate(new Date(updatedAt)) : '';
      const todayStr = formatLocalDate(new Date());

      // 날짜가 바뀌었고 체크된 항목이 남아있다면 전체 해제 후 DB 저장
      if (updatedDateStr && updatedDateStr !== todayStr && items.some((i) => i.done)) {
        items = items.map((item) => ({ ...item, done: false }));
        await persistChecklist(items);
        return;
      }

      setChecklistItems(items);
      setChecklistUpdatedAt(updatedAt);
      try {
        localStorage.setItem(localChecklistKey, JSON.stringify({ items, updatedAt }));
      } catch (_) {}
    }
  };

  useEffect(() => {
    loadPersonalChecklist();
  }, [currentUserId]);

  useEffect(() => {
    let lastCheckedDate = formatLocalDate(new Date());
    const midnightWatcher = setInterval(() => {
      const currentDate = formatLocalDate(new Date());
      if (currentDate !== lastCheckedDate) {
        lastCheckedDate = currentDate;
        setChecklistItems((prev) => {
          if (!prev.some((item) => item.done)) return prev;
          const resetItems = prev.map((item) => ({ ...item, done: false }));
          persistChecklist(resetItems);
          return resetItems;
        });
      }
    }, 10000);

    return () => clearInterval(midnightWatcher);
  }, [checklistItems]);

  const formatChecklistTime = (isoStr) => {
    if (!isoStr) return '방금 전';
    const d = new Date(isoStr);
    if (Number.isNaN(d.getTime())) return '방금 전';
    const yyyy = d.getFullYear();
    const mm = pad2(d.getMonth() + 1);
    const dd = pad2(d.getDate());
    const hh = pad2(d.getHours());
    const min = pad2(d.getMinutes());
    return `${yyyy}.${mm}.${dd} ${hh}:${min}`;
  };

  // 해당 계정에만 데이터 기록 (공용 siteConfig는 건드리지 않음)
  const persistChecklist = async (nextItems) => {
    const nowIso = new Date().toISOString();
    setChecklistItems(nextItems);
    setChecklistUpdatedAt(nowIso);

    try {
      localStorage.setItem(
        localChecklistKey,
        JSON.stringify({ items: nextItems, updatedAt: nowIso })
      );
    } catch (_) {}

    if (supabase && userChecklistRowId) {
      await supabase.from('site_settings').upsert(
        {
          id: userChecklistRowId,
          dashboard_config: {
            owner_user_id: currentUserId,
            checklist_items: nextItems,
            checklist_updated_at: nowIso
          },
          updated_at: nowIso
        },
        { onConflict: 'id' }
      );
    }
  };

  const handleAddChecklistItem = async (e) => {
    e.preventDefault();
    const trimmed = newCheckText.trim();
    if (!trimmed) return;
    const next = [
      ...checklistItems,
      { id: 'chk_' + Date.now(), text: trimmed, done: false }
    ];
    setNewCheckText('');
    await persistChecklist(next);
  };

  const handleToggleChecklistItem = async (id) => {
    const next = checklistItems.map((item) =>
      item.id === id ? { ...item, done: !item.done } : item
    );
    await persistChecklist(next);
  };

  const handleDeleteChecklistItem = async (id) => {
    const next = checklistItems.filter((item) => item.id !== id);
    await persistChecklist(next);
  };

  const handleRefreshChecklist = async () => {
    setIsRefreshingChecklist(true);
    await loadPersonalChecklist();
    setTimeout(() => setIsRefreshingChecklist(false), 300);
  };

  const totalChecklistCount = checklistItems.length;
  const completedChecklistCount = checklistItems.filter((i) => i.done).length;
  const checklistPercent =
    totalChecklistCount > 0
      ? Math.round((completedChecklistCount / totalChecklistCount) * 100)
      : 0;

  const [hoveredCohort, setHoveredCohort] = useState(null);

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
        style={{
          minHeight: `${bannerHeight}px`,
          ...(hasBannerImage
            ? {
                backgroundImage: `linear-gradient(90deg, rgba(15, 23, 42, 0.78) 0%, rgba(15, 23, 42, 0.45) 60%, rgba(15, 23, 42, 0.25) 100%), url(${dashConfig.banner_image})`,
                backgroundSize: 'cover',
                backgroundPosition: 'center'
              }
            : {})
        }}
      >
        <div>
          <p className="eyebrow">TEAM OVERVIEW</p>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
            <h1 style={{ margin: 0 }}>
              {siteConfig?.welcome_title || '안녕하세요, 오늘도 함께 시작해요.'}
            </h1>
            <PageHelpBadge
              helpKey="dashboard_welcome"
              title="대시보드"
              defaultText="대시보드에서 공지사항, 오늘·이번주 일정, 사후관리 현황, 모집 일정 및 기수별 참여자 비율을 한눈에 확인할 수 있습니다."
              siteConfig={siteConfig}
              onSaveSettings={onSaveSettings}
              buttonSize={20}
            />
          </div>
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
          onPreviewBannerHeight={setBannerHeight}
          onSave={(nextDash) => {
            onSaveSettings({
              ...siteConfig,
              dashboard_config: nextDash
            });
          }}
        />
      ) : (
        <div className="dashboard-rows-stack">
          {/* 1행: 공지사항 + 체크리스트 2열 나란히 배치 */}
          <div className="dashboard-grid dashboard-notice-checklist-grid">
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

            {/* 공지사항 옆: 체크리스트 */}
            <aside className="panel dash-card checklist-card">
              <div className="checklist-head">
                <div className="checklist-title-wrap">
                  <span className="checklist-title-icon" aria-hidden="true">
                    <Check size={14} strokeWidth={3} />
                  </span>
                  <h2>체크리스트</h2>
                </div>
                <p className="checklist-subtitle">
                  최신화된 내용을 확인하고, 체크리스트로 진행상황을 관리해보세요!
                </p>
              </div>

              <div className="checklist-meta-row">
                <span className="checklist-updated-text">
                  최종 업데이트 · {formatChecklistTime(checklistUpdatedAt)}
                </span>
                <button
                  type="button"
                  className="checklist-refresh-btn"
                  onClick={handleRefreshChecklist}
                >
                  <RefreshCw size={12} className={isRefreshingChecklist ? 'spin' : ''} />
                  <span>새로고침</span>
                </button>
              </div>

              <div className="checklist-progress-section">
                <div className="checklist-progress-label-row">
                  <span>
                    체크리스트 (총 <b>{totalChecklistCount}</b>개 중{' '}
                    <b>{completedChecklistCount}</b>개 완료)
                  </span>
                  <strong className="checklist-percent-text">{checklistPercent}%</strong>
                </div>
                <div className="checklist-bar-track">
                  <div
                    className="checklist-bar-fill"
                    style={{ width: `${checklistPercent}%` }}
                  />
                </div>
              </div>

              <div className="checklist-items-list">
                {checklistItems.length > 0 ? (
                  checklistItems.map((item) => (
                    <div
                      key={item.id}
                      className={'checklist-item-row ' + (item.done ? 'is-done' : '')}
                    >
                      <label className="checklist-item-label">
                        <input
                          type="checkbox"
                          checked={Boolean(item.done)}
                          onChange={() => handleToggleChecklistItem(item.id)}
                        />
                        <span>{item.text}</span>
                      </label>
                      <button
                        type="button"
                        className="checklist-del-btn"
                        onClick={() => handleDeleteChecklistItem(item.id)}
                        title="항목 삭제"
                        aria-label="항목 삭제"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  ))
                ) : (
                  <div className="checklist-empty">
                    등록된 체크리스트가 없습니다. 아래 입력창에서 항목을 추가해 주세요.
                  </div>
                )}
              </div>

              <form className="checklist-add-form" onSubmit={handleAddChecklistItem}>
                <input
                  type="text"
                  value={newCheckText}
                  onChange={(e) => setNewCheckText(e.target.value)}
                  placeholder="새 체크리스트 항목 입력..."
                />
                <button type="submit" className="checklist-add-btn">
                  <Plus size={14} /> 추가
                </button>
              </form>
            </aside>
          </div>

          {/* 2행: 오늘의 일정 + 이번주 주요 일정 (기존 2열 복원) */}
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

// [사후연계] 완료 열 전용 O/O 완료 버튼 및 다중 선택 팝오버 컴포넌트
function LinkageCompleteCellPicker({ programs = [], completedPrograms = [], onChangeCompletedPrograms }) {
  const [open, setOpen] = useState(false);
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

  const registeredList = parseProgramsList(programs);
  const doneList = parseProgramsList(completedPrograms).filter((p) => registeredList.includes(p));
  const totalCount = registeredList.length;
  const doneCount = doneList.length;

  const isAllDone = totalCount > 0 && doneCount === totalCount;
  const isPartialDone = doneCount > 0 && doneCount < totalCount;

  const toggleItem = (prog) => {
    const exists = doneList.includes(prog);
    const next = exists ? doneList.filter((item) => item !== prog) : [...doneList, prog];
    onChangeCompletedPrograms?.(next);
  };

  return (
    <div ref={boxRef} style={{ position: 'relative', display: 'inline-block' }}>
      <button
        type="button"
        onClick={() => setOpen((prev) => !prev)}
        title={
          totalCount === 0
            ? '먼저 사후연계 프로그램을 선택해 주세요'
            : '클릭하여 완료된 사후연계 프로그램 선택'
        }
        style={{
          padding: '4px 9px',
          borderRadius: 'var(--radius-control, 4px)',
          fontSize: '12px',
          fontWeight: 700,
          cursor: 'pointer',
          whiteSpace: 'nowrap',
          border: isAllDone
            ? '1px solid #27a355c9'
            : isPartialDone
            ? '1px solid #366ba7'
            : '1px solid #cbd5e1',
          backgroundColor: isAllDone
            ? '#dcfce7'
            : isPartialDone
            ? '#dbeafe'
            : '#f8fafc',
          color: isAllDone
            ? '#146834'
            : isPartialDone
            ? '#1e40af'
            : '#475569'
        }}
      >
        {doneCount}/{totalCount} 완료
      </button>

      {open && (
        <div
          style={{
            position: 'absolute',
            top: 'calc(100% + 4px)',
            right: 0,
            zIndex: 70,
            minWidth: '220px',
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
              완료 프로그램 선택 ({doneCount}/{totalCount})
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

          {totalCount === 0 ? (
            <div style={{ fontSize: '12px', color: '#64748b', padding: '6px 2px' }}>
              등록된 사후연계 프로그램이 없습니다.
            </div>
          ) : (
            <>
              <div style={{ display: 'flex', gap: '4px', marginBottom: '8px' }}>
                <button
                  type="button"
                  onClick={() => onChangeCompletedPrograms?.([...registeredList])}
                  style={{
                    flex: 1,
                    fontSize: '11.5px',
                    padding: '4px 6px',
                    borderRadius: '6px',
                    border: '1px solid #93c5fd',
                    backgroundColor: '#eff6ff',
                    color: '#1d4ed8',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  전체 선택
                </button>
                <button
                  type="button"
                  onClick={() => onChangeCompletedPrograms?.([])}
                  style={{
                    flex: 1,
                    fontSize: '11.5px',
                    padding: '4px 6px',
                    borderRadius: '6px',
                    border: '1px solid #cbd5e1',
                    backgroundColor: '#f8fafc',
                    color: '#475569',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  전체 해제
                </button>
              </div>

              <div style={{ display: 'flex', flexDirection: 'column', gap: '5px' }}>
                {registeredList.map((prog) => {
                  const checked = doneList.includes(prog);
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
                        padding: '5px 7px',
                        borderRadius: '6px',
                        backgroundColor: checked ? st.bg : 'transparent',
                        color: checked ? st.text : '#1e293b',
                        fontWeight: checked ? 700 : 500
                      }}
                    >
                      <input
                        type="checkbox"
                        checked={checked}
                        onChange={() => toggleItem(prog)}
                      />
                      <span>{prog}</span>
                    </label>
                  );
                })}
              </div>
            </>
          )}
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

  const renderInlineCohortSelect = (cohortVal, onChangeCohort, isSquare = false) => {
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
          borderRadius: isSquare ? 'var(--radius-control, 4px)' : '999px',
          padding: isSquare ? '2px 8px' : '3px 10px',
          fontWeight: 600,
          fontSize: isSquare ? '13px' : '14px',
          cursor: 'pointer',
          textAlign: 'center',
          height: isSquare ? '28px' : undefined,
          maxWidth: '100%'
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

  const renderInlineTypeSelect = (typeVal, onChangeType, isSquare = false) => {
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
          borderRadius: isSquare ? 'var(--radius-control, 4px)' : '999px',
          padding: isSquare ? '2px 8px' : '3px 10px',
          fontWeight: 600,
          fontSize: isSquare ? '13px' : '14px',
          cursor: 'pointer',
          textAlign: 'center',
          height: isSquare ? '28px' : undefined,
          maxWidth: '100%'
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
      ['name', '이름', { width: '13%' }],
      ['cohort', '기수', { width: '6%' }],
      ['program_type', '유형', { width: '6%' }],
      ['program', '사후연계 프로그램', { width: '24%' }],
      ['doc_status', '서류 제출 상태', { width: '14%' }],
      ['completed', '완료', { width: '92px' }],
      ['note', '특이사항', { width: '16%' }]
    ];

    return (
      <div className="table-wrap grid-lined-wrap linkage-table-wrap">
        <div className="linkage-table-scroll-area">
          <table
            className="grid-lined-table linkage-table"
            style={{ width: '100%', minWidth: 0, textAlign: 'center', tableLayout: 'fixed' }}
          >
            <colgroup>
              <col style={{ width: '24px' }} />
              <col style={{ width: '13%' }} />
              <col style={{ width: '6%' }} />
              <col style={{ width: '6%' }} />
              <col style={{ width: '24%' }} />
              <col style={{ width: '14%' }} />
              <col style={{ width: '92px' }} />
              <col />
              <col style={{ width: '56px' }} />
            </colgroup>
            <thead>
              <tr>
                <th style={{ width: '24px', textAlign: 'center', verticalAlign: 'middle', padding: '7px 1px' }}>
                  <input
                    type="checkbox"
                    className="linkage-row-checkbox"
                    aria-label="전체 선택"
                    checked={rows.length > 0 && rows.every((r) => (selectedIds || []).includes(r.id))}
                    onChange={() => onToggleSelectAllRows?.(rows)}
                  />
                </th>
                {cols.map(([key, label, colStyle]) => (
                  <th
                    key={key}
                    style={{
                      textAlign: 'center',
                      verticalAlign: 'middle',
                      padding: '7px 4px',
                      whiteSpace: 'nowrap',
                      ...(colStyle || {})
                    }}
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
                <th style={{ width: '56px', textAlign: 'center', verticalAlign: 'middle', padding: '7px 2px', whiteSpace: 'nowrap' }}>
                  관리
                </th>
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
                    <td style={{ ...centerCell, padding: '6px 1px', width: '24px' }}>
                      <input
                        type="checkbox"
                        className="linkage-row-checkbox"
                        aria-label={`${displayName} 선택`}
                        checked={isChecked}
                        onChange={() => onToggleSelectId?.(r.id)}
                      />
                    </td>
                    <td style={{ ...centerCell, padding: '6px 4px', verticalAlign: 'middle' }}>
                      <div
                        className="linkage-name-cell"
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          gap: '8px',
                          minHeight: '28px',
                          margin: '0 auto',
                          verticalAlign: 'middle'
                        }}
                      >
                        <span
                          className="linkage-profile-circle"
                          aria-hidden="true"
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            justifyContent: 'center',
                            flexShrink: 0,
                            overflow: 'hidden',
                            borderRadius: '50%'
                          }}
                        >
                          <svg
                            viewBox="0 0 36 36"
                            width="100%"
                            height="100%"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                            style={{ display: 'block' }}
                          >
                            <rect width="36" height="36" fill="#CBD5E1" />
                            <circle cx="18" cy="13.5" r="6" fill="#FFFFFF" />
                            <path
                              d="M6.5 33.5C7.8 27.6 12.4 24 18 24C23.6 24 28.2 27.6 29.5 33.5"
                              fill="#FFFFFF"
                            />
                          </svg>
                        </span>
                        <b
                          className="linkage-name-text"
                          style={{
                            display: 'inline-flex',
                            alignItems: 'center',
                            lineHeight: 1.2,
                            margin: 0
                          }}
                        >
                          {displayName}
                        </b>
                      </div>
                    </td>
                    <td style={{ ...centerCell, padding: '6px 2px' }}>
                      {(() => {
                        const cSt = getCohortStyle(meta.cohort || '1기');
                        return (
                          <span
                            className="type-color-badge linkage-pill-hover"
                            style={{
                              backgroundColor: cSt.bg,
                              color: cSt.text,
                              borderColor: cSt.border,
                              fontSize: '12px',
                              padding: '2px 7px',
                              borderRadius: 'var(--radius-control, 4px)',
                              cursor: 'default'
                            }}
                          >
                            {meta.cohort || '1기'}
                          </span>
                        );
                      })()}
                    </td>
                    <td style={{ ...centerCell, padding: '6px 2px' }}>
                      {(() => {
                        const tSt = getParticipantTypeStyle(typeVal);
                        return (
                          <span
                            className="type-color-badge linkage-pill-hover"
                            style={{
                              backgroundColor: tSt.bg,
                              color: tSt.text,
                              borderColor: tSt.border,
                              fontSize: '12px',
                              padding: '2px 7px',
                              borderRadius: 'var(--radius-control, 4px)',
                              cursor: 'default'
                            }}
                          >
                            {typeVal}
                          </span>
                        );
                      })()}
                    </td>
                    <td style={{ ...centerCell, overflow: 'visible', padding: '6px 4px' }}>
                      <MultiProgramCellPicker
                        programs={meta.programs}
                        onChangePrograms={(nextPrograms) =>
                          onUpdateLinkageInline?.(r, { programs: nextPrograms })
                        }
                      />
                    </td>
                    <td style={{ ...centerCell, padding: '6px 3px' }}>
                      <select
                        className={
                          'inline-table-select doc-status-select linkage-doc-select linkage-pill-hover ' +
                          (meta.doc_status === '서류 제출완료' ? 'done' : 'pending')
                        }
                        style={{
                          backgroundColor: docSt.bg,
                          color: docSt.text,
                          borderColor: docSt.border,
                          fontWeight: 600,
                          fontSize: '12px',
                          padding: '2px 5px',
                          height: '28px',
                          width: '100%',
                          minWidth: 0,
                          maxWidth: '116px'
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
                    <td style={{ ...centerCell, overflow: 'visible', padding: '6px 4px' }}>
                      <LinkageCompleteCellPicker
                        programs={meta.programs}
                        completedPrograms={meta.completed_programs}
                        onChangeCompletedPrograms={(nextCompletedList) =>
                          onUpdateLinkageInline?.(r, { completed_programs: nextCompletedList })
                        }
                      />
                    </td>
                    <td style={{ ...centerCell, padding: '6px 4px', wordBreak: 'break-word' }}>
                      <InlineEditableTextCell
                        value={meta.note}
                        placeholder="-"
                        onCommit={(nextNote) => onUpdateLinkageInline?.(r, { note: nextNote })}
                      />
                    </td>
                    <td style={{ ...centerCell, padding: '6px 2px', whiteSpace: 'nowrap' }}>
                      <div className="row-actions" style={{ justifyContent: 'center' }}>
                        <button
                          type="button"
                          style={{ whiteSpace: 'nowrap', padding: '3px 7px', fontSize: '12px' }}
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

function CalendarPage({ rows, month, setMonth, siteConfig, onSaveSettings, onAdd, onAddOnDate, onEdit }) {
  const [viewMode, setViewMode] = useState('month');
  const [weekAnchor, setWeekAnchor] = useState(() => {
    const [y, m, d] = today.split('-').map(Number);
    return new Date(y, m - 1, d);
  });
  const [selectedCategory, setSelectedCategory] = useState('전체');
  const [selectedManager, setSelectedManager] = useState('전체');
  const [listQuery, setListQuery] = useState('');
  const [sortAsc, setSortAsc] = useState(true);
  const [dayModalDate, setDayModalDate] = useState(null);

  const year = month.getFullYear();
  const m = month.getMonth();
  const daysInMonth = new Date(year, m + 1, 0).getDate();
  const items = rows.schedules || [];

  // 담당자 필터 옵션 (담당자 관리 명단 + 일정에 배정된 담당자 통합)
  const managerFilterOptions = useMemo(() => {
    const nameSet = new Set();
    (rows.managers || []).forEach((mgr) => {
      const clean = stripRolePrefix(mgr?.name);
      if (clean) nameSet.add(clean);
    });
    items.forEach((s) => {
      extractScheduleManagers(s).forEach((name) => {
        if (name) nameSet.add(name);
      });
    });
    return Array.from(nameSet).sort((a, b) => a.localeCompare(b, 'ko'));
  }, [rows.managers, items]);

  const getDateStr = (d) =>
    `${year}-${String(m + 1).padStart(2, '0')}-${String(d).padStart(2, '0')}`;

  const filteredItems = useMemo(() => {
    return items.filter((s) => {
      if (selectedCategory !== '전체' && (s.category || '기타') !== selectedCategory) {
        return false;
      }
      if (selectedManager !== '전체') {
        const mgrs = extractScheduleManagers(s);
        if (!mgrs.includes(selectedManager)) return false;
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
  }, [items, selectedCategory, selectedManager, listQuery]);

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

  // 월~금 평일 기준 월간 셀 구성
  const monthCells = useMemo(() => {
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
  }, [year, m, daysInMonth]);

  const weekCells = useMemo(() => {
    const base = new Date(weekAnchor.getFullYear(), weekAnchor.getMonth(), weekAnchor.getDate());
    const dow = base.getDay();
    const diffToMon = dow === 0 ? -6 : 1 - dow;
    const monday = new Date(base.getFullYear(), base.getMonth(), base.getDate() + diffToMon);
    const dowLabels = ['일', '월', '화', '수', '목', '금', '토'];
    const out = [];
    for (let i = 0; i < 5; i += 1) {
      const dt = new Date(monday.getFullYear(), monday.getMonth(), monday.getDate() + i);
      out.push({
        dateStr: formatLocalDate(dt),
        dayNum: dt.getDate(),
        dowLabel: dowLabels[dt.getDay()],
        inMonth: dt.getMonth() === m && dt.getFullYear() === year
      });
    }
    return out;
  }, [weekAnchor, m, year]);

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

  const handlePrintMonthSchedule = () => {
    if (viewMode !== 'month') {
      setViewMode('month');
      setTimeout(() => {
        window.print();
      }, 120);
    } else {
      window.print();
    }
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
      <div className="page-heading no-print">
        <div>
          <p className="eyebrow">SCHEDULE CALENDAR</p>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
            <h1 style={{ margin: 0 }}>사업단 일정</h1>
            <PageHelpBadge
              helpKey="schedules"
              title="사업단 일정"
              defaultText="월간·주간·목록 보기로 사업단 일정을 확인하고, 구분·담당자 필터로 원하는 일정을 조회할 수 있습니다. 날짜 칸을 눌러 일정을 추가하거나 기존 일정을 클릭해 수정·삭제할 수 있습니다."
              siteConfig={siteConfig}
              onSaveSettings={onSaveSettings}
            />
          </div>
          <p className="muted">
            날짜 칸을 눌러 전체 일정 확인·일정 추가를 할 수 있고, 일정을 클릭해 상세 확인·수정·삭제할 수 있습니다.
          </p>
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '8px', flexWrap: 'wrap' }}>
          <button type="button" className="secondary" onClick={handlePrintMonthSchedule}>
            <Printer size={16} /> 일정 인쇄
          </button>
          <button type="button" className="primary" onClick={onAdd}>
            <Plus size={17} /> 일정 등록
          </button>
        </div>
      </div>

      <div className="calendar-panel printable-schedule-panel">
        <div className="calendar-head">
          <div>
            <h2>
              {panelTitle}
              {selectedManager !== '전체' ? ` · 담당자: ${selectedManager}` : ''}
            </h2>
            <p className="no-print">{panelSub}</p>
          </div>

          <div className="schedule-toolbar-controls no-print">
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

            <select
              className={'schedule-manager-select ' + (selectedManager !== '전체' ? 'is-filtered' : '')}
              aria-label="담당자 선택"
              value={selectedManager}
              onChange={(e) => setSelectedManager(e.target.value)}
            >
              <option value="전체">담당자 선택</option>
              {managerFilterOptions.map((mgrName) => (
                <option key={mgrName} value={mgrName}>
                  {mgrName}
                </option>
              ))}
            </select>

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
          <div className="calendar-grid five-col-weekdays">
            {['월', '화', '수', '목', '금'].map((d) => (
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
                'weekday-large-cell',
                !isValidDay || !cell.inMonth ? 'outside' : '',
                holidayName ? 'is-holiday-cell' : '',
                isTodayCell ? 'is-today-cell' : '',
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
                      {isTodayCell && <span className="today-day-badge">오늘</span>}
                      {holidayName && (
                        <span className="holiday-day-badge">{holidayName}</span>
                      )}
                    </div>
                    {isValidDay && (
                      <button
                        type="button"
                        className="cell-quick-add no-print"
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
                      className="more-events-btn no-print"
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
          <div className="calendar-grid five-col-weekdays">
            {weekCells.map((wc) => {
              const events = getDaySchedules(wc.dateStr);
              const isTodayCell = wc.dateStr === today;

              return (
                <div
                  key={wc.dateStr}
                  className={
                    'calendar-cell week-detail-cell clickable-cell ' +
                    (isTodayCell ? 'is-today-cell' : '')
                  }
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
                      {isTodayCell && <span className="today-day-badge">오늘</span>}
                      <span className="week-date-sub">{wc.dateStr.slice(5)}</span>
                    </div>
                    <button
                      type="button"
                      className="cell-quick-add no-print"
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
          className="modal-backdrop no-print"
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




function LinkageManagementSection({
  pageTitle,
  siteConfig,
  onSaveSettings,
  rows = [],
  allConsultations = [],
  allParticipants = [],
  cohortOptions = [],
  participantName,
  getParticipantType,
  onOpenNew,
  onBulkSync,
  batchSortOpen = false,
  onToggleBatchSort,
  batchRules = [{ key: 'name', direction: 'asc' }],
  batchSortActive = false,
  onApplyBatchRules,
  onResetBatchRules,
  selectedIds = [],
  onToggleSelectId,
  onToggleSelectAllRows,
  onBulkDeleteRows,
  linkageSort,
  onSortLinkage,
  onEdit,
  onDelete,
  onUpdateLinkageInline,
  onToggleLinkageCompleted,
  onChangeLinkageDocStatus
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [cohortFilter, setCohortFilter] = useState('ALL');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [programFilter, setProgramFilter] = useState('ALL');
  const [docStatusFilter, setDocStatusFilter] = useState('ALL');
  const [completedFilter, setCompletedFilter] = useState('ALL');
  const [currentPage, setCurrentPage] = useState(1);
  const PAGE_SIZE = 8;

  // 상단 요약 카드 지표 계산 (전체 참여자 = 수료 및 조기 수료한 참여자만 대상, 중도탈락 및 대기 미포함)
  const summaryStats = useMemo(() => {
    const eligibleParticipants = allParticipants.filter((p) => {
      const rawStatus = String(p?.status || '').trim();
      if (rawStatus === '중도탈락' || rawStatus === '대기') return false;
      const normStatus = normalizeParticipantStatus(rawStatus);
      return normStatus === '수료' || normStatus === '조기 수료';
    });
    const totalParticipantsCount = eligibleParticipants.length;
    let completedProgramCount = 0;
    let docUnsubmittedCount = 0;
    let uncompletedCount = 0;

    const programCounts = {
      '국민취업지원제도': 0,
      '직업훈련': 0,
      '미래내일 일경험': 0,
      '구직자 도약 패키지': 0,
      '취업': 0
    };

    allConsultations.forEach((item) => {
      const meta = parseLinkageMeta(item);
      const activeProgs = parseProgramsList(meta.programs);

      // 각 프로그램별 선택/진행 카운트
      activeProgs.forEach((prog) => {
        if (Object.prototype.hasOwnProperty.call(programCounts, prog)) {
          programCounts[prog] += 1;
        }
      });

      // 체크한 프로그램 개수만큼 연계 건수 추가
      const checkedCount = meta.completed_programs?.length || 0;
      completedProgramCount += checkedCount;
      if (activeProgs.length === 0 || checkedCount < activeProgs.length) {
        uncompletedCount += 1;
      }

      // 서류 미제출 카운트 ('서류 제출전')
      if (meta.doc_status !== '서류 제출완료') {
        docUnsubmittedCount += 1;
      }
    });

    const linkageRate =
      totalParticipantsCount > 0
        ? Math.round((completedProgramCount / totalParticipantsCount) * 100)
        : 0;

    return {
      totalParticipantsCount,
      completedProgramCount,
      linkageRate,
      docUnsubmittedCount,
      uncompletedCount,
      programCounts
    };
  }, [allConsultations, allParticipants]);

  // 필터 옵션 목록
  const filterOptions = useMemo(() => {
    const cohorts = Array.from(
      new Set([
        ...(cohortOptions || []),
        ...allConsultations.map((c) => String(parseLinkageMeta(c).cohort || '').trim()).filter(Boolean)
      ])
    );
    const types = Array.from(
      new Set([
        ...PARTICIPANT_TYPE_OPTIONS,
        ...allConsultations
          .map((c) => {
            const m = parseLinkageMeta(c);
            const nameVal = m.participant_name || participantName(c.participant_id);
            return m.program_type || (getParticipantType ? getParticipantType(nameVal, m.program_type) : '단기');
          })
          .filter(Boolean)
      ])
    );
    const programs = [
      LINKAGE_PROGRAM_NONE,
      '국민취업지원제도',
      '직업훈련',
      '미래내일 일경험',
      '구직자 도약 패키지',
      '취업'
    ];
    return { cohorts, types, programs };
  }, [cohortOptions, allConsultations, participantName, getParticipantType]);

  // 필터 적용된 행 목록
  const filteredRows = useMemo(() => {
    return rows.filter((r) => {
      const meta = parseLinkageMeta(r);
      const displayName = meta.participant_name || participantName(r.participant_id);
      const typeVal =
        meta.program_type ||
        (getParticipantType ? getParticipantType(displayName, meta.program_type) : '단기');
      const progList = parseProgramsList(meta.programs);

      const q = searchQuery.trim().toLowerCase();
      const matchSearch =
        !q ||
        [displayName, meta.cohort, typeVal, meta.program, meta.doc_status, meta.note]
          .filter(Boolean)
          .some((v) => String(v).toLowerCase().includes(q));

      const matchCohort = cohortFilter === 'ALL' || String(meta.cohort || '') === cohortFilter;
      const matchType = typeFilter === 'ALL' || String(typeVal || '') === typeFilter;
      const matchProgram =
        programFilter === 'ALL' ||
        (programFilter === LINKAGE_PROGRAM_NONE
          ? progList.length === 0
          : progList.includes(programFilter));
      const matchDocStatus =
        docStatusFilter === 'ALL' || String(meta.doc_status || '서류 제출전') === docStatusFilter;
      const isRowCompleted =
        progList.length > 0
          ? (meta.completed_programs?.length || 0) === progList.length
          : Boolean(meta.completed);
      const matchCompleted =
        completedFilter === 'ALL' ||
        (completedFilter === 'DONE' ? isRowCompleted : !isRowCompleted);

      return (
        matchSearch &&
        matchCohort &&
        matchType &&
        matchProgram &&
        matchDocStatus &&
        matchCompleted
      );
    });
  }, [
    rows,
    searchQuery,
    cohortFilter,
    typeFilter,
    programFilter,
    docStatusFilter,
    completedFilter,
    participantName,
    getParticipantType
  ]);

  const hasActiveFilter =
    Boolean(searchQuery.trim()) ||
    cohortFilter !== 'ALL' ||
    typeFilter !== 'ALL' ||
    programFilter !== 'ALL' ||
    docStatusFilter !== 'ALL' ||
    completedFilter !== 'ALL';

  const resetFilters = () => {
    setSearchQuery('');
    setCohortFilter('ALL');
    setTypeFilter('ALL');
    setProgramFilter('ALL');
    setDocStatusFilter('ALL');
    setCompletedFilter('ALL');
    setCurrentPage(1);
  };

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, cohortFilter, typeFilter, programFilter, docStatusFilter, completedFilter, rows.length]);

  const totalPages = Math.max(1, Math.ceil(filteredRows.length / PAGE_SIZE));
  const safeCurrentPage = Math.min(currentPage, totalPages);
  const paginatedRows = useMemo(() => {
    const startIdx = (safeCurrentPage - 1) * PAGE_SIZE;
    return filteredRows.slice(startIdx, startIdx + PAGE_SIZE);
  }, [filteredRows, safeCurrentPage]);

  const programCards = [
    {
      key: '국민취업지원제도',
      label: '국민취업지원제도',
      icon: Building2,
      toneClass: 'prog-tone-blue'
    },
    {
      key: '직업훈련',
      label: '직업훈련',
      icon: BookOpen,
      toneClass: 'prog-tone-green'
    },
    {
      key: '미래내일 일경험',
      label: '미래내일 일경험',
      icon: Compass,
      toneClass: 'prog-tone-amber'
    },
    {
      key: '구직자 도약 패키지',
      label: '구직자 도약 패키지',
      icon: Rocket,
      toneClass: 'prog-tone-rose'
    },
    {
      key: '취업',
      label: '취업',
      icon: Briefcase,
      toneClass: 'prog-tone-sky'
    }
  ];

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">DATA MANAGEMENT</p>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
            <h1 style={{ margin: 0 }}>{pageTitle}</h1>
            <PageHelpBadge
              helpKey="consultations"
              title="사후연계"
              defaultText="참여자의 사후연계 프로그램(다중 선택), 서류 제출 상태, 특이사항 및 완료 여부를 표에서 직접 수정할 수 있습니다. [참여자 DB 일괄 연동]으로 참여자 명단을 한 번에 가져올 수 있습니다."
              siteConfig={siteConfig}
              onSaveSettings={onSaveSettings}
            />
          </div>
          <p className="muted">
            기수·유형·사후연계 프로그램(다중 선택)·서류 제출 상태·특이사항·완료 여부를 표에서 직접 눌러 수정합니다.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
          <button type="button" className="secondary" onClick={onBulkSync}>
            <RefreshCw size={15} /> 참여자 DB 일괄 연동
          </button>

          <button
            type="button"
            className={batchSortOpen ? 'primary' : 'secondary'}
            onClick={onToggleBatchSort}
          >
            <ArrowUpDown size={16} /> 열 일괄 정렬
          </button>

          <button type="button" className="primary" onClick={onOpenNew}>
            <Plus size={17} /> 참여자 등록
          </button>

          {selectedIds.length > 0 && (
            <button type="button" className="danger" onClick={onBulkDeleteRows}>
              <Trash2 size={16} /> 선택 {selectedIds.length}건 삭제
            </button>
          )}
        </div>
      </div>

      {/* 상단 현황 대시보드: 좌측 1/4 연계율(하늘색) | 중앙 1/4 위(서류 미제출) / 아래(미완료) | 우측 1/2 연계 프로그램 현황 5칸 */}
      <div className="linkage-overview-grid">
        {/* 1. 좌측 1/4: 연계율 (사후관리 완료율과 동일 컬러 적용) */}
        <div className="linkage-rate-card tone-followup-done">
          <div className="linkage-rate-head">
            <span className="linkage-rate-icon">
              <Link2 size={21} />
            </span>
            <div>
              <h3>연계율</h3>
              <p>완료된 연계 프로그램 / 전체 참여자</p>
            </div>
          </div>
          <div className="linkage-rate-body">
            <div className="linkage-rate-numbers">
              <strong className="linkage-rate-number" style={{ color: '#1e328a' }}>
                {summaryStats.linkageRate}
                <small>%</small>
              </strong>
              <span className="linkage-rate-sub">
                {summaryStats.completedProgramCount}건 / {summaryStats.totalParticipantsCount}명
              </span>
            </div>
            <div className="linkage-rate-chart" aria-label={`연계율 ${summaryStats.linkageRate}% 그래프`}>
  {(() => {
    const clampedRate = Math.max(0, Math.min(100, summaryStats.linkageRate));
    const r = 45;
    const c = 2 * Math.PI * r;
    const dash = (clampedRate / 100) * c;
    return (
      <svg viewBox="0 0 120 120" width="120" height="120" className="linkage-donut-svg">
        <circle
          className="linkage-donut-track"
          cx="60"
          cy="60"
          r={r}
          fill="none"
          style={{ stroke: '#bfdbfe' }}
          strokeWidth="15"
        />
        <circle
          className="linkage-donut-progress"
          cx="60"
          cy="60"
          r={r}
          fill="none"
          style={{ stroke: '#1e3a8a' }}
          strokeWidth="15"
          strokeLinecap="butt"
          strokeDasharray={`${dash} ${c}`}
          transform="rotate(-90 60 60)"
        />
      </svg>
    );
  })()}
</div>
          </div>
        </div>

        {/* 2. 중앙 1/4: 위 - 서류 미제출 / 아래 - 미완료 */}
        <div className="linkage-status-stack">
          <div
            className="linkage-mini-status-card tone-doc-pending"
            onClick={() =>
              setDocStatusFilter((prev) => (prev === '서류 제출전' ? 'ALL' : '서류 제출전'))
            }
            title="클릭하여 서류 미제출 항목만 필터링"
          >
            <div className="linkage-mini-left">
              <span className="linkage-mini-icon">
                <FileX2 size={18} />
              </span>
              <span className="linkage-mini-label">서류 미제출</span>
            </div>
            <strong className="linkage-mini-value">
              {summaryStats.docUnsubmittedCount}
              <small>건</small>
            </strong>
          </div>

          <div
            className="linkage-mini-status-card tone-uncompleted"
            onClick={() =>
              setCompletedFilter((prev) => (prev === 'UNDONE' ? 'ALL' : 'UNDONE'))
            }
            title="클릭하여 미완료 항목만 필터링"
          >
            <div className="linkage-mini-left">
              <span className="linkage-mini-icon">
                <Clock size={18} />
              </span>
              <span className="linkage-mini-label">미완료</span>
            </div>
            <strong className="linkage-mini-value">
              {summaryStats.uncompletedCount}
              <small>건</small>
            </strong>
          </div>
        </div>

        {/* 3. 우측 1/2: 연계 프로그램 현황 (네모 5칸) */}
        <div className="linkage-programs-panel">
          <div className="linkage-programs-panel-head">
            <h3>연계 프로그램 현황</h3>
            <span>항목 클릭 시 해당 프로그램 필터링</span>
          </div>
          <div className="linkage-program-boxes-5">
            {programCards.map((pc) => {
              const IconComp = pc.icon;
              const isSelected = programFilter === pc.key;
              return (
                <button
                  key={pc.key}
                  type="button"
                  className={`linkage-prog-box ${pc.toneClass} ${isSelected ? 'is-selected' : ''}`}
                  onClick={() =>
                    setProgramFilter((prev) => (prev === pc.key ? 'ALL' : pc.key))
                  }
                >
                  <span className="linkage-prog-box-icon">
                    <IconComp size={18} />
                  </span>
                  <span className="linkage-prog-box-name">{pc.label}</span>
                  <strong className="linkage-prog-box-count">
                    {summaryStats.programCounts[pc.key] ?? 0}
                    <small>건</small>
                  </strong>
                </button>
              );
            })}
          </div>
        </div>
      </div>

      {/* 참여자 관리와 동일한 열별 필터 바 (기수, 유형, 사후연계 프로그램, 서류제출상태, 완료 여부) */}
      <div className="crm-filter-bar">
        <div className="search">
          <Search size={17} />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="이름, 기수, 유형, 프로그램, 특이사항 검색..."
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
          aria-label="사후연계 프로그램 필터"
          value={programFilter}
          onChange={(e) => setProgramFilter(e.target.value)}
        >
          <option value="ALL">사후연계 프로그램 전체</option>
          {filterOptions.programs.map((prog) => (
            <option key={prog} value={prog}>
              {prog}
            </option>
          ))}
        </select>

        <select
          className="crm-filter-select"
          aria-label="서류 제출 상태 필터"
          value={docStatusFilter}
          onChange={(e) => setDocStatusFilter(e.target.value)}
        >
          <option value="ALL">서류 제출 상태 전체</option>
          {LINKAGE_DOC_STATUSES.map((st) => (
            <option key={st} value={st}>
              {st}
            </option>
          ))}
        </select>

        <select
          className="crm-filter-select"
          aria-label="완료 여부 필터"
          value={completedFilter}
          onChange={(e) => setCompletedFilter(e.target.value)}
        >
          <option value="ALL">완료 여부 전체</option>
          <option value="DONE">완료</option>
          <option value="UNDONE">미완료</option>
        </select>

        {hasActiveFilter && (
          <button type="button" className="text-button" onClick={resetFilters}>
            필터 초기화
          </button>
        )}

        <span className="count" style={{ marginLeft: 'auto', fontSize: '14.5px' }}>
          총 <b>{filteredRows.length}</b>건
        </span>
      </div>

      {/* 열 일괄 정렬 바 */}
      {batchSortOpen && (
        <PriorityBatchSortBar
          columns={[
            { key: 'name', label: '이름', type: 'default' },
            { key: 'cohort', label: '기수', type: 'default' },
            { key: 'program_type', label: '유형', type: 'program_type' },
            { key: 'program', label: '사후연계 프로그램', type: 'default' },
            { key: 'doc_status', label: '서류 제출 상태', type: 'default' },
            { key: 'completed', label: '완료', type: 'completed' }
          ]}
          rules={batchRules}
          active={batchSortActive}
          onChange={onApplyBatchRules}
          onReset={onResetBatchRules}
        />
      )}

      {/* 하단 사후연계 데이터베이스 표 (화면 내 컴팩트 높이 + 순번 페이지네이션) */}
      <div className="linkage-db-container">
        <DataTable
          page="consultations"
          rows={paginatedRows}
          allParticipants={allParticipants}
          cohortOptions={cohortOptions}
          participantName={participantName}
          getParticipantType={getParticipantType}
          onEdit={onEdit}
          onDelete={onDelete}
          selectMode={true}
          selectedIds={selectedIds}
          onToggleSelectId={onToggleSelectId}
          onToggleSelectAllRows={onToggleSelectAllRows}
          linkageSort={linkageSort}
          onSortLinkage={onSortLinkage}
          onUpdateLinkageInline={onUpdateLinkageInline}
          onToggleLinkageCompleted={onToggleLinkageCompleted}
          onChangeLinkageDocStatus={onChangeLinkageDocStatus}
        />

        <div className="pm-table-footer linkage-table-footer">
          <span>
            총 <b>{filteredRows.length}</b>명 중{' '}
            <b>
              {filteredRows.length === 0
                ? 0
                : (safeCurrentPage - 1) * PAGE_SIZE + 1}
              ~{Math.min(safeCurrentPage * PAGE_SIZE, filteredRows.length)}
            </b>
            번 표시
          </span>

          <div className="pm-pagination" role="navigation" aria-label="사후연계 목록 페이지 이동">
            <button
              type="button"
              className="pm-page-btn"
              disabled={safeCurrentPage <= 1}
              onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
              aria-label="이전 페이지"
            >
              <ChevronLeft size={15} />
            </button>

            {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pageNum) => (
              <button
                key={pageNum}
                type="button"
                className={`pm-page-btn ${safeCurrentPage === pageNum ? 'active' : ''}`}
                onClick={() => setCurrentPage(pageNum)}
              >
                {pageNum}
              </button>
            ))}

            <button
              type="button"
              className="pm-page-btn"
              disabled={safeCurrentPage >= totalPages}
              onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
              aria-label="다음 페이지"
            >
              <ChevronRight size={15} />
            </button>
          </div>
        </div>
      </div>
    </>
  );
}

function PatchNotesBadge({ siteConfig, onSaveSettings }) {
  const storageKey = 'cheongdoji_patch_notes_v1';

  const savedSections = useMemo(() => {
    const cfgList = siteConfig?.dashboard_config?.patch_notes;
    if (Array.isArray(cfgList) && cfgList.length > 0) return cfgList;
    try {
      const raw = localStorage.getItem(storageKey);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed) && parsed.length > 0) return parsed;
      }
    } catch (_) {}
    return [
      {
        id: 'patch_init_1',
        version: 'v1.0',
        date: today,
        content: '청도지 WORKSPACE 주요 기능이 업데이트되었습니다.'
      }
    ];
  }, [siteConfig?.dashboard_config?.patch_notes]);

  const [sections, setSections] = useState(savedSections);
  const [draftSections, setDraftSections] = useState(savedSections);
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState(false);
  const closeTimerRef = useRef(null);

  const clearCloseTimer = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const handleMouseEnter = () => {
    clearCloseTimer();
    setOpen(true);
  };

  const handleMouseLeave = () => {
    if (editing) return;
    clearCloseTimer();
    closeTimerRef.current = setTimeout(() => {
      setOpen(false);
    }, 220);
  };

  useEffect(() => () => clearCloseTimer(), []);

  useEffect(() => {
    setSections(savedSections);
    if (!editing) {
      setDraftSections(savedSections);
    }
  }, [savedSections, editing]);

  const persistSections = async (nextList) => {
    const cleaned = nextList.map((item, idx) => ({
      id: item.id || `patch_${Date.now()}_${idx}`,
      version: String(item.version || '').trim() || `v1.${nextList.length - idx}`,
      date: String(item.date || '').trim() || today,
      content: String(item.content || '').trim()
    }));

    setSections(cleaned);
    setDraftSections(cleaned);

    try {
      localStorage.setItem(storageKey, JSON.stringify(cleaned));
    } catch (_) {}

    if (onSaveSettings && siteConfig) {
      await onSaveSettings({
        ...siteConfig,
        dashboard_config: {
          ...(siteConfig.dashboard_config || {}),
          patch_notes: cleaned
        }
      });
    }
  };

  // 새 패치노트 섹션을 맨 위에 쌓는 핸들러
  const handleAddSection = () => {
    const newSection = {
      id: `patch_${Date.now()}`,
      version: '',
      date: today,
      content: ''
    };
    const next = [newSection, ...(editing ? draftSections : sections)];
    setDraftSections(next);
    setEditing(true);
  };

  const handleFieldChange = (id, field, value) => {
    setDraftSections((prev) =>
      prev.map((sec) => (sec.id === id ? { ...sec, [field]: value } : sec))
    );
  };

  const handleDeleteSection = (id) => {
    setDraftSections((prev) => prev.filter((sec) => sec.id !== id));
  };

  const handleSave = async (e) => {
    e?.preventDefault?.();
    e?.stopPropagation?.();
    await persistSections(draftSections);
    setEditing(false);
  };

  return (
    <div
      style={{ position: 'relative', display: 'inline-flex', alignItems: 'center' }}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={(e) => e.stopPropagation()}
    >
      <button
        type="button"
        onClick={() => {
          clearCloseTimer();
          setOpen((prev) => !prev);
        }}
        style={{
          display: 'inline-flex',
          alignItems: 'center',
          gap: '5px',
          padding: '5px 11px',
          borderRadius: '999px',
          border: '1px solid #cbd5e1',
          backgroundColor: open ? '#eff6ff' : '#f8fafc',
          color: open ? '#1d4ed8' : '#334155',
          fontSize: '12.5px',
          fontWeight: 700,
          cursor: 'pointer',
          lineHeight: 1.2
        }}
      >
        <Sparkles size={13} />
        <span>패치노트</span>
      </button>

      {open && (
        <div
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          style={{
            position: 'absolute',
            top: '100%',
            right: 0,
            paddingTop: '8px',
            zIndex: 100
          }}
        >
          <div
            style={{
              width: '400px',
              maxWidth: '90vw',
              maxHeight: '72vh',
              display: 'flex',
              flexDirection: 'column',
              backgroundColor: '#ffffff',
              border: '1px solid #cbd5e1',
              borderRadius: '12px',
              boxShadow: '0 12px 28px rgba(15, 23, 42, 0.16)',
              padding: '14px 16px',
              textAlign: 'left'
            }}
          >
            {/* 헤더 영역 */}
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                paddingBottom: '8px',
                marginBottom: '10px',
                borderBottom: '1px solid #e2e8f0',
                gap: '8px'
              }}
            >
              <strong style={{ fontSize: '13.5px', color: '#0f172a' }}>
                업데이트 패치노트 ({sections.length})
              </strong>
              <div style={{ display: 'flex', alignItems: 'center', gap: '5px' }}>
                <button
                  type="button"
                  onClick={handleAddSection}
                  style={{
                    border: '1px solid #93c5fd',
                    background: '#eff6ff',
                    color: '#1d4ed8',
                    borderRadius: '6px',
                    padding: '3px 8px',
                    fontSize: '11.5px',
                    fontWeight: 700,
                    cursor: 'pointer',
                    display: 'inline-flex',
                    alignItems: 'center',
                    gap: '3px'
                  }}
                >
                  <Plus size={12} /> 패치노트 추가
                </button>
                {!editing && (
                  <button
                    type="button"
                    onClick={() => {
                      clearCloseTimer();
                      setDraftSections(sections);
                      setEditing(true);
                    }}
                    style={{
                      border: '1px solid #cbd5e1',
                      background: '#f8fafc',
                      color: '#334155',
                      borderRadius: '6px',
                      padding: '3px 8px',
                      fontSize: '11.5px',
                      fontWeight: 600,
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '3px'
                    }}
                  >
                    <Pencil size={11} /> 수정
                  </button>
                )}
                <button
                  type="button"
                  aria-label="패치노트 닫기"
                  onClick={() => {
                    clearCloseTimer();
                    setEditing(false);
                    setOpen(false);
                  }}
                  style={{
                    border: 'none',
                    background: 'transparent',
                    color: '#64748b',
                    cursor: 'pointer',
                    padding: '2px',
                    display: 'inline-flex',
                    alignItems: 'center'
                  }}
                >
                  <X size={15} />
                </button>
              </div>
            </div>

            {/* 섹션 목록 본문 (쌓이는 구조, 스크롤 지원) */}
            <div
              style={{
                overflowY: 'auto',
                display: 'flex',
                flexDirection: 'column',
                gap: '10px',
                paddingRight: '2px'
              }}
            >
              {(editing ? draftSections : sections).map((sec, idx) => (
                <div
                  key={sec.id || idx}
                  style={{
                    border: '1px solid #e2e8f0',
                    borderRadius: '9px',
                    padding: '10px 12px',
                    backgroundColor: idx === 0 ? '#f8fafc' : '#ffffff'
                  }}
                >
                  {editing ? (
                    <div style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                      <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                        <input
                          type="text"
                          placeholder="버전/제목 (예: v1.2)"
                          value={sec.version || ''}
                          onChange={(e) => handleFieldChange(sec.id, 'version', e.target.value)}
                          style={{
                            flex: 1,
                            fontSize: '12px',
                            fontWeight: 700,
                            padding: '4px 8px',
                            borderRadius: '6px',
                            border: '1px solid #cbd5e1'
                          }}
                        />
                        <input
                          type="date"
                          value={sec.date || ''}
                          onChange={(e) => handleFieldChange(sec.id, 'date', e.target.value)}
                          style={{
                            fontSize: '12px',
                            padding: '4px 6px',
                            borderRadius: '6px',
                            border: '1px solid #cbd5e1'
                          }}
                        />
                        <button
                          type="button"
                          onClick={() => handleDeleteSection(sec.id)}
                          title="이 패치노트 삭제"
                          style={{
                            border: 'none',
                            background: 'transparent',
                            color: '#dc2626',
                            cursor: 'pointer',
                            padding: '3px',
                            display: 'inline-flex'
                          }}
                        >
                          <Trash2 size={14} />
                        </button>
                      </div>
                      <textarea
                        rows={3}
                        placeholder="업데이트 내용을 입력하세요..."
                        value={sec.content || ''}
                        onChange={(e) => handleFieldChange(sec.id, 'content', e.target.value)}
                        style={{
                          width: '100%',
                          fontSize: '12.5px',
                          lineHeight: 1.5,
                          padding: '7px 8px',
                          borderRadius: '6px',
                          border: '1px solid #3b82f6',
                          resize: 'vertical',
                          boxSizing: 'border-box'
                        }}
                      />
                    </div>
                  ) : (
                    <div>
                      <div
                        style={{
                          display: 'flex',
                          alignItems: 'center',
                          justifyContent: 'space-between',
                          marginBottom: '5px',
                          gap: '8px'
                        }}
                      >
                        <span
                          style={{
                            fontSize: '12px',
                            fontWeight: 800,
                            color: '#1e40af',
                            backgroundColor: '#dbeafe',
                            padding: '2px 8px',
                            borderRadius: '999px'
                          }}
                        >
                          {sec.version || '업데이트'}
                        </span>
                        <span style={{ fontSize: '11.5px', color: '#64748b' }}>{sec.date}</span>
                      </div>
                      <p
                        style={{
                          margin: 0,
                          fontSize: '12.5px',
                          lineHeight: 1.55,
                          color: '#334155',
                          whiteSpace: 'pre-line'
                        }}
                      >
                        {sec.content || '내용 없음'}
                      </p>
                    </div>
                  )}
                </div>
              ))}
            </div>

            {editing && (
              <div
                style={{
                  display: 'flex',
                  justifyContent: 'flex-end',
                  gap: '6px',
                  marginTop: '10px',
                  paddingTop: '8px',
                  borderTop: '1px solid #e2e8f0'
                }}
              >
                <button
                  type="button"
                  onClick={() => {
                    setDraftSections(sections);
                    setEditing(false);
                  }}
                  style={{
                    padding: '4px 10px',
                    fontSize: '12px',
                    borderRadius: '6px',
                    border: '1px solid #cbd5e1',
                    background: '#ffffff',
                    color: '#475569',
                    cursor: 'pointer'
                  }}
                >
                  취소
                </button>
                <button
                  type="button"
                  onClick={handleSave}
                  style={{
                    padding: '4px 12px',
                    fontSize: '12px',
                    borderRadius: '6px',
                    border: 'none',
                    background: '#2563eb',
                    color: '#ffffff',
                    fontWeight: 600,
                    cursor: 'pointer'
                  }}
                >
                  저장
                </button>
              </div>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function PageHelpBadge({
  helpKey = 'default',
  title = '도움말',
  defaultText = '',
  siteConfig,
  onSaveSettings,
  align = 'left',
  buttonSize = 22
}) {
  const storageKey = `page_help_text_${helpKey}_v1`;
  const configMap = siteConfig?.dashboard_config?.page_helps || {};

  const savedText = useMemo(() => {
    if (typeof configMap[helpKey] === 'string' && configMap[helpKey].trim()) {
      return configMap[helpKey];
    }
    if (helpKey === 'participants') {
      const legacyCfg = siteConfig?.dashboard_config?.pm_help_text;
      if (typeof legacyCfg === 'string' && legacyCfg.trim()) return legacyCfg;
      try {
        const legacyLocal = localStorage.getItem('pm_help_text_v1');
        if (typeof legacyLocal === 'string' && legacyLocal.trim()) return legacyLocal;
      } catch (_) {}
    }
    try {
      const raw = localStorage.getItem(storageKey);
      if (typeof raw === 'string' && raw.trim()) return raw;
    } catch (_) {}
    return defaultText;
  }, [configMap, helpKey, siteConfig?.dashboard_config?.pm_help_text, storageKey, defaultText]);

  const [helpText, setHelpText] = useState(savedText);
  const [helpDraft, setHelpDraft] = useState(savedText);
  const [helpOpen, setHelpOpen] = useState(false);
  const [helpEditing, setHelpEditing] = useState(false);
  const closeTimerRef = useRef(null);

  const clearCloseTimer = () => {
    if (closeTimerRef.current) {
      clearTimeout(closeTimerRef.current);
      closeTimerRef.current = null;
    }
  };

  const handleMouseEnter = () => {
    clearCloseTimer();
    setHelpOpen(true);
  };

  const handleMouseLeave = () => {
    if (helpEditing) return;
    clearCloseTimer();
    closeTimerRef.current = setTimeout(() => {
      setHelpOpen(false);
    }, 220);
  };

  useEffect(() => {
    return () => clearCloseTimer();
  }, []);

  useEffect(() => {
    setHelpText(savedText);
    if (!helpEditing) {
      setHelpDraft(savedText);
    }
  }, [savedText, helpEditing]);

  const handleSave = (e) => {
    e?.preventDefault?.();
    e?.stopPropagation?.();
    const cleaned = String(helpDraft || '').trim() || defaultText;
    setHelpText(cleaned);
    setHelpDraft(cleaned);
    setHelpEditing(false);
    try {
      localStorage.setItem(storageKey, cleaned);
      if (helpKey === 'participants') {
        localStorage.setItem('pm_help_text_v1', cleaned);
      }
    } catch (_) {}
    if (onSaveSettings && siteConfig) {
      const nextDashboardConfig = {
        ...(siteConfig.dashboard_config || {}),
        page_helps: {
          ...((siteConfig.dashboard_config && siteConfig.dashboard_config.page_helps) || {}),
          [helpKey]: cleaned
        }
      };
      if (helpKey === 'participants') {
        nextDashboardConfig.pm_help_text = cleaned;
      }
      onSaveSettings({
        ...siteConfig,
        dashboard_config: nextDashboardConfig
      });
    }
  };

  const popoverWrapperStyle =
    align === 'right'
      ? { top: '100%', right: 0, left: 'auto', paddingTop: '8px' }
      : { top: '100%', left: 0, right: 'auto', paddingTop: '8px' };

  return (
    <div
      style={{ position: 'relative', display: 'inline-flex', alignItems: 'center', flexShrink: 0 }}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      onClick={(e) => e.stopPropagation()}
    >
      <button
        type="button"
        aria-label={`${title} 도움말`}
        onClick={() => {
          clearCloseTimer();
          setHelpOpen((prev) => !prev);
        }}
        style={{
          width: `${buttonSize}px`,
          height: `${buttonSize}px`,
          borderRadius: '50%',
          border: '1px solid #94a3b8',
          backgroundColor: helpOpen ? '#e0e7ff' : '#f8fafc',
          color: '#334155',
          fontSize: `${Math.max(11, Math.round(buttonSize * 0.56))}px`,
          fontWeight: 700,
          display: 'inline-flex',
          alignItems: 'center',
          justifyContent: 'center',
          cursor: 'pointer',
          padding: 0,
          lineHeight: 1,
          flexShrink: 0
        }}
      >
        ?
      </button>

      {helpOpen && (
        <div
          onMouseEnter={handleMouseEnter}
          onMouseLeave={handleMouseLeave}
          style={{
            position: 'absolute',
            ...popoverWrapperStyle,
            zIndex: 90
          }}
        >
          <div
            style={{
              width: '360px',
              maxWidth: '85vw',
              backgroundColor: '#ffffff',
              border: '1px solid #cbd5e1',
              borderRadius: '10px',
              boxShadow: '0 10px 25px rgba(15, 23, 42, 0.14)',
              padding: '12px 14px',
              textAlign: 'left',
              fontWeight: 'normal'
            }}
          >
            <div
              style={{
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'space-between',
                marginBottom: '6px',
                gap: '8px'
              }}
            >
              <strong style={{ fontSize: '13px', color: '#0f172a' }}>{title} 도움말</strong>
              <div style={{ display: 'flex', alignItems: 'center', gap: '4px' }}>
                {!helpEditing && (
                  <button
                    type="button"
                    onClick={(e) => {
                      e.stopPropagation();
                      clearCloseTimer();
                      setHelpDraft(helpText);
                      setHelpEditing(true);
                    }}
                    style={{
                      border: '1px solid #cbd5e1',
                      background: '#f8fafc',
                      color: '#334155',
                      borderRadius: '6px',
                      padding: '2px 7px',
                      fontSize: '11.5px',
                      fontWeight: 600,
                      cursor: 'pointer',
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '3px'
                    }}
                  >
                    <Pencil size={11} /> 수정
                  </button>
                )}
                <button
                  type="button"
                  aria-label={`${title} 도움말 닫기`}
                  onClick={(e) => {
                    e.stopPropagation();
                    clearCloseTimer();
                    setHelpEditing(false);
                    setHelpOpen(false);
                  }}
                  style={{
                    border: 'none',
                    background: 'transparent',
                    color: '#64748b',
                    cursor: 'pointer',
                    padding: '2px',
                    display: 'inline-flex',
                    alignItems: 'center'
                  }}
                >
                  <X size={14} />
                </button>
              </div>
            </div>

            {helpEditing ? (
              <div>
                <textarea
                  rows={4}
                  value={helpDraft}
                  onChange={(e) => setHelpDraft(e.target.value)}
                  style={{
                    width: '100%',
                    fontSize: '12.5px',
                    lineHeight: 1.5,
                    padding: '8px',
                    borderRadius: '8px',
                    border: '1px solid #3b82f6',
                    resize: 'vertical',
                    boxSizing: 'border-box'
                  }}
                />
                <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '6px', marginTop: '8px' }}>
                  <button
                    type="button"
                    onClick={() => {
                      setHelpDraft(helpText);
                      setHelpEditing(false);
                    }}
                    style={{
                      padding: '4px 9px',
                      fontSize: '12px',
                      borderRadius: '6px',
                      border: '1px solid #cbd5e1',
                      background: '#ffffff',
                      color: '#475569',
                      cursor: 'pointer'
                    }}
                  >
                    취소
                  </button>
                  <button
                    type="button"
                    onClick={handleSave}
                    style={{
                      padding: '4px 10px',
                      fontSize: '12px',
                      borderRadius: '6px',
                      border: 'none',
                      background: '#2563eb',
                      color: '#ffffff',
                      fontWeight: 600,
                      cursor: 'pointer'
                    }}
                  >
                    저장
                  </button>
                </div>
              </div>
            ) : (
              <p
                style={{
                  margin: 0,
                  fontSize: '12.5px',
                  lineHeight: 1.55,
                  color: '#334155',
                  whiteSpace: 'pre-line'
                }}
              >
                {helpText}
              </p>
            )}
          </div>
        </div>
      )}
    </div>
  );
}

function ParticipantManagementSection({
  pageTitle,
  participants = [],
  consultations = [],
  cohortOptions = [],
  currentUserName = '담당자',
  currentUserId = null,
  siteConfig,
  onSaveSettings,
  batchSortOpen = false,
  onToggleBatchSort,
  batchRules = [{ key: 'name', direction: 'asc' }],
  batchSortActive = false,
  onApplyBatchRules,
  onResetBatchRules,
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

  // 좌측 표 페이지네이션 (우측 상세정보 칸 세로 길이에 맞춘 고정 높이/행 수)
  const [currentPage, setCurrentPage] = useState(1);
  const ITEMS_PER_PAGE = 8;

  const [selectedId, setSelectedId] = useState(() => participants[0]?.id || null);
  const [detailTab, setDetailTab] = useState('basic');

  // 참여자 관리 도움말 툴팁 및 실시간 수정 상태 (localStorage + siteConfig 연동)
  const defaultPmHelpText =
    '참여자 명단 행을 클릭하거나 [보기]를 눌러 우측 상세 패널에서 기본정보·연계 이력·밀착상담·특이사항을 확인할 수 있습니다. 상단 필터와 열 일괄 정렬로 기수·유형·연도·초기상담일 기준 조회가 가능하며, [참여자 등록]으로 새 참여자를 추가할 수 있습니다.';
  const savedPmHelpText = useMemo(() => {
    const cfgHelp = siteConfig?.dashboard_config?.pm_help_text;
    if (typeof cfgHelp === 'string' && cfgHelp.trim()) return cfgHelp;
    try {
      const raw = localStorage.getItem('pm_help_text_v1');
      if (typeof raw === 'string' && raw.trim()) return raw;
    } catch (_) {}
    return defaultPmHelpText;
  }, [siteConfig?.dashboard_config?.pm_help_text]);

  const [pmHelpText, setPmHelpText] = useState(savedPmHelpText);
  const [pmHelpDraft, setPmHelpDraft] = useState(savedPmHelpText);
  const [pmHelpOpen, setPmHelpOpen] = useState(false);
  const [pmHelpEditing, setPmHelpEditing] = useState(false);

  useEffect(() => {
    setPmHelpText(savedPmHelpText);
    if (!pmHelpEditing) {
      setPmHelpDraft(savedPmHelpText);
    }
  }, [savedPmHelpText, pmHelpEditing]);

  const handleSavePmHelp = (e) => {
    e?.preventDefault?.();
    const cleaned = String(pmHelpDraft || '').trim() || defaultPmHelpText;
    setPmHelpText(cleaned);
    setPmHelpDraft(cleaned);
    setPmHelpEditing(false);
    try {
      localStorage.setItem('pm_help_text_v1', cleaned);
    } catch (_) {}
    if (onSaveSettings && siteConfig) {
      onSaveSettings({
        ...siteConfig,
        dashboard_config: {
          ...(siteConfig.dashboard_config || {}),
          pm_help_text: cleaned
        }
      });
    }
  };

  // 밀착상담 이력 전체 펼치기/닫기(토글) 상태
  const [counselingHistoryOpen, setCounselingHistoryOpen] = useState(true);

  const classCardRowId = currentUserId ? `user_class_card_${currentUserId}` : null;
  const classCardLocalKey = currentUserId
    ? `pm_class_card_meta_${currentUserId}`
    : 'pm_class_card_meta_guest';

  const [classCardTitle, setClassCardTitle] = useState('반 이름 입력');
  const [classCardCohorts, setClassCardCohorts] = useState('');
  const [classEditModalOpen, setClassEditModalOpen] = useState(false);

  // 계정별 반 카드 정보 불러오기 (로컬 즉시 반영 + Supabase 계정 전용 행 동기화)
  useEffect(() => {
    let active = true;

    const loadClassCardMeta = async () => {
      // 1) localStorage 우선 로드
      try {
        const raw = localStorage.getItem(classCardLocalKey);
        if (raw) {
          const parsed = JSON.parse(raw);
          if (active) {
            setClassCardTitle(parsed.title || '반 이름 입력');
            setClassCardCohorts(parsed.cohortsText || '');
          }
        } else if (active) {
          setClassCardTitle('반 이름 입력');
          setClassCardCohorts('');
        }
      } catch (_) {}

      // 2) Supabase 계정 전용 행 조회
      if (!supabase || !classCardRowId) return;
      const { data, error: fetchErr } = await supabase
        .from('site_settings')
        .select('dashboard_config')
        .eq('id', classCardRowId)
        .maybeSingle();

      if (!active) return;
      if (!fetchErr && data?.dashboard_config) {
        const serverTitle = data.dashboard_config.title || '반 이름 입력';
        const serverCohorts = data.dashboard_config.cohortsText || '';
        setClassCardTitle(serverTitle);
        setClassCardCohorts(serverCohorts);
        try {
          localStorage.setItem(
            classCardLocalKey,
            JSON.stringify({ title: serverTitle, cohortsText: serverCohorts })
          );
        } catch (_) {}
      }
    };

    loadClassCardMeta();
    return () => {
      active = false;
    };
  }, [currentUserId, classCardRowId, classCardLocalKey]);

  const persistClassCardMeta = async (nextTitle, nextCohorts) => {
    const cleanTitle = String(nextTitle || '').trim() || '반 이름 입력';
    const cleanCohorts = String(nextCohorts ?? '').trim();

    setClassCardTitle(cleanTitle);
    setClassCardCohorts(cleanCohorts);

    try {
      localStorage.setItem(
        classCardLocalKey,
        JSON.stringify({ title: cleanTitle, cohortsText: cleanCohorts })
      );
    } catch (_) {}

    if (supabase && classCardRowId) {
      const { error: upsertErr } = await supabase.from('site_settings').upsert(
        {
          id: classCardRowId,
          dashboard_config: {
            owner_user_id: currentUserId,
            title: cleanTitle,
            cohortsText: cleanCohorts
          },
          updated_at: new Date().toISOString()
        },
        { onConflict: 'id' }
      );
      if (upsertErr) {
        console.error('반 카드 저장 실패:', upsertErr.message);
      }
    }
  };

  // 밀착상담 이력 입력 폼 상태
  const [newCounselDate, setNewCounselDate] = useState(today);
  const [newCounselManager, setNewCounselManager] = useState(currentUserName || '');
  const [newCounselContent, setNewCounselContent] = useState('');

  // 우측 상세정보 특이사항 직접 입력/수정 상태
  const [directNoteDraft, setDirectNoteDraft] = useState('');
  const [savingDirectNote, setSavingDirectNote] = useState(false);
  const [directNoteSavedMsg, setDirectNoteSavedMsg] = useState('');

  useEffect(() => {
    setNewCounselManager(currentUserName || '');
  }, [currentUserName]);

  useEffect(() => {
    if (!participants.length) {
      setSelectedId(null);
      return;
    }
    if (selectedId && !participants.some((p) => p.id === selectedId)) {
      setSelectedId(participants[0]?.id || null);
    }
  }, [participants, selectedId]);

  const formatYMD = (rawDate) => {
    const norm = normalizeDateInput(rawDate);
    if (!norm) return '-';
    const [y, m, d] = norm.split('-');
    return `${y}/${m}/${d}`;
  };

  const getFirstConsultDateRaw = (p) => {
    const meta = parseParticipantMeta(p);
    if (meta.first_consult_date) return meta.first_consult_date;
    if (p?.created_at) return normalizeDateInput(String(p.created_at).slice(0, 10));
    return '';
  };

  const getCompletionDateRaw = (p) => {
    const meta = parseParticipantMeta(p);
    return meta.completion_date || '';
  };

  const getCloseCounselingCount = (p) => {
    const meta = parseParticipantMeta(p);
    return (meta.close_counseling_logs || []).length;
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

  // 상단 4칸 KPI 지표 계산
  const kpiMetrics = useMemo(() => {
    const totalCount = participants.length;

    // 수료 완료: 참여 상태가 '수료' 또는 '조기 수료'인 참여자 / 전체 참여자 비율
    const completedCount = participants.filter((p) => {
      const st = normalizeParticipantStatus(p.status);
      return st === '수료' || st === '조기 수료';
    }).length;
    const completionRate = totalCount > 0 ? Math.round((completedCount / totalCount) * 100) : 0;

    // 밀착상담 출석률: 전체 참여횟수 / 총 횟수(장기 20회, 중기 12회, 단기 2회 합산)
    let totalAttendedSessions = 0;
    let totalTargetSessions = 0;
    participants.forEach((p) => {
      const meta = parseParticipantMeta(p);
      const attended = (meta.close_counseling_logs || []).length;
      const maxSessions = CLOSE_COUNSELING_MAX_BY_TYPE[meta.program_type] || 2;
      totalAttendedSessions += attended;
      totalTargetSessions += maxSessions;
    });
    const closeCounselRate =
      totalTargetSessions > 0 ? Math.round((totalAttendedSessions / totalTargetSessions) * 100) : 0;

    return {
      totalCount,
      completedCount,
      completionRate,
      totalAttendedSessions,
      totalTargetSessions,
      closeCounselRate
    };
  }, [participants]);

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
          .map((p) => getFirstConsultDateRaw(p))
          .filter(Boolean)
      )
    ).sort((a, b) => b.localeCompare(a));

    return { cohorts, types, years, firstDates };
  }, [participants, cohortOptions]);



  const filteredParticipants = useMemo(() => {
    const searched = participants.filter((p) => {
      const meta = parseParticipantMeta(p);
      const fDateRaw = getFirstConsultDateRaw(p);
      const cDateRaw = getCompletionDateRaw(p);
      const phone = getPhone(p);

      const q = searchQuery.trim().toLowerCase();
      const matchSearch =
        !q ||
        [
          p.name,
          p.cohort,
          meta.program_type,
          meta.year,
          fDateRaw,
          formatYMD(fDateRaw),
          cDateRaw,
          formatYMD(cDateRaw),
          meta.note,
          phone
        ]
          .filter(Boolean)
          .some((v) => String(v).toLowerCase().includes(q));

      const matchCohort = cohortFilter === 'ALL' || String(p.cohort || '') === cohortFilter;
      const matchType = typeFilter === 'ALL' || meta.program_type === typeFilter;
      const matchYear = yearFilter === 'ALL' || meta.year === yearFilter;
      const matchFirstDate = firstDateFilter === 'ALL' || fDateRaw === firstDateFilter;

      return matchSearch && matchCohort && matchType && matchYear && matchFirstDate;
    });

    if (batchSortActive && batchRules.length > 0) {
      return [...searched].sort((a, b) => {
        for (const rule of batchRules) {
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
          } else if (colKey === 'first_consult_date') {
            diff = String(getFirstConsultDateRaw(a) || '').localeCompare(
              String(getFirstConsultDateRaw(b) || '')
            );
            if (mode === 'desc') diff = -diff;
          } else if (colKey === 'completion_date') {
            diff = String(getCompletionDateRaw(a) || '').localeCompare(
              String(getCompletionDateRaw(b) || '')
            );
            if (mode === 'desc') diff = -diff;
          } else if (colKey === 'close_counsel_count') {
            diff = getCloseCounselingCount(a) - getCloseCounselingCount(b);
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

    return searched;
  }, [
    participants,
    searchQuery,
    cohortFilter,
    typeFilter,
    yearFilter,
    firstDateFilter,
    batchSortActive,
    batchRules
  ]);

  // 필터/검색/정렬 변경 시 1페이지로 초기화
  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, cohortFilter, typeFilter, yearFilter, firstDateFilter, batchSortActive, batchRules]);

  const totalPages = Math.max(1, Math.ceil(filteredParticipants.length / ITEMS_PER_PAGE));
  const safeCurrentPage = Math.min(currentPage, totalPages);

  useEffect(() => {
    if (currentPage > totalPages) {
      setCurrentPage(totalPages);
    }
  }, [currentPage, totalPages]);

  const paginatedParticipants = useMemo(() => {
    const startIdx = (safeCurrentPage - 1) * ITEMS_PER_PAGE;
    return filteredParticipants.slice(startIdx, startIdx + ITEMS_PER_PAGE);
  }, [filteredParticipants, safeCurrentPage]);

  const selectedParticipant = useMemo(() => {
    if (!selectedId) return null;
    return participants.find((p) => p.id === selectedId) || null;
  }, [participants, selectedId]);

  useEffect(() => {
    if (!selectedParticipant) {
      setDirectNoteDraft('');
      setDirectNoteSavedMsg('');
      return;
    }
    setDirectNoteDraft(parseParticipantMeta(selectedParticipant).note || '');
    setDirectNoteSavedMsg('');
  }, [selectedParticipant?.id, selectedParticipant?.memo]);

  const selectedParticipantLinkageLogs = useMemo(() => {
    if (!selectedParticipant) return [];
    return (consultations || []).filter((c) => {
      if (c.participant_id && c.participant_id === selectedParticipant.id) return true;
      const meta = parseLinkageMeta(c);
      return (
        String(meta.participant_name || '').trim() === String(selectedParticipant.name || '').trim()
      );
    });
  }, [consultations, selectedParticipant]);

  const selectedCloseCounselingLogs = useMemo(() => {
    if (!selectedParticipant) return [];
    return parseParticipantMeta(selectedParticipant).close_counseling_logs || [];
  }, [selectedParticipant]);

  const handleAddCloseCounseling = async (e) => {
    e.preventDefault();
    if (!selectedParticipant) return;
    const trimmedContent = newCounselContent.trim();

    const currentMeta = parseParticipantMeta(selectedParticipant);
    const nextLogs = [
      {
        id: `cc_${Date.now()}`,
        date: normalizeDateInput(newCounselDate) || today,
        content: trimmedContent || '밀착상담 진행',
        manager: String(newCounselManager || currentUserName || '담당자').trim()
      },
      ...(currentMeta.close_counseling_logs || [])
    ];

    await onUpdateInline?.(selectedParticipant, {
      close_counseling_logs: nextLogs
    });
    setNewCounselContent('');
    setNewCounselDate(today);
  };

  const handleDeleteCloseCounseling = async (logId) => {
    if (!selectedParticipant) return;
    const currentMeta = parseParticipantMeta(selectedParticipant);
    const nextLogs = (currentMeta.close_counseling_logs || []).filter((item) => item.id !== logId);
    await onUpdateInline?.(selectedParticipant, {
      close_counseling_logs: nextLogs
    });
  };

  const handleSaveDirectNote = async (e) => {
    if (e) e.preventDefault();
    if (!selectedParticipant) return;
    setSavingDirectNote(true);
    setDirectNoteSavedMsg('');
    try {
      await onUpdateInline?.(selectedParticipant, {
        memo: directNoteDraft
      });
      setDirectNoteSavedMsg('특이사항이 저장되었습니다.');
    } finally {
      setSavingDirectNote(false);
    }
  };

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
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
            <h1 style={{ margin: 0 }}>{pageTitle}</h1>
            <PageHelpBadge
              helpKey="participants"
              title="참여자 관리"
              defaultText="참여자 명단 행을 클릭하거나 [보기]를 눌러 우측 상세 패널에서 기본정보·연계 이력·밀착상담·특이사항을 확인할 수 있습니다. 상단 필터와 열 일괄 정렬로 기수·유형·연도·초기상담일 기준 조회가 가능하며, [참여자 등록]으로 새 참여자를 추가할 수 있습니다."
              siteConfig={siteConfig}
              onSaveSettings={onSaveSettings}
            />
          </div>
          <p className="muted">전체 참여자 현황 및 상세 정보를 통합 관리합니다.</p>
        </div>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
          <button
            type="button"
            className={batchSortOpen ? 'primary' : 'secondary'}
            onClick={() => onToggleBatchSort?.()}
          >
            <ArrowUpDown size={16} /> 열 일괄 정렬
          </button>

          <button type="button" className="primary" onClick={onOpenNew}>
            <Plus size={17} /> 참여자 등록
          </button>

          {selectedIds.length > 0 && (
            <button type="button" className="danger" onClick={onBulkDeleteRows}>
              <Trash2 size={16} /> 선택 {selectedIds.length}건 삭제
            </button>
          )}
        </div>
      </div>

{/* 1. 상단 4칸 KPI 카드 */}
      <div className="pm-kpi-grid">
        <div className="pm-kpi-card tone-wed-pm">
          <div className="pm-kpi-head" style={{ justifyContent: 'space-between', width: '100%' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '10px', minWidth: 0 }}>
              <span className="pm-kpi-icon">
                <Sparkles size={19} />
              </span>
              <h3 className="pm-kpi-title" style={{ wordBreak: 'keep-all' }}>
                {classCardTitle || '반 이름 입력'}
              </h3>
            </div>
            <button
              type="button"
              onClick={() => setClassEditModalOpen(true)}
              style={{
                padding: '3px 9px',
                fontSize: '12px',
                fontWeight: 700,
                borderRadius: '6px',
                border: '1px solid #93c5fd',
                backgroundColor: '#ffffff',
                color: '#1d4ed8',
                cursor: 'pointer',
                flexShrink: 0
              }}
            >
              수정
            </button>
          </div>
          <div className="pm-kpi-body">
            {classCardCohorts ? (
              <strong
                className="pm-kpi-number"
                style={{
                  color: '#1e3a8a',
                  wordBreak: 'keep-all',
                  fontSize: '30px'
                }}
              >
                {classCardCohorts}
                <small style={{ fontSize: '16px', fontWeight: 700, marginLeft: '4px', color: '#1d4ed8' }}>
                  담당
                </small>
              </strong>
            ) : (
              <span className="pm-kpi-placeholder">기수를 입력해 주세요</span>
            )}
          </div>
        </div>

        <div className="pm-kpi-card tone-red">
          <div className="pm-kpi-head">
            <span className="pm-kpi-icon">
              <Users size={19} />
            </span>
            <h3 className="pm-kpi-title">전체 참여자</h3>
          </div>
          <div className="pm-kpi-body">
            <strong className="pm-kpi-number">
              {kpiMetrics.totalCount}
              <small>명</small>
            </strong>
          </div>
        </div>

        <div className="pm-kpi-card tone-green">
          <div className="pm-kpi-head">
            <span className="pm-kpi-icon">
              <CheckCircle2 size={19} />
            </span>
            <h3 className="pm-kpi-title">밀착상담 출석률</h3>
          </div>
          <div className="pm-kpi-body">
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', flexWrap: 'wrap' }}>
              <strong className="pm-kpi-number">
                {kpiMetrics.closeCounselRate}
                <small>%</small>
              </strong>
              <span style={{ fontSize: '14px', fontWeight: 600, color: '#166534' }}>
                ({kpiMetrics.totalAttendedSessions}회 / 총 {kpiMetrics.totalTargetSessions}회)
              </span>
            </div>
          </div>
        </div>

        <div className="pm-kpi-card tone-followup-need">
          <div className="pm-kpi-head">
            <span className="pm-kpi-icon">
              <Award size={19} />
            </span>
            <h3 className="pm-kpi-title">수료 완료</h3>
          </div>
          <div className="pm-kpi-body">
            <div style={{ display: 'flex', alignItems: 'baseline', gap: '8px', flexWrap: 'wrap' }}>
              <strong className="pm-kpi-number">
                {kpiMetrics.completionRate}
                <small>%</small>
              </strong>
              <span style={{ fontSize: '14px', fontWeight: 600, color: '#854D0E' }}>
                ({kpiMetrics.completedCount}명 / {kpiMetrics.totalCount}명)
              </span>
            </div>
          </div>
        </div>
      </div>

      {/* 2. 열별 필터 바 */}
      <div className="crm-filter-bar">
        <div className="search">
          <Search size={17} />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="이름, 기수, 유형, 초기 상담일, 최종 수료일, 연도 검색..."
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
              {y}
            </option>
          ))}
        </select>

        <select
          className="crm-filter-select"
          aria-label="초기 상담일 필터"
          value={firstDateFilter}
          onChange={(e) => setFirstDateFilter(e.target.value)}
        >
          <option value="ALL">초기 상담일 전체</option>
          {filterOptions.firstDates.map((d) => (
            <option key={d} value={d}>
              {formatYMD(d)}
            </option>
          ))}
        </select>

        {hasActiveFilter && (
          <button type="button" className="text-button" onClick={resetFilters}>
            필터 초기화
          </button>
        )}
      </div>

      {/* 열 일괄 정렬 바 ([사후연계]·[사후관리]와 동일 컴포넌트) */}
      {batchSortOpen && (
        <PriorityBatchSortBar
          columns={[
            { key: 'name', label: '이름', type: 'default' },
            { key: 'cohort', label: '기수', type: 'default' },
            { key: 'program_type', label: '유형', type: 'program_type' },
            { key: 'first_consult_date', label: '초기 상담일', type: 'default' },
            { key: 'completion_date', label: '최종 수료일', type: 'default' },
            { key: 'close_counsel_count', label: '밀착상담', type: 'default' },
            { key: 'year', label: '연도', type: 'default' }
          ]}
          rules={batchRules}
          active={batchSortActive}
          onChange={(nextRules) => onApplyBatchRules?.(nextRules)}
          onReset={() => onResetBatchRules?.()}
        />
      )}

      {/* 3. 아래 두 칸 분할: 좌측 테이블(순번/이름/기수/유형/연도/초기 상담일/최종 수료일/밀착상담/상세) + 우측 상세정보 */}
      <div className={`pm-split-workspace ${selectedParticipant ? 'has-inspector' : ''}`}>
        <div className="table-wrap grid-lined-wrap pm-table-box">
          <div className="pm-table-scroll-area">
            <table className="grid-lined-table pm-participants-table" style={{ textAlign: 'center', tableLayout: 'fixed', width: '100%' }}>
              <colgroup>
                <col style={{ width: '36px' }} />
                <col style={{ width: '48px' }} />
                <col style={{ width: '16%' }} />
                <col style={{ width: '8%' }} />
                <col style={{ width: '8%' }} />
                <col style={{ width: '9%' }} />
                <col style={{ width: '13%' }} />
                <col style={{ width: '13%' }} />
                <col style={{ width: '9%' }} />
                <col style={{ width: '64px' }} />
              </colgroup>
              <thead>
                <tr>
                  <th style={{ width: '36px', textAlign: 'center', verticalAlign: 'middle' }}>
                    <input
                      type="checkbox"
                      aria-label="전체 선택"
                      checked={
                        paginatedParticipants.length > 0 &&
                        paginatedParticipants.every((p) => selectedIds.includes(p.id))
                      }
                      onChange={() => onToggleSelectAllRows?.(paginatedParticipants)}
                    />
                  </th>
                  <th style={{ width: '48px', textAlign: 'center', verticalAlign: 'middle' }}>순번</th>
                  <th style={{ textAlign: 'center', verticalAlign: 'middle' }}>이름</th>
                  <th style={{ textAlign: 'center', verticalAlign: 'middle' }}>기수</th>
                  <th style={{ textAlign: 'center', verticalAlign: 'middle' }}>유형</th>
                  <th style={{ textAlign: 'center', verticalAlign: 'middle' }}>연도</th>
                  <th style={{ textAlign: 'center', verticalAlign: 'middle', paddingInline: '4px' }}>초기 상담일</th>
                  <th style={{ textAlign: 'center', verticalAlign: 'middle', paddingInline: '4px' }}>최종 수료일</th>
                  <th style={{ textAlign: 'center', verticalAlign: 'middle' }}>밀착상담</th>
                  <th style={{ textAlign: 'center', verticalAlign: 'middle' }}>상세</th>
                </tr>
              </thead>
              <tbody>
                {paginatedParticipants.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="empty">
                      조건에 일치하는 참여자가 없습니다.
                    </td>
                  </tr>
                ) : (
                  paginatedParticipants.map((p, rowIdx) => {
                    const rowNumber = (safeCurrentPage - 1) * ITEMS_PER_PAGE + rowIdx + 1;
                    const meta = parseParticipantMeta(p);
                    const fDate = formatYMD(getFirstConsultDateRaw(p));
                    const cDate = formatYMD(getCompletionDateRaw(p));
                    const closeCount = getCloseCounselingCount(p);
                    const cohortSt = getCohortStyle(p.cohort);
                    const typeSt = getParticipantTypeStyle(meta.program_type);
                    const yearSt = getParticipantYearStyle(meta.year);
                    const isViewing = selectedParticipant?.id === p.id;
                    const isChecked = selectedIds.includes(p.id);

                    return (
                      <tr
                        key={p.id}
                        className={`clickable-row ${isViewing ? 'active-row' : ''} ${
                          isChecked ? 'selected-row' : ''
                        }`}
                        onClick={() =>
                          setSelectedId((prev) => (prev === p.id ? null : p.id))
                        }
                      >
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
                        <td
                          style={{
                            textAlign: 'center',
                            verticalAlign: 'middle',
                            color: '#64748b',
                            fontWeight: 600,
                            fontVariantNumeric: 'tabular-nums'
                          }}
                        >
                          {rowNumber}
                        </td>
                        <td style={{ textAlign: 'center', verticalAlign: 'middle', paddingInline: '6px' }}>
                          <div className="linkage-name-cell pm-name-hover-item">
                            <span className="linkage-profile-circle" aria-hidden="true">
                              <svg
                                viewBox="0 0 36 36"
                                width="100%"
                                height="100%"
                                fill="none"
                                xmlns="http://www.w3.org/2000/svg"
                              >
                                <rect width="36" height="36" fill="#CBD5E1" />
                                <circle cx="18" cy="13.5" r="6" fill="#FFFFFF" />
                                <path
                                  d="M6.5 33.5C7.8 27.6 12.4 24 18 24C23.6 24 28.2 27.6 29.5 33.5"
                                  fill="#FFFFFF"
                                />
                              </svg>
                            </span>
                            <b className="linkage-name-text">{p.name || '-'}</b>
                          </div>
                        </td>
                        <td style={{ textAlign: 'center', verticalAlign: 'middle' }}>
                          <span
                            className="type-color-badge pm-pill-hover"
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
                            className="type-color-badge pm-pill-hover"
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
                          {meta.year ? (
                            <span
                              className="type-color-badge pm-pill-hover"
                              style={{
                                backgroundColor: yearSt.bg,
                                color: yearSt.text,
                                borderColor: yearSt.border
                              }}
                            >
                              {meta.year}
                            </span>
                          ) : (
                            '-'
                          )}
                        </td>
                        <td style={{ textAlign: 'center', verticalAlign: 'middle', whiteSpace: 'nowrap', paddingInline: '4px', fontSize: '13.5px' }}>
                          {fDate}
                        </td>
                        <td style={{ textAlign: 'center', verticalAlign: 'middle', whiteSpace: 'nowrap', paddingInline: '4px', fontSize: '13.5px' }}>
                          {cDate}
                        </td>
                        <td style={{ textAlign: 'center', verticalAlign: 'middle', whiteSpace: 'nowrap' }}>
                          <b>{closeCount}회</b>
                        </td>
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
          </div>

          <div className="pm-table-footer">
            <span>
              총 <b>{filteredParticipants.length}</b>명 (전체 {participants.length}명)
            </span>

            <div className="pm-pagination" role="navigation" aria-label="참여자 목록 페이지 이동">
              <button
                type="button"
                className="pm-page-btn"
                disabled={safeCurrentPage <= 1}
                onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                aria-label="이전 페이지"
              >
                <ChevronLeft size={15} />
              </button>

              {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pageNum) => (
                <button
                  key={pageNum}
                  type="button"
                  className={`pm-page-btn ${safeCurrentPage === pageNum ? 'active' : ''}`}
                  onClick={() => setCurrentPage(pageNum)}
                >
                  {pageNum}
                </button>
              ))}

              <button
                type="button"
                className="pm-page-btn"
                disabled={safeCurrentPage >= totalPages}
                onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
                aria-label="다음 페이지"
              >
                <ChevronRight size={15} />
              </button>
            </div>
          </div>
        </div>

        {/* 우측 상세정보 확인 칸 */}
        {selectedParticipant && (
          <aside className="panel pm-inspector-panel">
            <div className="pm-inspector-head">
              <div className="pm-inspector-profile">
                {/* 인스타그램 기본 프로필 실루엣 아이콘 */}
                <div
                  className="pm-inspector-avatar"
                  aria-label="기본 프로필"
                  style={{
                    backgroundColor: '#e2e8f0',
                    color: '#ffffff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    overflow: 'hidden'
                  }}
                >
                  <svg
                    viewBox="0 0 36 36"
                    width="100%"
                    height="100%"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <rect width="36" height="36" fill="#CBD5E1" />
                    <circle cx="18" cy="13.5" r="6" fill="#FFFFFF" />
                    <path
                      d="M6.5 33.5C7.8 27.6 12.4 24 18 24C23.6 24 28.2 27.6 29.5 33.5"
                      fill="#FFFFFF"
                    />
                  </svg>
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
                    {parseParticipantMeta(selectedParticipant).year} ·{' '}
                    {parseParticipantMeta(selectedParticipant).program_type} · 밀착상담{' '}
                    {selectedCloseCounselingLogs.length}회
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
                ...(selectedParticipantLinkageLogs.length > 0
                  ? [{ key: 'linkage', label: `연계 이력 (${selectedParticipantLinkageLogs.length}건)` }]
                  : []),
                { key: 'counseling', label: `밀착상담 이력 (${selectedCloseCounselingLogs.length})` },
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
              {(detailTab === 'basic' ||
                (detailTab === 'linkage' && selectedParticipantLinkageLogs.length === 0)) && (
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
                    <b>{parseParticipantMeta(selectedParticipant).year || '-'}</b>
                  </div>
                  <div className="summary-line">
                    <span>초기 상담일</span>
                    <b>{formatYMD(getFirstConsultDateRaw(selectedParticipant))}</b>
                  </div>
                  <div className="summary-line">
                    <span>최종 수료일</span>
                    <b>{formatYMD(getCompletionDateRaw(selectedParticipant))}</b>
                  </div>
                  <div className="summary-line">
                    <span>밀착상담</span>
                    <b>
                      {selectedCloseCounselingLogs.length}회 / 총{' '}
                      {CLOSE_COUNSELING_MAX_BY_TYPE[
                        parseParticipantMeta(selectedParticipant).program_type
                      ] || 2}
                      회
                    </b>
                  </div>
                  <div className="summary-line">
                    <span>참여 상태</span>
                    <b>{normalizeParticipantStatus(selectedParticipant.status)}</b>
                  </div>
                </div>
              )}

              {detailTab === 'linkage' && selectedParticipantLinkageLogs.length > 0 && (
                <div className="pm-info-section">
                  <h4>
                    <Link2 size={15} /> 사후연계 이력 ({selectedParticipantLinkageLogs.length}건)
                  </h4>
                  {selectedParticipantLinkageLogs.length === 0 ? null : (
                    <div className="profile-history-stack">
                      {selectedParticipantLinkageLogs.map((log, idx) => {
                        const lm = parseLinkageMeta(log);
                        return (
                          <div key={log.id || idx} className="profile-history-card">
                            <div className="profile-history-head">
                              <span>{formatYMD(log.consulted_at)}</span>
                              <span className="pill">{lm.program || '없음'}</span>
                            </div>
                            <p style={{ margin: '4px 0 2px', fontSize: '12.5px', color: '#475569' }}>
                              서류 상태: <b>{lm.doc_status}</b>
                            </p>
                            <p>{lm.note || '메모 없음'}</p>
                          </div>
                        );
                      })}
                    </div>
                  )}
                </div>
              )}

              {detailTab === 'counseling' && (
                <div className="pm-info-section">
                  <h4>
                    <Clock size={15} /> 밀착상담 이력 ({selectedCloseCounselingLogs.length}회)
                  </h4>

                  <form
                    onSubmit={handleAddCloseCounseling}
                    style={{
                      display: 'flex',
                      flexDirection: 'column',
                      gap: '8px',
                      padding: '10px',
                      borderRadius: '10px',
                      backgroundColor: '#f8fafc',
                      border: '1px solid #cbd5e1',
                      marginBottom: '12px'
                    }}
                  >
                    <div style={{ display: 'flex', gap: '6px' }}>
                      <input
                        type="date"
                        required
                        value={newCounselDate}
                        onChange={(e) => setNewCounselDate(e.target.value)}
                        style={{
                          flex: 1,
                          padding: '6px 8px',
                          borderRadius: '6px',
                          border: '1px solid #cbd5e1',
                          fontSize: '13px'
                        }}
                      />
                      <input
                        type="text"
                        placeholder="상담자"
                        value={newCounselManager}
                        onChange={(e) => setNewCounselManager(e.target.value)}
                        style={{
                          width: '96px',
                          padding: '6px 8px',
                          borderRadius: '6px',
                          border: '1px solid #cbd5e1',
                          fontSize: '13px'
                        }}
                      />
                    </div>
                    <textarea
                      rows="2"
                      placeholder="밀착상담 내용을 입력하세요 (미입력 시에도 추가 가능)"
                      value={newCounselContent}
                      onChange={(e) => setNewCounselContent(e.target.value)}
                      style={{
                        width: '100%',
                        padding: '6px 8px',
                        borderRadius: '6px',
                        border: '1px solid #cbd5e1',
                        fontSize: '13px',
                        resize: 'vertical'
                      }}
                    />
                    <button
                      type="submit"
                      className="primary"
                      style={{ alignSelf: 'flex-end', padding: '6px 12px', fontSize: '13px' }}
                    >
                      + 밀착상담 추가
                    </button>
                  </form>

                  <div
                    onClick={() => setCounselingHistoryOpen((prev) => !prev)}
                    style={{
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'space-between',
                      padding: '9px 12px',
                      borderRadius: '9px',
                      backgroundColor: '#f1f5f9',
                      border: '1px solid #cbd5e1',
                      cursor: 'pointer',
                      userSelect: 'none',
                      marginBottom: counselingHistoryOpen ? '10px' : 0
                    }}
                  >
                    <span style={{ display: 'inline-flex', alignItems: 'center', gap: '7px', fontSize: '13.5px', fontWeight: 700, color: '#1e293b' }}>
                      <span
                        style={{
                          display: 'inline-flex',
                          alignItems: 'center',
                          justifyContent: 'center',
                          width: '18px',
                          height: '18px',
                          borderRadius: '4px',
                          backgroundColor: '#ffffff',
                          border: '1px solid #cbd5e1',
                          color: '#334155',
                          fontSize: '11px',
                          fontWeight: 700
                        }}
                      >
                        {counselingHistoryOpen ? '▼' : '▶'}
                      </span>
                      전체 밀착상담 이력 ({selectedCloseCounselingLogs.length}건)
                    </span>
                    <button
                      type="button"
                      onClick={(e) => {
                        e.stopPropagation();
                        setCounselingHistoryOpen((prev) => !prev);
                      }}
                      style={{
                        border: '1px solid #cbd5e1',
                        background: '#ffffff',
                        color: '#334155',
                        borderRadius: '6px',
                        cursor: 'pointer',
                        padding: '3px 9px',
                        fontSize: '12px',
                        fontWeight: 600
                      }}
                    >
                      {counselingHistoryOpen ? '전체 닫기' : '전체 펼치기'}
                    </button>
                  </div>

                  {counselingHistoryOpen && (
                    selectedCloseCounselingLogs.length === 0 ? (
                      <Empty text="등록된 밀착상담 이력이 없습니다." />
                    ) : (
                      <div className="profile-history-stack">
                        {selectedCloseCounselingLogs.map((item, idx) => (
                          <div key={item.id || `counsel-${idx}`} className="profile-history-card">
                            <div className="profile-history-head">
                              <span>
                                <b>{selectedCloseCounselingLogs.length - idx}회차</b> ·{' '}
                                {formatYMD(item.date)}
                              </span>
                              <div style={{ display: 'flex', alignItems: 'center', gap: '6px' }}>
                                {item.manager && <span className="pill">{item.manager}</span>}
                                <button
                                  type="button"
                                  onClick={() => handleDeleteCloseCounseling(item.id)}
                                  title="이력 삭제"
                                  style={{
                                    border: 'none',
                                    background: 'transparent',
                                    color: '#dc2626',
                                    cursor: 'pointer',
                                    padding: '2px 4px',
                                    fontSize: '12px',
                                    fontWeight: 700
                                  }}
                                >
                                  삭제
                                </button>
                              </div>
                            </div>
                            <p>{item.content || '-'}</p>
                          </div>
                        ))}
                      </div>
                    )
                  )}
                </div>
              )}

              {detailTab === 'note' && (
                <div className="pm-info-section">
                  <h4>특이사항 메모</h4>
                  <form
                    onSubmit={handleSaveDirectNote}
                    style={{ display: 'flex', flexDirection: 'column', gap: '8px' }}
                  >
                    <textarea
                      rows="6"
                      placeholder="참여자 특이사항을 직접 입력하고 저장할 수 있습니다."
                      value={directNoteDraft}
                      onChange={(e) => {
                        setDirectNoteDraft(e.target.value);
                        if (directNoteSavedMsg) setDirectNoteSavedMsg('');
                      }}
                      style={{
                        width: '100%',
                        padding: '10px 12px',
                        borderRadius: '10px',
                        border: '1px solid #cbd5e1',
                        backgroundColor: '#ffffff',
                        fontSize: '13.5px',
                        lineHeight: 1.55,
                        resize: 'vertical'
                      }}
                    />
                    <div
                      style={{
                        display: 'flex',
                        alignItems: 'center',
                        justifyContent: 'space-between',
                        gap: '8px'
                      }}
                    >
                      <span style={{ fontSize: '12.5px', fontWeight: 600, color: '#15803d' }}>
                        {directNoteSavedMsg}
                      </span>
                      <button
                        type="submit"
                        className="primary"
                        disabled={savingDirectNote}
                        style={{ padding: '6px 14px', fontSize: '13px' }}
                      >
                        {savingDirectNote ? '저장 중...' : '특이사항 저장'}
                      </button>
                    </div>
                  </form>
                </div>
              )}
            </div>
          </aside>
        )}
      </div>

      {/* 상단 반 카드 제목 및 기수 즉시 수정 창 */}
      {classEditModalOpen && (
        <div
          className="modal-backdrop"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) {
              persistClassCardMeta(classCardTitle.trim() || '수목오후반', classCardCohorts);
              setClassEditModalOpen(false);
            }
          }}
        >
          <div className="modal" style={{ maxWidth: '440px' }}>
            <div className="modal-head">
              <div>
                <p className="eyebrow">CLASS CARD EDIT</p>
                <h2>반 제목 및 기수 수정</h2>
              </div>
              <button
                type="button"
                className="icon-btn"
                onClick={() => {
                  persistClassCardMeta(classCardTitle.trim() || '수목오후반', classCardCohorts);
                  setClassEditModalOpen(false);
                }}
              >
                <X />
              </button>
            </div>

            <div className="form-grid" style={{ gridTemplateColumns: '1fr' }}>
              <label className="wide">
                제목
                <input
                  type="text"
                  placeholder="예: 수목오후반"
                  value={classCardTitle}
                  onChange={(e) => setClassCardTitle(e.target.value)}
                />
              </label>

              <label className="wide">
                기수
                <input
                  type="text"
                  placeholder="예: 1기 / 2기 / 4기 / 6기"
                  value={classCardCohorts}
                  onChange={(e) => setClassCardCohorts(e.target.value)}
                />
              </label>
            </div>

            <div className="modal-actions" style={{ justifyContent: 'flex-end' }}>
              <button
                type="button"
                className="primary"
                onClick={async () => {
                  await persistClassCardMeta(classCardTitle, classCardCohorts);
                  setClassEditModalOpen(false);
                }}
              >
                저장 후 닫기
              </button>
            </div>
          </div>
        </div>
      )}
    </>
  );
}

const GUIDE_LOCAL_STORAGE_KEY = 'cheongdoji_shared_participant_guides';

const DEFAULT_GUIDE_TEMPLATES = [
  {
    id: 'sample-1',
    title: '초기상담 예약 안내 문자',
    content:
      '안녕하세요, 전북청년도전지원사업단입니다.\n[이름]님, 신청해주신 청년도전지원사업 초기상담 일정 안내드립니다.\n\n■ 일시: 00월 00일(요일) 00:00\n■ 장소: 전북청년도전지원사업단 상담실\n■ 준비물: 신분증 지참\n\n일정 변경이 필요하신 경우 미리 연락 부탁드립니다. 감사합니다.',
    created_by: '사업단 공용',
    created_at: new Date().toISOString()
  },
  {
    id: 'sample-2',
    title: '유선상담 부재중 시 안내 문자',
    content:
      '안녕하세요, 전북청년도전지원사업단입니다.\n[이름]님, 청년도전지원사업 상담 안내차 연락드렸으나 부재중이셔서 문자 남깁니다.\n\n확인하시는 대로 편하신 시간에 회신 또는 연락 주시면 안내 도와드리겠습니다.\n감사합니다.',
    created_by: '사업단 공용',
    created_at: new Date().toISOString()
  }
];

function ParticipantGuidesSection({ supabase, currentUserName = '매니저', siteConfig, onSaveSettings }) {
  const [guides, setGuides] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [copiedId, setCopiedId] = useState(null);
  const [useLocalFallback, setUseLocalFallback] = useState(false);

  // 등록/수정 모달 상태 (가로 폭은 페이지의 반)
  const [modalOpen, setModalOpen] = useState(false);
  const [editingGuide, setEditingGuide] = useState(null);
  const [titleInput, setTitleInput] = useState('');
  const [contentInput, setContentInput] = useState('');
  const [saving, setSaving] = useState(false);

  const loadLocalGuides = () => {
    try {
      const raw = localStorage.getItem(GUIDE_LOCAL_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (_) {}
    localStorage.setItem(GUIDE_LOCAL_STORAGE_KEY, JSON.stringify(DEFAULT_GUIDE_TEMPLATES));
    return DEFAULT_GUIDE_TEMPLATES;
  };

  const saveLocalGuides = (nextList) => {
    try {
      localStorage.setItem(GUIDE_LOCAL_STORAGE_KEY, JSON.stringify(nextList));
    } catch (_) {}
    setGuides(nextList);
  };

  // 모든 매니저 공용 데이터 조회 (user_id 필터 없이 전체 조회)
  const fetchGuides = async () => {
    if (!supabase) {
      setUseLocalFallback(true);
      setGuides(loadLocalGuides());
      return;
    }
    setLoading(true);
    const { data, error } = await supabase
      .from('participant_guides')
      .select('*')
      .order('created_at', { ascending: false });

    if (error) {
      // 테이블이 아직 생성되지 않은 경우 localStorage로 폴백
      setUseLocalFallback(true);
      setGuides(loadLocalGuides());
    } else {
      setUseLocalFallback(false);
      setGuides(data || []);
    }
    setLoading(false);
  };

  useEffect(() => {
    fetchGuides();

    if (!supabase) return;
    const channel = supabase
      .channel('public-participant-guides')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'participant_guides' },
        () => fetchGuides()
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [supabase]);

  const openCreateModal = () => {
    setEditingGuide(null);
    setTitleInput('');
    setContentInput('');
    setModalOpen(true);
  };

  const openEditModal = (guide) => {
    setEditingGuide(guide);
    setTitleInput(guide.title || '');
    setContentInput(guide.content || '');
    setModalOpen(true);
  };

  const handleSaveGuide = async (e) => {
    e.preventDefault();
    const cleanTitle = titleInput.trim();
    const cleanContent = contentInput.trim();
    if (!cleanTitle || !cleanContent) return;

    setSaving(true);
    try {
      if (useLocalFallback || !supabase) {
        if (editingGuide) {
          const next = guides.map((g) =>
            g.id === editingGuide.id
              ? { ...g, title: cleanTitle, content: cleanContent, updated_at: new Date().toISOString() }
              : g
          );
          saveLocalGuides(next);
        } else {
          const newItem = {
            id: 'guide_' + Date.now(),
            title: cleanTitle,
            content: cleanContent,
            created_by: currentUserName,
            created_at: new Date().toISOString()
          };
          saveLocalGuides([newItem, ...guides]);
        }
        setModalOpen(false);
        return;
      }

      if (editingGuide) {
        const { error } = await supabase
          .from('participant_guides')
          .update({
            title: cleanTitle,
            content: cleanContent,
            updated_at: new Date().toISOString()
          })
          .eq('id', editingGuide.id);

        if (error) {
          alert('수정 중 오류가 발생했습니다: ' + error.message);
          return;
        }
      } else {
        const { error } = await supabase.from('participant_guides').insert({
          title: cleanTitle,
          content: cleanContent,
          created_by: currentUserName
        });

        if (error) {
          alert('등록 중 오류가 발생했습니다: ' + error.message);
          return;
        }
      }

      setModalOpen(false);
      await fetchGuides();
    } finally {
      setSaving(false);
    }
  };

  const handleDeleteGuide = async (guide) => {
    if (!confirm(`'${guide.title}' 안내 문구를 삭제할까요? (모든 매니저 화면에서 삭제됩니다)`)) {
      return;
    }

    if (useLocalFallback || !supabase) {
      saveLocalGuides(guides.filter((g) => g.id !== guide.id));
      return;
    }

    const { error } = await supabase
      .from('participant_guides')
      .delete()
      .eq('id', guide.id);

    if (error) {
      alert('삭제 중 오류가 발생했습니다: ' + error.message);
      return;
    }
    await fetchGuides();
  };

  const handleCopyText = async (guide) => {
    const text = guide.content || '';
    try {
      await navigator.clipboard.writeText(text);
    } catch (_) {
      const textarea = document.createElement('textarea');
      textarea.value = text;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand('copy');
      document.body.removeChild(textarea);
    }
    setCopiedId(guide.id);
    setTimeout(() => {
      setCopiedId((prev) => (prev === guide.id ? null : prev));
    }, 1800);
  };

  const filteredGuides = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    if (!q) return guides;
    return guides.filter(
      (g) =>
        String(g.title || '').toLowerCase().includes(q) ||
        String(g.content || '').toLowerCase().includes(q)
    );
  }, [guides, searchQuery]);

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">SHARED MESSAGE TEMPLATES</p>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
            <h1 style={{ margin: 0 }}>참여자 안내</h1>
            <PageHelpBadge
              helpKey="guides"
              title="참여자 안내"
              defaultText="모든 매니저가 공용으로 사용하는 문자 안내 양식을 등록·수정하고 [내용 복사] 버튼으로 손쉽게 복사해 활용할 수 있습니다."
              siteConfig={siteConfig}
              onSaveSettings={onSaveSettings}
            />
          </div>
          <p className="muted">
            초기상담 예약 안내, 부재중 안내 등 모든 매니저가 공용으로 사용하는 문자 양식을 등록하고 바로 복사해 사용합니다.
          </p>
        </div>

        <button type="button" className="primary" onClick={openCreateModal}>
          <Plus size={17} /> 참여자 안내 등록
        </button>
      </div>

      <div className="toolbar">
        <div className="search">
          <Search size={17} />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="안내 제목 또는 문자 내용 검색"
          />
        </div>
        <span className="count">
          공용 양식 총 <b>{filteredGuides.length}</b>건
        </span>
      </div>

      {loading ? (
        <div className="panel">
          <Empty text="공용 참여자 안내 양식을 불러오는 중입니다..." />
        </div>
      ) : filteredGuides.length === 0 ? (
        <div className="panel">
          <Empty text="등록된 참여자 안내 문자가 없습니다. 우측 상단 [참여자 안내 등록] 버튼을 눌러 양식을 추가해 주세요." />
        </div>
      ) : (
        <div className="guide-cards-grid">
          {filteredGuides.map((guide) => {
            const isCopied = copiedId === guide.id;
            return (
              <section key={guide.id} className="panel guide-card">
                <div className="guide-card-head">
                  <div className="guide-card-title-wrap">
                    <h3 className="guide-card-title">{guide.title}</h3>
                    {guide.created_by && (
                      <span className="pill">작성: {guide.created_by}</span>
                    )}
                  </div>

                  <div className="guide-card-actions">
                    <button
                      type="button"
                      className={'guide-copy-btn ' + (isCopied ? 'copied' : '')}
                      onClick={() => handleCopyText(guide)}
                    >
                      {isCopied ? <Check size={14} /> : <Copy size={14} />}
                      <span>{isCopied ? '복사 완료' : '내용 복사'}</span>
                    </button>
                    <button
                      type="button"
                      className="guide-sub-btn"
                      onClick={() => openEditModal(guide)}
                      title="수정"
                    >
                      <Pencil size={14} />
                    </button>
                    <button
                      type="button"
                      className="guide-sub-btn danger-icon"
                      onClick={() => handleDeleteGuide(guide)}
                      title="삭제"
                    >
                      <Trash2 size={14} />
                    </button>
                  </div>
                </div>

                <div className="guide-card-body">
                  <pre className="guide-content-box">{guide.content}</pre>
                </div>
              </section>
            );
          })}
        </div>
      )}

      {/* 참여자 안내 등록/수정 창 (가로 폭: 페이지의 반 50%) */}
      {modalOpen && (
        <div
          className="modal-backdrop"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) setModalOpen(false);
          }}
        >
          <div className="modal guide-half-modal">
            <div className="modal-head">
              <div>
                <p className="eyebrow">SHARED GUIDE TEMPLATE</p>
                <h2>{editingGuide ? '참여자 안내 수정' : '참여자 안내 등록'}</h2>
              </div>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setModalOpen(false)}
              >
                <X />
              </button>
            </div>

            <form onSubmit={handleSaveGuide}>
              <div className="form-grid" style={{ gridTemplateColumns: '1fr' }}>
                <label className="wide">
                  안내 제목
                  <input
                    type="text"
                    required
                    placeholder="예: 초기상담 예약 안내 문자 / 유선상담 부재중 안내"
                    value={titleInput}
                    onChange={(e) => setTitleInput(e.target.value)}
                  />
                </label>

                <label className="wide">
                  문자 안내 내용 (모든 매니저 공용)
                  <textarea
                    rows="10"
                    required
                    placeholder="참여자에게 발송할 문자 양식 내용을 자유롭게 작성해 주세요."
                    value={contentInput}
                    onChange={(e) => setContentInput(e.target.value)}
                    style={{ lineHeight: 1.65 }}
                  />
                </label>
              </div>

              <div className="modal-actions">
                <button
                  type="button"
                  className="secondary"
                  onClick={() => setModalOpen(false)}
                >
                  취소
                </button>
                <button type="submit" className="primary" disabled={saving}>
                  {saving ? '저장 중...' : editingGuide ? '수정 완료' : '공용 등록하기'}
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}




const BOARD_LOCAL_STORAGE_KEY = 'cheongdoji_shared_manager_board_v1';

const BOARD_REACTIONS = [
  { key: 'heart', emoji: '❤️', label: '하트' },
  { key: 'laugh', emoji: '😂', label: '웃음' },
  { key: 'sad', emoji: '😢', label: '슬픔' },
  { key: 'thumbs', emoji: '👍', label: '최고' },
  { key: 'clap', emoji: '👏', label: '응원' }
];

const DEFAULT_BOARD_POSTS = [
  {
    id: 'board-welcome-1',
    author_id: 'system-shared',
    author_name: '사업단 공용',
    author_role: '운영 안내',
    content:
      '매니저 공용 게시판이 개설되었습니다! 자유로운 건의사항, 업무 팁, 공유하고 싶은 이야기나 사진 등을 편하게 올려주세요.',
    images: [],
    reactions: {
      heart: ['사업단 공용'],
      thumbs: ['사업단 공용']
    },
    comments: [
      {
        id: 'cmt-welcome-1',
        author_id: 'system-shared',
        author_name: '사업단 공용',
        author_role: '운영 안내',
        content: '댓글과 답글, 그리고 다양한 공감 이모지로 소통해 보세요!',
        images: [],
        created_at: new Date().toISOString(),
        replies: []
      }
    ],
    created_at: new Date().toISOString()
  }
];

function formatBoardTimestamp(isoStr) {
  if (!isoStr) return '';
  const dt = new Date(isoStr);
  if (Number.isNaN(dt.getTime())) return '';
  const now = new Date();
  const diffSec = Math.floor((now.getTime() - dt.getTime()) / 1000);
  if (diffSec < 60) return '방금 전';
  const diffMin = Math.floor(diffSec / 60);
  if (diffMin < 60) return `${diffMin}분 전`;
  const diffHour = Math.floor(diffMin / 60);
  if (diffHour < 24) return `${diffHour}시간 전`;
  const y = dt.getFullYear();
  const m = String(dt.getMonth() + 1).padStart(2, '0');
  const d = String(dt.getDate()).padStart(2, '0');
  const hh = String(dt.getHours()).padStart(2, '0');
  const mm = String(dt.getMinutes()).padStart(2, '0');
  return `${y}.${m}.${d} ${hh}:${mm}`;
}

function getAvatarToneByName(name) {
  const palette = [
    { bg: '#dbeafe', color: '#1e40af', border: '#93c5fd' },
    { bg: '#fce7f3', color: '#9d174d', border: '#f9a8d4' },
    { bg: '#dcfce7', color: '#166534', border: '#86efac' },
    { bg: '#fef3c7', color: '#92400e', border: '#fcd34d' },
    { bg: '#ede9fe', color: '#5b21b6', border: '#c4b5fd' },
    { bg: '#e0f2fe', color: '#075985', border: '#7dd3fc' }
  ];
  const str = String(name || '매니저');
  let hash = 0;
  for (let i = 0; i < str.length; i += 1) {
    hash = (hash * 31 + str.charCodeAt(i)) >>> 0;
  }
  return palette[hash % palette.length];
}

function getBoardRoleProfileTone(role = '', name = '') {
  const compactRole = String(role || '').replace(/\s+/g, '').trim();
  if (compactRole === '선임매니저' || compactRole.includes('선임')) {
    return {
      bg: '#EDE9FE',
      border: '#8B5CF6',
      color: '#6D28D9'
    };
  }
  return {
    bg: '#DBEAFE',
    border: '#3B82F6',
    color: '#1D4ED8'
  };
}

function BoardCircleAvatar({ name = '매니저', role = '', size = 'md', photoUrl = '' }) {
  const tone = getBoardRoleProfileTone(role, name);
  const sizeClass = size === 'small' ? 'small' : size === 'tiny' ? 'tiny' : '';

  if (photoUrl) {
    return (
      <span
        className={`board-circle-avatar ${sizeClass}`}
        style={{ borderColor: tone.border, overflow: 'hidden', padding: 0 }}
        aria-label={`${name} 프로필`}
      >
        <img
          src={photoUrl}
          alt={name}
          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
        />
      </span>
    );
  }

  return (
    <span
      className={`board-circle-avatar ${sizeClass}`}
      style={{
        backgroundColor: tone.bg,
        border: 'none',
        overflow: 'hidden',
        padding: 0
      }}
      aria-label={`${name} 프로필`}
    >
      <svg
        viewBox="0 0 36 36"
        width="100%"
        height="100%"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <circle cx="18" cy="18" r="18" fill={tone.bg} />
        <circle cx="18" cy="12.5" r="5.8" fill={tone.color} fillOpacity="0.7" />
        <path
          d="M4.5 36C6.2 27.2 11.4 22.5 18 22.5C24.6 22.5 29.8 27.2 31.5 36H4.5Z"
          fill={tone.color}
          fillOpacity="0.7"
        />
      </svg>
    </span>
  );
}

function normalizeBoardPost(raw) {
  const reactions =
    raw?.reactions && typeof raw.reactions === 'object' && !Array.isArray(raw.reactions)
      ? raw.reactions
      : {};
  const normalizedReactions = {};
  BOARD_REACTIONS.forEach(({ key }) => {
    const val = reactions[key];
    if (Array.isArray(val)) {
      normalizedReactions[key] = val;
    } else if (typeof val === 'number' && val > 0) {
      normalizedReactions[key] = Array.from({ length: val }, (_, i) => `legacy_${i}`);
    } else {
      normalizedReactions[key] = [];
    }
  });

  // 공용 커스텀 공감(custom_*) 카운트 배열 보존
  Object.keys(reactions).forEach((k) => {
    if (k.startsWith('custom_') && Array.isArray(reactions[k])) {
      normalizedReactions[k] = reactions[k];
    }
  });

  // 커스텀 공감 목록 보존
  const customReactions = Array.isArray(reactions.__customMeta)
    ? reactions.__customMeta.filter((item) => item && item.key && item.label)
    : [];
  customReactions.forEach(({ key }) => {
    normalizedReactions[key] = Array.isArray(reactions[key]) ? reactions[key] : [];
  });
  normalizedReactions.__customMeta = customReactions;

  const normalizeReplyNode = (rp, rIdx = 0) => ({
    id: rp.id || `rep_${rIdx}_${Date.now()}`,
    author_id: rp.author_id || '',
    author_name: rp.author_name || '매니저',
    author_role: rp.author_role || '',
    content: rp.content || '',
    images: Array.isArray(rp.images)
      ? rp.images.filter(Boolean)
      : rp.image_url
      ? [rp.image_url]
      : [],
    likes: Array.isArray(rp.likes) ? rp.likes : [],
    created_at: rp.created_at || new Date().toISOString(),
    updated_at: rp.updated_at || null,
    replies: Array.isArray(rp.replies)
      ? rp.replies.map((child, cIdx) => normalizeReplyNode(child, cIdx))
      : []
  });

  const comments = Array.isArray(raw?.comments)
    ? raw.comments.map((c, idx) => ({
        id: c.id || `cmt_${idx}_${Date.now()}`,
        author_id: c.author_id || '',
        author_name: c.author_name || '매니저',
        author_role: c.author_role || '',
        content: c.content || '',
        images: Array.isArray(c.images)
          ? c.images.filter(Boolean)
          : c.image_url
          ? [c.image_url]
          : [],
        likes: Array.isArray(c.likes) ? c.likes : [],
        created_at: c.created_at || new Date().toISOString(),
        updated_at: c.updated_at || null,
        replies: Array.isArray(c.replies)
          ? c.replies.map((rp, rIdx) => normalizeReplyNode(rp, rIdx))
          : []
      }))
    : [];

  const images = Array.isArray(raw?.images)
    ? raw.images.filter(Boolean)
    : raw?.image_url
    ? [raw.image_url]
    : [];

  return {
    id: raw?.id || `post_${Date.now()}`,
    author_id: raw?.author_id || '',
    author_name: raw?.author_name || '매니저',
    author_role: raw?.author_role || '',
    content: raw?.content || '',
    images,
    reactions: normalizedReactions,
    custom_reactions: customReactions,
    comments,
    created_at: raw?.created_at || new Date().toISOString(),
    updated_at: raw?.updated_at || null
  };
}

function ManagerBoardSection({
  supabase,
  managers = [],
  currentUserName = '매니저',
  currentUserRole = '매니저',
  currentUserId = null,
  currentUserEmail = '',
  siteConfig,
  onSaveSettings,
  profilePhotoImg = '',
  profilePhotosByUser = {},
  onBoardUpdated
}) {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState('');
  const [activityFilter, setActivityFilter] = useState('ALL'); // 'ALL' | 'MY_POSTS' | 'MY_COMMENTED'
  const [useLocalFallback, setUseLocalFallback] = useState(false);

  // 새 글 작성 상태
  const [newContent, setNewContent] = useState('');
  const [newImages, setNewImages] = useState([]);
  const [posting, setPosting] = useState(false);
  const fileInputRef = useRef(null);

  // 게시글 수정 상태
  const [editingPostId, setEditingPostId] = useState(null);
  const [editingPostContent, setEditingPostContent] = useState('');
  const [editingPostImages, setEditingPostImages] = useState([]);
  const editFileInputRef = useRef(null);

  // 댓글 및 답글 입력/수정 상태 (이미지 첨부 포함)
  const [commentInputs, setCommentInputs] = useState({});
  const [commentImagesMap, setCommentImagesMap] = useState({});
  const [editingCommentId, setEditingCommentId] = useState(null);
  const [editingCommentText, setEditingCommentText] = useState('');
  const [editingCommentImages, setEditingCommentImages] = useState([]);

  const [replyOpenMap, setReplyOpenMap] = useState({});
  const [replyInputs, setReplyInputs] = useState({});
  const [replyImagesMap, setReplyImagesMap] = useState({});
  const [editingReplyId, setEditingReplyId] = useState(null);
  const [editingReplyText, setEditingReplyText] = useState('');
  const [editingReplyImages, setEditingReplyImages] = useState([]);

  // 무한 공감 거품 효과 상태
  const [reactionBubbles, setReactionBubbles] = useState([]);
  const bubbleSeqRef = useRef(0);

  // 이미지 확대 라이트박스
  const [lightboxSrc, setLightboxSrc] = useState(null);

  // 전 게시글 공용 커스텀 공감 목록 (siteConfig + localStorage 동기화)
  const [sharedCustomReactions, setSharedCustomReactions] = useState(() => {
    const fromConfig = siteConfig?.dashboard_config?.board_custom_reactions;
    if (Array.isArray(fromConfig)) return fromConfig;
    try {
      const saved = localStorage.getItem('cheongdoji_board_custom_reactions_v1');
      if (saved) {
        const parsed = JSON.parse(saved);
        if (Array.isArray(parsed)) return parsed;
      }
    } catch (_) {}
    return [];
  });

  useEffect(() => {
    const fromConfig = siteConfig?.dashboard_config?.board_custom_reactions;
    if (Array.isArray(fromConfig)) {
      setSharedCustomReactions(fromConfig);
      try {
        localStorage.setItem('cheongdoji_board_custom_reactions_v1', JSON.stringify(fromConfig));
      } catch (_) {}
    }
  }, [siteConfig?.dashboard_config?.board_custom_reactions]);

  const persistSharedCustomReactions = async (nextList) => {
    setSharedCustomReactions(nextList);
    try {
      localStorage.setItem('cheongdoji_board_custom_reactions_v1', JSON.stringify(nextList));
    } catch (_) {}
    if (onSaveSettings && siteConfig) {
      await onSaveSettings({
        ...siteConfig,
        dashboard_config: {
          ...(siteConfig.dashboard_config || {}),
          board_custom_reactions: nextList
        }
      });
    }
  };

  // 커스텀 공감 추가 모달 상태
  const [customReactionTargetPost, setCustomReactionTargetPost] = useState(null);
  const [customReactionName, setCustomReactionName] = useState('');
  const [customReactionImage, setCustomReactionImage] = useState('');
  const customReactionFileRef = useRef(null);

  const actorKey = currentUserId || currentUserName || '매니저';

  const photosMap = useMemo(() => {
    if (profilePhotosByUser && typeof profilePhotosByUser === 'object') {
      return profilePhotosByUser;
    }
    const cfgMap = siteConfig?.dashboard_config?.profile_photos_by_user;
    return cfgMap && typeof cfgMap === 'object' ? cfgMap : {};
  }, [profilePhotosByUser, siteConfig?.dashboard_config?.profile_photos_by_user]);

  // 1) 왼쪽 '담당 매니저' 칸의 각 매니저 프로필 사진 조회
  const getManagerRowPhoto = (mgr) => {
    if (!mgr) return '';
    if (mgr.user_id && photosMap[mgr.user_id]) {
      return photosMap[mgr.user_id];
    }
    const isSelf =
      (mgr.user_id && currentUserId && String(mgr.user_id) === String(currentUserId)) ||
      (mgr.email &&
        currentUserEmail &&
        String(mgr.email).trim().toLowerCase() === String(currentUserEmail).trim().toLowerCase()) ||
      stripRolePrefix(mgr.name).trim() === stripRolePrefix(currentUserName).trim();

    if (isSelf && profilePhotoImg) {
      return profilePhotoImg;
    }
    return '';
  };

  // 2) 게시글 / 댓글 / 답글 작성자의 프로필 사진 조회
  const getAuthorPhoto = (item) => {
    if (!item) return '';
    if (item.author_avatar) return item.author_avatar;

    if (item.author_id && photosMap[item.author_id]) {
      return photosMap[item.author_id];
    }

    if (isOwnedByMe(item) && profilePhotoImg) {
      return profilePhotoImg;
    }

    const cleanAuthorName = stripRolePrefix(item.author_name).trim();
    const matchedMgr = (managers || []).find(
      (m) => stripRolePrefix(m.name).trim() === cleanAuthorName
    );
    if (matchedMgr?.user_id && photosMap[matchedMgr.user_id]) {
      return photosMap[matchedMgr.user_id];
    }

    return '';
  };

  const isOwnedByMe = (item) => {
    if (!item) return false;
    if (currentUserId && item.author_id) {
      return item.author_id === currentUserId;
    }
    return String(item.author_name || '').trim() === String(currentUserName || '').trim();
  };

  const getManagerBoardPresence = (mgr) => {
    if (!mgr) return 'offline';
    const st = String(mgr.status || '').trim();
    if (st === '자리비움') return 'away';
    if (st === '로그아웃' || st === '오프라인') return 'offline';

    if (mgr.is_logged_in === true || mgr.logged_in === true || mgr.online === true || st === '로그인') {
      return 'online';
    }
    if (mgr.last_seen_at) {
      const diff = Date.now() - new Date(mgr.last_seen_at).getTime();
      if (!Number.isNaN(diff) && diff >= 30 * 60 * 1000 && diff < 12 * 60 * 60 * 1000) {
        return 'away';
      }
    }
    return 'offline';
  };

  const loadLocalPosts = () => {
    try {
      const raw = localStorage.getItem(BOARD_LOCAL_STORAGE_KEY);
      if (raw) {
        const parsed = JSON.parse(raw);
        if (Array.isArray(parsed)) {
          return parsed.map(normalizeBoardPost);
        }
      }
    } catch (_) {}
    localStorage.setItem(BOARD_LOCAL_STORAGE_KEY, JSON.stringify(DEFAULT_BOARD_POSTS));
    return DEFAULT_BOARD_POSTS.map(normalizeBoardPost);
  };

  const saveLocalPosts = (nextList) => {
    const normalized = nextList.map(normalizeBoardPost);
    try {
      localStorage.setItem(BOARD_LOCAL_STORAGE_KEY, JSON.stringify(normalized));
    } catch (_) {}
    setPosts(normalized);
  };

const BOARD_TABLE = 'manager_board_posts';

const fetchPosts = async () => {
  if (!supabase) {
    setUseLocalFallback(true);
    setPosts(loadLocalPosts().map(normalizeBoardPost));
    return;
  }
  setLoading(true);
  const { data, error } = await supabase
    .from(BOARD_TABLE)
    .select('*')
    .order('created_at', { ascending: false });

  if (error) {
    setUseLocalFallback(true);
    setPosts(loadLocalPosts().map(normalizeBoardPost));
  } else {
    setUseLocalFallback(false);
    setPosts((data || []).map(normalizeBoardPost));
  }
  setLoading(false);
};

useEffect(() => {
  fetchPosts();
  if (!supabase) return;

  const channel = supabase
    .channel('realtime-manager-board-posts')
    .on(
      'postgres_changes',
      { event: 'INSERT', schema: 'public', table: BOARD_TABLE },
      (payload) => {
        if (!payload.new) return;
        const created = normalizeBoardPost(payload.new);
        setPosts((prev) => (prev.some((p) => p.id === created.id) ? prev : [created, ...prev]));
      }
    )
    .on(
      'postgres_changes',
      { event: 'UPDATE', schema: 'public', table: BOARD_TABLE },
      (payload) => {
        if (!payload.new) return;
        const updated = normalizeBoardPost(payload.new);
        setPosts((prev) =>
          prev.map((p) => {
            if (p.id !== updated.id) return p;
            const keepImages =
              updated.images && updated.images.length > 0
                ? updated.images
                : Array.isArray(p.images)
                ? p.images
                : [];
            return { ...updated, images: keepImages };
          })
        );
      }
    )
    .on(
      'postgres_changes',
      { event: 'DELETE', schema: 'public', table: BOARD_TABLE },
      (payload) => {
        if (!payload.new) return;
        const updated = normalizeBoardPost(payload.new);
        setPosts((prev) => prev.map((p) => (p.id === updated.id ? updated : p)));
      }
    )
    .on(
      'postgres_changes',
      { event: 'DELETE', schema: 'public', table: BOARD_TABLE },
      (payload) => {
        const deletedId = payload.old?.id;
        if (!deletedId) return;
        setPosts((prev) => prev.filter((p) => p.id !== deletedId));
      }
    )
    .subscribe();

  return () => {
    supabase.removeChannel(channel);
  };
}, [supabase]);

  useEffect(() => {
    if (!onBoardUpdated) return;
    if (Array.isArray(posts) && posts.length > 0) {
      const sorted = [...posts].sort(
        (a, b) =>
          (parseBoardTimestamp(b.created_at) || 0) -
          (parseBoardTimestamp(a.created_at) || 0)
      );
      onBoardUpdated(sorted[0]?.created_at || null);
    } else {
      onBoardUpdated(null);
    }
  }, [posts, onBoardUpdated]);

  const compressImageFiles = (fileList, callback) => {
    const files = Array.from(fileList || []).filter((f) => f.type.startsWith('image/'));
    if (!files.length) return;

    Promise.all(
      files.map(
        (file) =>
          new Promise((resolve) => {
            const reader = new FileReader();
            reader.onload = () => {
              const img = new Image();
              img.onload = () => {
                const maxSide = 1280;
                const scale =
                  Math.max(img.width, img.height) > maxSide
                    ? maxSide / Math.max(img.width, img.height)
                    : 1;
                const canvas = document.createElement('canvas');
                canvas.width = Math.round(img.width * scale);
                canvas.height = Math.round(img.height * scale);
                const ctx = canvas.getContext('2d');
                ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
                resolve(canvas.toDataURL('image/jpeg', 0.84));
              };
              img.onerror = () => resolve(String(reader.result || ''));
              img.src = String(reader.result || '');
            };
            reader.readAsDataURL(file);
          })
      )
    ).then((results) => {
      callback(results.filter(Boolean));
    });
  };

  const handleSelectNewImages = (e) => {
    compressImageFiles(e.target.files, (encodedList) => {
      setNewImages((prev) => [...prev, ...encodedList].slice(0, 4));
    });
    e.target.value = '';
  };

  const handleSelectEditImages = (e) => {
    compressImageFiles(e.target.files, (encodedList) => {
      setEditingPostImages((prev) => [...prev, ...encodedList].slice(0, 4));
    });
    e.target.value = '';
  };

  const handleSelectCommentImages = (postId, e) => {
    compressImageFiles(e.target.files, (encodedList) => {
      setCommentImagesMap((prev) => ({
        ...prev,
        [postId]: [...(prev[postId] || []), ...encodedList].slice(0, 3)
      }));
    });
    e.target.value = '';
  };

  const handleSelectReplyImages = (commentId, e) => {
    compressImageFiles(e.target.files, (encodedList) => {
      setReplyImagesMap((prev) => ({
        ...prev,
        [commentId]: [...(prev[commentId] || []), ...encodedList].slice(0, 3)
      }));
    });
    e.target.value = '';
  };

  // 게시글 등록
  const handleCreatePost = async (e) => {
    e?.preventDefault?.();
    const cleanText = newContent.trim();
    if (!cleanText && newImages.length === 0) return;

    setPosting(true);
    try {
      const draftPost = normalizeBoardPost({
        id: 'post_' + Date.now(),
        author_id: currentUserId || '',
        author_name: currentUserName,
        author_role: currentUserRole,
        author_avatar: profilePhotoImg || '',
        content: cleanText,
        images: newImages,
        reactions: {},
        comments: [],
        created_at: new Date().toISOString()
      });

      if (!supabase) {
        saveLocalPosts([draftPost, ...posts]);
        onBoardUpdated?.(draftPost.created_at);
        setNewContent('');
        setNewImages([]);
        return;
      }

      const { data, error } = await supabase
        .from(BOARD_TABLE)
        .insert({
          author_id: currentUserId || null,
          author_name: currentUserName,
          author_role: currentUserRole,
          content: cleanText,
          images: newImages,
          reactions: draftPost.reactions,
          comments: []
        })
        .select()
        .single();

      if (error) {
        alert('게시글 등록 중 오류가 발생했습니다: ' + error.message);
        return;
      }

      setUseLocalFallback(false);
      setNewContent('');
      setNewImages([]);
      if (data) {
        const created = normalizeBoardPost(data);
        onBoardUpdated?.(created.created_at || new Date().toISOString());
        setPosts((prev) => (prev.some((p) => p.id === created.id) ? prev : [created, ...prev]));
      } else {
        onBoardUpdated?.(new Date().toISOString());
        await fetchPosts();
      }
    } finally {
      setPosting(false);
    }
  };

  // 게시글 수정 시작/저장/삭제
  const startEditPost = (post) => {
    setEditingPostId(post.id);
    setEditingPostContent(post.content || '');
    setEditingPostImages(post.images || []);
  };

  const handleSaveEditPost = async (postId) => {
    const cleanText = editingPostContent.trim();
    if (!cleanText && editingPostImages.length === 0) return;

    const updatedAt = new Date().toISOString();
    const nextList = posts.map((p) =>
      p.id === postId
        ? { ...p, content: cleanText, images: editingPostImages, updated_at: updatedAt }
        : p
    );

    if (useLocalFallback || !supabase) {
      saveLocalPosts(nextList);
      setEditingPostId(null);
      return;
    }

    const { error } = await supabase
      .from('manager_board_posts')
      .update({
        content: cleanText,
        images: editingPostImages,
        updated_at: updatedAt
      })
      .eq('id', postId);

    if (error) {
      alert('게시글 수정 중 오류가 발생했습니다: ' + error.message);
      return;
    }

    setEditingPostId(null);
    await fetchPosts();
  };

  const handleDeletePost = async (post) => {
    if (!confirm('이 게시글을 삭제할까요? (모든 매니저 화면에서 삭제됩니다)')) return;

    if (useLocalFallback || !supabase) {
      saveLocalPosts(posts.filter((p) => p.id !== post.id));
      return;
    }

    const { error } = await supabase.from('manager_board_posts').delete().eq('id', post.id);
    if (error) {
      alert('게시글 삭제 중 오류가 발생했습니다: ' + error.message);
      return;
    }
    await fetchPosts();
  };

  // 무한 공감 추가 + 거품처럼 떠다니는 이모지 효과
  const spawnReactionBubbles = (postId, reactionKey, emoji) => {
    const batch = Array.from({ length: 4 }, (_, idx) => {
      bubbleSeqRef.current += 1;
      const id = `bubble_${Date.now()}_${bubbleSeqRef.current}_${idx}`;
      return {
        id,
        postId,
        reactionKey,
        emoji,
        driftX: Math.round((Math.random() - 0.5) * 44),
        delayMs: idx * 55,
        scale: (0.9 + Math.random() * 0.45).toFixed(2)
      };
    });

    setReactionBubbles((prev) => [...prev, ...batch]);
    setTimeout(() => {
      const removeIds = new Set(batch.map((b) => b.id));
      setReactionBubbles((prev) => prev.filter((b) => !removeIds.has(b.id)));
    }, 1350);
  };

  const handleAddInfiniteReaction = async (post, reactionKey, emoji) => {
    spawnReactionBubbles(post.id, reactionKey, emoji);

    const currentReactors = Array.isArray(post.reactions?.[reactionKey])
      ? post.reactions[reactionKey]
      : [];
    const nextReactors = [...currentReactors, actorKey];

    const nextReactions = {
      ...(post.reactions || {}),
      [reactionKey]: nextReactors
    };

    const nextList = posts.map((p) =>
      p.id === post.id ? { ...p, reactions: nextReactions } : p
    );

    if (!supabase) {
      saveLocalPosts(nextList);
      return;
    }

    setPosts(nextList);
    const { error } = await supabase
      .from('manager_board_posts')
      .update({
        reactions: nextReactions,
        images: Array.isArray(post.images) ? post.images : []
      })
      .eq('id', post.id);

    if (error) {
      await fetchPosts();
    } else {
      setUseLocalFallback(false);
    }
  };

  // 커스텀 공감 생성 및 즉시 1회 공감 반영
  const handleSelectCustomReactionImage = (e) => {
    const file = e.target.files?.[0];
    if (!file || !file.type.startsWith('image/')) return;
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const size = 96;
        const canvas = document.createElement('canvas');
        canvas.width = size;
        canvas.height = size;
        const ctx = canvas.getContext('2d');
        const minSide = Math.min(img.width, img.height);
        const sx = (img.width - minSide) / 2;
        const sy = (img.height - minSide) / 2;
        ctx.drawImage(img, sx, sy, minSide, minSide, 0, 0, size, size);
        setCustomReactionImage(canvas.toDataURL('image/png'));
      };
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
    e.target.value = '';
  };

  // 새 커스텀 공감 추가 -> 모든 게시글에 공통 적용 + 누른 게시글 즉시 1회 공감
  const handleCreateCustomReaction = async (e) => {
    e.preventDefault();
    const cleanLabel = customReactionName.trim();
    if (!cleanLabel || !customReactionImage) return;

    const newKey = `custom_${Date.now()}`;
    const newItem = {
      key: newKey,
      label: cleanLabel,
      image: customReactionImage,
      created_by: currentUserName
    };

    const targetPost = customReactionTargetPost;
    setCustomReactionTargetPost(null);
    setCustomReactionName('');
    setCustomReactionImage('');

    // 1. 전 게시글 공용 공감 목록에 저장
    await persistSharedCustomReactions([...sharedCustomReactions, newItem]);

    // 2. 버튼을 눌렀던 게시글에 즉시 1회 공감 반영 및 거품 효과 실행
    if (targetPost) {
      await handleAddInfiniteReaction(targetPost, newKey, customReactionImage);
    }
  };

  // 추가된 커스텀 공감 삭제 -> 모든 게시글에서 제거
  const handleDeleteCustomReaction = async (e, reactionItem) => {
    e.stopPropagation();
    if (!confirm(`'${reactionItem.label}' 공감 아이콘을 삭제할까요?\n(모든 게시글에서 함께 삭제됩니다)`)) {
      return;
    }

    const nextShared = sharedCustomReactions.filter((item) => item.key !== reactionItem.key);
    await persistSharedCustomReactions(nextShared);

    // 기존 게시글에 남아있는 해당 키 데이터도 깔끔하게 정리
    const updatedPosts = posts.map((p) => {
      if (!p.reactions || !Object.prototype.hasOwnProperty.call(p.reactions, reactionItem.key)) {
        return p;
      }
      const nextReactions = { ...p.reactions };
      delete nextReactions[reactionItem.key];
      return { ...p, reactions: nextReactions };
    });

    if (useLocalFallback || !supabase) {
      saveLocalPosts(updatedPosts);
      return;
    }

    setPosts(updatedPosts);
    const affected = posts.filter(
      (p) => p.reactions && Object.prototype.hasOwnProperty.call(p.reactions, reactionItem.key)
    );
    await Promise.all(
      affected.map((p) => {
        const nextReactions = { ...p.reactions };
        delete nextReactions[reactionItem.key];
        return supabase
          .from('manager_board_posts')
          .update({ reactions: nextReactions })
          .eq('id', p.id);
      })
    );
  };

  // 댓글 및 중첩 답글 하트 공감 토글
  const handleToggleCommentLike = async (post, commentId, replyId = null) => {
    const toggleLikesArray = (likesList) => {
      const prev = Array.isArray(likesList) ? likesList : [];
      return prev.includes(actorKey)
        ? prev.filter((k) => k !== actorKey)
        : [...prev, actorKey];
    };

    const toggleReplyTree = (replyList) =>
      (replyList || []).map((rp) => {
        if (rp.id === replyId) {
          return { ...rp, likes: toggleLikesArray(rp.likes) };
        }
        if (Array.isArray(rp.replies) && rp.replies.length > 0) {
          return { ...rp, replies: toggleReplyTree(rp.replies) };
        }
        return rp;
      });

    const nextComments = (post.comments || []).map((cmt) => {
      if (cmt.id !== commentId) return cmt;
      if (!replyId) {
        return { ...cmt, likes: toggleLikesArray(cmt.likes) };
      }
      return { ...cmt, replies: toggleReplyTree(cmt.replies) };
    });

    const nextList = posts.map((p) =>
      p.id === post.id ? { ...p, comments: nextComments } : p
    );

    if (useLocalFallback || !supabase) {
      saveLocalPosts(nextList);
      return;
    }

    setPosts(nextList);
    const { error } = await supabase
      .from('manager_board_posts')
      .update({
        comments: nextComments,
        images: Array.isArray(post.images) ? post.images : []
      })
      .eq('id', post.id);

    if (error) {
      await fetchPosts();
    }
  };

  // 댓글 등록 (텍스트 + 이미지 첨부 가능)
  const handleAddComment = async (post, e) => {
    e.preventDefault();
    const text = String(commentInputs[post.id] || '').trim();
    const imgs = commentImagesMap[post.id] || [];
    if (!text && imgs.length === 0) return;

    const newComment = {
      id: 'cmt_' + Date.now(),
      author_id: currentUserId || '',
      author_name: currentUserName,
      author_role: currentUserRole,
      content: text,
      images: imgs,
      created_at: new Date().toISOString(),
      replies: []
    };

    const nextComments = [...(post.comments || []), newComment];
    const nextList = posts.map((p) =>
      p.id === post.id ? { ...p, comments: nextComments } : p
    );

    setCommentInputs((prev) => ({ ...prev, [post.id]: '' }));
    setCommentImagesMap((prev) => ({ ...prev, [post.id]: [] }));

    if (useLocalFallback || !supabase) {
      saveLocalPosts(nextList);
      return;
    }

    setPosts(nextList);
    const { data: updatedRow, error } = await supabase
      .from('manager_board_posts')
      .update({
        comments: nextComments,
        images: Array.isArray(post.images) ? post.images : []
      })
      .eq('id', post.id)
      .select()
      .single();

    if (error) {
      alert('댓글 등록 중 오류가 발생했습니다: ' + error.message);
      await fetchPosts();
      return;
    }

    setUseLocalFallback(false);
    if (updatedRow) {
      const normalized = normalizeBoardPost(updatedRow);
      setPosts((prev) => prev.map((p) => (p.id === post.id ? normalized : p)));
    }
  };

  // 댓글 수정/삭제
  const handleSaveEditComment = async (post, commentId) => {
    const cleanText = editingCommentText.trim();
    if (!cleanText && editingCommentImages.length === 0) return;

    const nextComments = (post.comments || []).map((c) =>
      c.id === commentId
        ? {
            ...c,
            content: cleanText,
            images: editingCommentImages,
            updated_at: new Date().toISOString()
          }
        : c
    );

    const nextList = posts.map((p) =>
      p.id === post.id ? { ...p, comments: nextComments } : p
    );
    setEditingCommentId(null);

    if (useLocalFallback || !supabase) {
      saveLocalPosts(nextList);
      return;
    }

    setPosts(nextList);
    const { error } = await supabase
      .from('manager_board_posts')
      .update({ comments: nextComments })
      .eq('id', post.id);

    if (error) {
      await fetchPosts();
    }
  };

  const handleDeleteComment = async (post, commentId) => {
    if (!confirm('이 댓글을 삭제할까요?')) return;

    const preservedImages = Array.isArray(post.images) ? [...post.images] : [];
    const nextComments = (post.comments || []).filter((c) => c.id !== commentId);
    const nextList = posts.map((p) =>
      p.id === post.id
        ? normalizeBoardPost({
            ...p,
            images: preservedImages,
            comments: nextComments
          })
        : p
    );

    if (useLocalFallback || !supabase) {
      saveLocalPosts(nextList);
      return;
    }

    setPosts(nextList);
    const { data: updatedRow, error } = await supabase
      .from('manager_board_posts')
      .update({
        comments: nextComments,
        images: preservedImages
      })
      .eq('id', post.id)
      .select()
      .single();

    if (error) {
      await fetchPosts();
      return;
    }

    if (updatedRow) {
      const normalized = normalizeBoardPost(updatedRow);
      setPosts((prev) =>
        prev.map((p) =>
          p.id === post.id
            ? {
                ...normalized,
                images:
                  normalized.images && normalized.images.length > 0
                    ? normalized.images
                    : preservedImages
              }
            : p
        )
      );
    }
  };

  // 답글 트리 재귀 헬퍼 (답글의 답글/대댓글 무제한 지원)
  const normalizeReplyNode = (rp, rIdx = 0) => ({
    id: rp.id || `rep_${rIdx}_${Date.now()}`,
    author_id: rp.author_id || '',
    author_name: rp.author_name || '매니저',
    author_role: rp.author_role || '',
    content: rp.content || '',
    images: Array.isArray(rp.images)
      ? rp.images.filter(Boolean)
      : rp.image_url
      ? [rp.image_url]
      : [],
    likes: Array.isArray(rp.likes) ? rp.likes : [],
    created_at: rp.created_at || new Date().toISOString(),
    updated_at: rp.updated_at || null,
    replies: Array.isArray(rp.replies)
      ? rp.replies.map((sub, sIdx) => normalizeReplyNode(sub, sIdx))
      : []
  });

  const appendReplyToTree = (list, targetId, newReply) =>
    (list || []).map((node) => {
      if (node.id === targetId) {
        return { ...node, replies: [...(node.replies || []), newReply] };
      }
      if (Array.isArray(node.replies) && node.replies.length > 0) {
        return { ...node, replies: appendReplyToTree(node.replies, targetId, newReply) };
      }
      return node;
    });

  const updateReplyInTree = (list, targetId, updater) =>
    (list || []).map((node) => {
      if (node.id === targetId) {
        return updater(node);
      }
      if (Array.isArray(node.replies) && node.replies.length > 0) {
        return { ...node, replies: updateReplyInTree(node.replies, targetId, updater) };
      }
      return node;
    });

  const removeReplyFromTree = (list, targetId) =>
    (list || [])
      .filter((node) => node.id !== targetId)
      .map((node) =>
        Array.isArray(node.replies) && node.replies.length > 0
          ? { ...node, replies: removeReplyFromTree(node.replies, targetId) }
          : node
      );

  const countRepliesInTree = (list) =>
    (list || []).reduce(
      (acc, node) => acc + 1 + countRepliesInTree(node.replies || []),
      0
    );

  const hasMyReplyInTree = (list) =>
    (list || []).some((node) => isOwnedByMe(node) || hasMyReplyInTree(node.replies || []));

  const collectImagesFromTree = (list, postId, postCreatedAt) => {
    const out = [];
    const reversed = [...(list || [])].reverse();
    reversed.forEach((node, nIdx) => {
      const subOut = collectImagesFromTree(node.replies || [], postId, postCreatedAt);
      out.push(...subOut);
      (node.images || []).forEach((imgSrc, iIdx) => {
        out.push({
          key: `${postId}_tree_${node.id}_${iIdx}_${nIdx}`,
          postId,
          src: imgSrc,
          author: node.author_name,
          createdAt: node.created_at || postCreatedAt
        });
      });
    });
    return out;
  };

  // 답글 등록 (댓글 및 답글 모두에 무제한 계층 답글 가능, 텍스트 + 이미지 첨부 가능)
  const handleAddReply = async (post, targetParentId, e) => {
    e.preventDefault();
    const text = String(replyInputs[targetParentId] || '').trim();
    const imgs = replyImagesMap[targetParentId] || [];
    if (!text && imgs.length === 0) return;

    const newReply = {
      id: 'rep_' + Date.now() + '_' + Math.random().toString(36).slice(2, 6),
      author_id: currentUserId || '',
      author_name: currentUserName,
      author_role: currentUserRole,
      content: text,
      images: imgs,
      created_at: new Date().toISOString(),
      replies: []
    };

    const nextComments = (post.comments || []).map((c) => {
      if (c.id === targetParentId) {
        return { ...c, replies: [...(c.replies || []), newReply] };
      }
      if (Array.isArray(c.replies) && c.replies.length > 0) {
        return { ...c, replies: appendReplyToTree(c.replies, targetParentId, newReply) };
      }
      return c;
    });

    const nextList = posts.map((p) =>
      p.id === post.id ? { ...p, comments: nextComments } : p
    );

    setReplyInputs((prev) => ({ ...prev, [targetParentId]: '' }));
    setReplyImagesMap((prev) => ({ ...prev, [targetParentId]: [] }));
    setReplyOpenMap((prev) => ({ ...prev, [targetParentId]: true }));

    if (useLocalFallback || !supabase) {
      saveLocalPosts(nextList);
      return;
    }

    setPosts(nextList);
    const { error } = await supabase
      .from('manager_board_posts')
      .update({ comments: nextComments })
      .eq('id', post.id);

    if (error) {
      alert('답글 등록 중 오류가 발생했습니다: ' + error.message);
      await fetchPosts();
    }
  };

  // 답글 수정/삭제 (계층 구조 전체 지원)
  const handleSaveEditReply = async (post, _commentId, replyId) => {
    const cleanText = editingReplyText.trim();
    if (!cleanText && editingReplyImages.length === 0) return;

    const nextComments = (post.comments || []).map((c) => ({
      ...c,
      replies: updateReplyInTree(c.replies || [], replyId, (rp) => ({
        ...rp,
        content: cleanText,
        images: editingReplyImages,
        updated_at: new Date().toISOString()
      }))
    }));

    const nextList = posts.map((p) =>
      p.id === post.id ? { ...p, comments: nextComments } : p
    );
    setEditingReplyId(null);

    if (useLocalFallback || !supabase) {
      saveLocalPosts(nextList);
      return;
    }

    setPosts(nextList);
    const { error } = await supabase
      .from('manager_board_posts')
      .update({ comments: nextComments })
      .eq('id', post.id);

    if (error) {
      await fetchPosts();
    }
  };

  const handleDeleteReply = async (post, _commentId, replyId) => {
    if (!confirm('이 답글을 삭제할까요?')) return;

    const nextComments = (post.comments || []).map((c) => ({
      ...c,
      replies: removeReplyFromTree(c.replies || [], replyId)
    }));

    const nextList = posts.map((p) =>
      p.id === post.id ? { ...p, comments: nextComments } : p
    );

    if (useLocalFallback || !supabase) {
      saveLocalPosts(nextList);
      return;
    }

    setPosts(nextList);
    const { error } = await supabase
      .from('manager_board_posts')
      .update({ comments: nextComments })
      .eq('id', post.id);

    if (error) {
      await fetchPosts();
    }
  };

  const hasMyCommentOrReply = (post) => {
    return (post.comments || []).some(
      (c) => isOwnedByMe(c) || hasMyReplyInTree(c.replies || [])
    );
  };

  const myWrittenCount = useMemo(
    () => posts.filter((p) => isOwnedByMe(p)).length,
    [posts, currentUserId, currentUserName]
  );

  const myCommentedCount = useMemo(
    () => posts.filter((p) => hasMyCommentOrReply(p)).length,
    [posts, currentUserId, currentUserName]
  );

  // [최근 공유된 사진] 가장 최근에 올린 6개 사진 추출 (게시글/댓글/답글 포함 최신순)
  const recentSharedPhotos = useMemo(() => {
    const items = [];
    const sortedByRecent = [...posts].sort(
      (a, b) => new Date(b.created_at || 0).getTime() - new Date(a.created_at || 0).getTime()
    );

    sortedByRecent.forEach((post) => {
      (post.images || []).forEach((src, idx) => {
        items.push({
          key: `${post.id}_post_${idx}`,
          postId: post.id,
          src,
          author: post.author_name,
          createdAt: post.created_at
        });
      });

      const reversedComments = [...(post.comments || [])].reverse();
      reversedComments.forEach((cmt) => {
        const treeImgs = collectImagesFromTree(cmt.replies || [], post.id, post.created_at);
        items.push(...treeImgs);

        (cmt.images || []).forEach((src, idx) => {
          items.push({
            key: `${post.id}_cmt_${cmt.id}_${idx}`,
            postId: post.id,
            src,
            author: cmt.author_name,
            createdAt: cmt.created_at
          });
        });
      });
    });

    return items.slice(0, 6);
  }, [posts]);

  // [인기 게시글] 공감과 댓글이 가장 많은 게시글 5개 순서대로 나열
  const popularPosts = useMemo(() => {
    return [...posts]
      .map((post) => {
        const allReactionDefs = [...BOARD_REACTIONS, ...(post.custom_reactions || [])];
        const totalReactions = allReactionDefs.reduce(
          (sum, r) => sum + (Array.isArray(post.reactions?.[r.key]) ? post.reactions[r.key].length : 0),
          0
        );
        const totalComments = (post.comments || []).reduce(
          (sum, c) => sum + 1 + countRepliesInTree(c.replies || []),
          0
        );
        return {
          post,
          totalReactions,
          totalComments,
          score: totalReactions + totalComments
        };
      })
      .sort((a, b) => {
        if (b.score !== a.score) return b.score - a.score;
        return new Date(b.post.created_at || 0).getTime() - new Date(a.post.created_at || 0).getTime();
      })
      .slice(0, 5);
  }, [posts]);

    const getManagerProfilePhoto = (mgr) => {
  const map = profilePhotosByUser && typeof profilePhotosByUser === 'object' ? profilePhotosByUser : {};
  if (mgr?.user_id && map[mgr.user_id]) return map[mgr.user_id];
  if (mgr?.id && map[mgr.id]) return map[mgr.id];

  const isMe =
    (mgr?.user_id && currentUserId && String(mgr.user_id) === String(currentUserId)) ||
    (mgr?.email &&
      currentUserEmail &&
      String(mgr.email).trim().toLowerCase() === String(currentUserEmail).trim().toLowerCase()) ||
    stripRolePrefix(mgr?.name || '').trim() === stripRolePrefix(currentUserName || '').trim();

  if (isMe) {
    return (currentUserId && map[currentUserId]) || profilePhotoImg || '';
  }
  return '';
};

  // 담당 매니저 목록 (등록된 managers 기반, 비어있으면 현재 로그인 사용자 표시)
  const displayManagers = useMemo(() => {
    const orderRank = { online: 0, away: 1, offline: 2 };
    const list = (managers || []).map((m) => {
      const presence = getManagerBoardPresence(m);
      return {
        id: m.id || m.name,
        name: stripRolePrefix(m.name).trim() || '매니저',
        role: m.role || '매니저',
        presence,
        online: presence === 'online',
        photoUrl: getManagerRowPhoto(m)
      };
    });
    if (list.length > 0) {
      return list.sort((a, b) => {
        if (orderRank[a.presence] !== orderRank[b.presence]) {
          return orderRank[a.presence] - orderRank[b.presence];
        }
        return a.name.localeCompare(b.name, 'ko');
      });
    }
    return [
      {
        id: currentUserId || 'me',
        name: stripRolePrefix(currentUserName).trim() || '매니저',
        role: currentUserRole || '매니저',
        presence: 'online',
        online: true,
        photoUrl: (currentUserId && photosMap[currentUserId]) || profilePhotoImg || ''
      }
    ];
  }, [
    managers,
    currentUserId,
    currentUserName,
    currentUserRole,
    currentUserEmail,
    photosMap,
    profilePhotoImg
  ]);

  // 공감 총계 상세 모달 대상 게시글
  const [reactionBreakdownPostId, setReactionBreakdownPostId] = useState(null);

  const isActorMe = (actor) => {
    if (!actor) return false;
    const raw = String(actor).trim();
    if (currentUserId && raw === String(currentUserId).trim()) return true;
    const cleanActor = stripRolePrefix(raw).trim();
    const cleanMe = stripRolePrefix(currentUserName || '').trim();
    return Boolean(cleanActor && cleanMe && cleanActor === cleanMe);
  };

  const formatActorLabel = (actor) => {
    if (!actor) return '매니저';
    const raw = String(actor).trim();
    if (currentUserId && raw === String(currentUserId).trim()) {
      return stripRolePrefix(currentUserName).trim() || '나';
    }
    const cleanRaw = stripRolePrefix(raw).trim();
    const matchedMgr = (managers || []).find(
      (m) =>
        (m.user_id && String(m.user_id) === raw) ||
        stripRolePrefix(m.name).trim() === cleanRaw
    );
    return matchedMgr ? stripRolePrefix(matchedMgr.name).trim() : cleanRaw;
  };

  // [내 알림] 본인이 쓴 글 또는 댓글/답글 단 글의 공감·댓글·답글 알림 생성
  const myBoardNotifications = useMemo(() => {
    const notiList = [];

    const walkRepliesForNoti = (replyList, post, parentAuthorName, depth = 1) => {
      (replyList || []).forEach((rp, idx) => {
        const rpTime = new Date(rp.created_at || post.created_at || 0).getTime();
        if (!isOwnedByMe(rp)) {
          const isMyPost = isOwnedByMe(post);
          const isReplyingToMe =
            String(parentAuthorName || '').trim() &&
            stripRolePrefix(parentAuthorName).trim() === stripRolePrefix(currentUserName || '').trim();

          if (isMyPost || isReplyingToMe || hasMyCommentOrReply(post)) {
            notiList.push({
              id: `noti_rep_${post.id}_${rp.id || idx}`,
              postId: post.id,
              kind: 'reply',
              actorName: stripRolePrefix(rp.author_name).trim() || '매니저',
              summary: isReplyingToMe
                ? `내 ${depth > 1 ? '답글' : '댓글'}에 답글`
                : '새 답글',
              previewText: rp.content?.trim()
                ? rp.content.trim()
                : rp.images?.length
                ? '📷 사진 답글'
                : '답글을 남겼습니다.',
              createdAt: rp.created_at || post.created_at,
              sortTime: rpTime
            });
          }
        }
        if (Array.isArray(rp.replies) && rp.replies.length > 0) {
          walkRepliesForNoti(rp.replies, post, rp.author_name, depth + 1);
        }
      });
    };

    posts.forEach((post) => {
      const iWrotePost = isOwnedByMe(post);
      const iParticipatedInPost = iWrotePost || hasMyCommentOrReply(post);
      const postBaseTime = new Date(post.created_at || 0).getTime();

      // 1) 내가 쓴 글에 달린 다른 사람의 공감 알림
      if (iWrotePost && post.reactions && typeof post.reactions === 'object') {
        BOARD_REACTIONS.forEach(({ key, emoji, label }) => {
          const list = Array.isArray(post.reactions[key]) ? post.reactions[key] : [];
          const others = list.filter((u) => !isActorMe(u));
          if (others.length === 0) return;

          // 동일 게시글·동일 공감 유형은 알림을 깔끔하게 묶어 표시
          const countByPerson = new Map();
          others.forEach((u) => {
            const labelName = formatActorLabel(u);
            countByPerson.set(labelName, (countByPerson.get(labelName) || 0) + 1);
          });

          const namesSummary = Array.from(countByPerson.entries())
            .map(([nm, cnt]) => (cnt > 1 ? `${nm}(${cnt})` : nm))
            .join(', ');

          notiList.push({
            id: `noti_rx_${post.id}_${key}`,
            postId: post.id,
            kind: 'reaction',
            actorName: namesSummary,
            summary: `${emoji} ${label} 공감 ${others.length}개`,
            previewText: post.content?.trim()
              ? post.content.trim()
              : post.images?.length
              ? '📷 사진 게시글'
              : '내 게시글',
            createdAt: post.updated_at || post.created_at,
            sortTime: new Date(post.updated_at || post.created_at || 0).getTime() || postBaseTime
          });
        });
      }

      // 2) 내가 쓴 글 또는 내가 댓글/답글 단 글에 달린 다른 사람의 댓글 및 답글 알림
      (post.comments || []).forEach((cmt, cIdx) => {
        if (!isOwnedByMe(cmt) && iParticipatedInPost) {
          notiList.push({
            id: `noti_cmt_${post.id}_${cmt.id || cIdx}`,
            postId: post.id,
            kind: 'comment',
            actorName: stripRolePrefix(cmt.author_name).trim() || '매니저',
            summary: iWrotePost ? '내 글에 새 댓글' : '참여 글에 새 댓글',
            previewText: cmt.content?.trim()
              ? cmt.content.trim()
              : cmt.images?.length
              ? '📷 사진 댓글'
              : '댓글을 남겼습니다.',
            createdAt: cmt.created_at || post.created_at,
            sortTime: new Date(cmt.created_at || post.created_at || 0).getTime() || postBaseTime
          });
        }

        if (Array.isArray(cmt.replies) && cmt.replies.length > 0) {
          walkRepliesForNoti(cmt.replies, post, cmt.author_name, 1);
        }
      });
    });

    return notiList.sort((a, b) => b.sortTime - a.sortTime).slice(0, 8);
  }, [posts, currentUserId, currentUserName, managers]);

  const reactionBreakdownPost = useMemo(
    () => posts.find((p) => p.id === reactionBreakdownPostId) || null,
    [posts, reactionBreakdownPostId]
  );

  const buildReactionBreakdown = (post) => {
    if (!post) return [];
    const allDefs = [...BOARD_REACTIONS, ...(post.custom_reactions || [])];
    return allDefs.map(({ key, emoji, image, label }) => {
      const list = Array.isArray(post.reactions?.[key]) ? post.reactions[key] : [];
      const userCountMap = new Map();
      list.forEach((actor) => {
        const display = formatActorLabel(actor);
        userCountMap.set(display, (userCountMap.get(display) || 0) + 1);
      });

      const breakdownUsers = Array.from(userCountMap.entries())
        .map(([name, count]) => ({ name, count }))
        .sort((a, b) => b.count - a.count || a.name.localeCompare(b.name, 'ko'));

      return {
        key,
        emoji: emoji || '✨',
        image: image || '',
        label,
        totalCount: list.length,
        users: breakdownUsers
      };
    });
  };

  const filteredPosts = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return posts.filter((p) => {
      if (activityFilter === 'MY_POSTS' && !isOwnedByMe(p)) return false;
      if (activityFilter === 'MY_COMMENTED' && !hasMyCommentOrReply(p)) return false;

      if (!q) return true;
      const matchPost =
        String(p.author_name || '').toLowerCase().includes(q) ||
        String(p.content || '').toLowerCase().includes(q);
      const matchComment = (p.comments || []).some(
        (c) =>
          String(c.author_name || '').toLowerCase().includes(q) ||
          String(c.content || '').toLowerCase().includes(q) ||
          (c.replies || []).some(
            (rp) =>
              String(rp.author_name || '').toLowerCase().includes(q) ||
              String(rp.content || '').toLowerCase().includes(q)
          )
      );
      return matchPost || matchComment;
    });
  }, [posts, searchQuery, activityFilter, currentUserId, currentUserName]);

  const navigateToPost = (postId) => {
    if (activityFilter !== 'ALL') {
      setActivityFilter('ALL');
    }
    if (searchQuery) {
      setSearchQuery('');
    }
    setTimeout(() => {
      const el = document.getElementById(`board-post-${postId}`);
      if (el) {
        el.scrollIntoView({ behavior: 'smooth', block: 'center' });
        el.classList.add('board-post-highlight');
        setTimeout(() => {
          el.classList.remove('board-post-highlight');
        }, 1600);
      }
    }, 60);
  };

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">SHARED MANAGER FEED</p>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
            <h1 style={{ margin: 0 }}>게시판</h1>
            <PageHelpBadge
              helpKey="board"
              title="게시판"
              defaultText="매니저 공용 소통 공간으로 글·사진을 공유하고 공감 이모지와 댓글·답글로 자유롭게 의견을 나눌 수 있습니다."
              siteConfig={siteConfig}
              onSaveSettings={onSaveSettings}
            />
          </div>
          <p className="muted">
            모든 매니저에게 실시간으로 공유되는 공용 소통 피드입니다. 건의사항, 업무 이야기, 사진을 자유롭게 나누고 공감과 댓글로 소통해 보세요.
          </p>
        </div>
      </div>

      <div className="toolbar">
        <div className="search">
          <Search size={17} />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="작성자, 게시글, 댓글 내용 검색"
          />
        </div>
        <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
          {activityFilter !== 'ALL' && (
            <button
              type="button"
              className="secondary"
              style={{ height: '32px', padding: '0 10px', fontSize: '12.5px' }}
              onClick={() => setActivityFilter('ALL')}
            >
              전체 글 보기
            </button>
          )}
          <span className="count">
            {activityFilter === 'MY_POSTS'
              ? '내가 쓴 글 '
              : activityFilter === 'MY_COMMENTED'
              ? '댓글 단 글 '
              : '공용 게시글 총 '}
            <b>{filteredPosts.length}</b>건
          </span>
        </div>
      </div>

      {/* 3단 레이아웃: 왼쪽(내 활동 + 담당 매니저) | 중앙(피드) | 오른쪽(최근 공유된 사진 + 인기 게시글) */}
      <div className="board-three-col-layout">
        {/* 왼쪽 긴 네모 카드: [내 활동] + [담당 매니저] */}
        <aside className="board-side-col board-left-rail">
          <div className="panel board-left-tall-panel">
            {/* [내 활동] */}
            <div className="board-side-section">
              <div className="board-side-head">
                <h3>내 활동</h3>
                <span>{currentUserName}</span>
              </div>
              <div className="board-my-activity-btns">
                <button
                  type="button"
                  className={
                    'board-activity-filter-btn ' +
                    (activityFilter === 'MY_POSTS' ? 'active' : '')
                  }
                  onClick={() =>
                    setActivityFilter((prev) => (prev === 'MY_POSTS' ? 'ALL' : 'MY_POSTS'))
                  }
                >
                  <span className="board-activity-btn-left">
                    <FileText size={15} />
                    <span>내가 쓴 글</span>
                  </span>
                  <b className="board-activity-badge">{myWrittenCount}</b>
                </button>

                <button
                  type="button"
                  className={
                    'board-activity-filter-btn ' +
                    (activityFilter === 'MY_COMMENTED' ? 'active' : '')
                  }
                  onClick={() =>
                    setActivityFilter((prev) =>
                      prev === 'MY_COMMENTED' ? 'ALL' : 'MY_COMMENTED'
                    )
                  }
                >
                  <span className="board-activity-btn-left">
                    <MessageCircle size={15} />
                    <span>댓글 단 글</span>
                  </span>
                  <b className="board-activity-badge">{myCommentedCount}</b>
                </button>
              </div>
            </div>

            <div className="board-side-divider" />

            {/* [담당 매니저] */}
            <div className="board-side-section board-managers-section">
              <div className="board-side-head">
                <h3>담당 매니저</h3>
                <span>{displayManagers.length}명</span>
              </div>
              <div className="board-manager-list">
                {displayManagers.map((mgr) => (
                  <div key={mgr.id} className="board-manager-row">
                    <div className="board-manager-info">
                      <BoardCircleAvatar name={mgr.name} role={mgr.role} size="small" photoUrl={mgr.photoUrl} />
                      <div className="board-manager-text">
                        <b>{mgr.name}</b>
                        <small>{mgr.role}</small>
                      </div>
                    </div>
                    <span
    className={
      'board-presence-dot ' +
      (mgr.presence === 'online'
        ? 'is-online'
        : mgr.presence === 'away'
        ? 'is-away'
        : 'is-offline')
    }
    title={
      mgr.presence === 'online'
        ? '로그인 중'
        : mgr.presence === 'away'
        ? '자리비움 (30분 이상 미접속)'
        : '로그아웃'
    }
    aria-label={
      mgr.presence === 'online'
        ? '로그인 상태'
        : mgr.presence === 'away'
        ? '자리비움 상태'
        : '로그아웃 상태'
    }
  />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </aside>

        {/* 중앙 메인 게시판 피드 */}
        <div className="board-feed-container">
          {/* 상단 글 작성 컴포저 */}
          <section className="panel board-composer-card">
            <form onSubmit={handleCreatePost}>
              <div className="board-composer-top">
                <BoardCircleAvatar name={currentUserName} role={currentUserRole} photoUrl={profilePhotoImg}
                />
                <div className="board-composer-main">
                  <div className="board-composer-author">
                    <b>{currentUserName}</b>
                    {currentUserRole && <span className="pill">{currentUserRole}</span>}
                  </div>

                  <textarea
                    className="board-composer-textarea"
                    rows={3}
                    placeholder="매니저들과 공유하고 싶은 이야기나 건의사항을 자유롭게 남겨보세요..."
                    value={newContent}
                    onChange={(e) => setNewContent(e.target.value)}
                  />

                  {newImages.length > 0 && (
                    <div className="board-preview-grid">
                      {newImages.map((src, idx) => (
                        <div key={idx} className="board-preview-item">
                          <img src={src} alt={`첨부 미리보기 ${idx + 1}`} />
                          <button
                            type="button"
                            className="board-preview-remove"
                            onClick={() =>
                              setNewImages((prev) => prev.filter((_, i) => i !== idx))
                            }
                            title="이미지 제거"
                          >
                            <X size={14} />
                          </button>
                        </div>
                      ))}
                    </div>
                  )}

                  <div className="board-composer-footer">
                    <div className="board-composer-tools">
                      <input
                        ref={fileInputRef}
                        type="file"
                        accept="image/*"
                        multiple
                        hidden
                        onChange={handleSelectNewImages}
                      />
                      <button
                        type="button"
                        className="board-tool-btn"
                        onClick={() => fileInputRef.current?.click()}
                      >
                        <ImageIcon size={16} />
                        <span>이미지 첨부 ({newImages.length}/4)</span>
                      </button>
                    </div>

                    <button
                      type="submit"
                      className="primary"
                      disabled={posting || (!newContent.trim() && newImages.length === 0)}
                    >
                      <Send size={15} />
                      <span>{posting ? '게시 중...' : '게시하기'}</span>
                    </button>
                  </div>
                </div>
              </div>
            </form>
          </section>

          {/* 피드 목록 */}
          {loading ? (
            <div className="panel">
              <Empty text="공용 게시판 피드를 불러오는 중입니다..." />
            </div>
          ) : filteredPosts.length === 0 ? (
            <div className="panel">
              <Empty
                text={
                  activityFilter === 'MY_POSTS'
                    ? '내가 작성한 게시글이 없습니다.'
                    : activityFilter === 'MY_COMMENTED'
                    ? '내가 댓글이나 답글을 남긴 게시글이 없습니다.'
                    : '등록된 게시글이 없습니다. 첫 번째 이야기를 작성해 보세요!'
                }
              />
            </div>
          ) : (
            <div className="board-posts-stream">
              {filteredPosts.map((post) => {
                const isMine = isOwnedByMe(post);
                const isEditingThisPost = editingPostId === post.id;
                const totalCommentsCount = (post.comments || []).reduce(
  (acc, c) => acc + 1 + countRepliesInTree(c.replies || []),
  0
);
                const pendingCommentImages = commentImagesMap[post.id] || [];

                return (
                  <article
                    key={post.id}
                    id={`board-post-${post.id}`}
                    className="panel board-post-card"
                  >
                    {/* 글 상단: 동그란 프로필 + 이름 + 역할 + 시간 */}
                    <div className="board-post-header">
                      <div className="board-post-author-wrap">
                        <BoardCircleAvatar name={post.author_name} role={post.author_role} photoUrl={getAuthorPhoto(post)} />
                        <div className="board-author-meta">
                          <div className="board-author-name-row">
                            <b className="board-author-name">{post.author_name}</b>
                            {post.author_role && (
                              <span className="pill">{post.author_role}</span>
                            )}
                          </div>
                          <span className="board-post-time">
                            {formatBoardTimestamp(post.created_at)}
                            {post.updated_at ? ' · 수정됨' : ''}
                          </span>
                        </div>
                      </div>

                      {isMine && !isEditingThisPost && (
                        <div className="board-post-owner-actions">
                          <button
                            type="button"
                            className="guide-sub-btn"
                            onClick={() => startEditPost(post)}
                            title="게시글 수정"
                          >
                            <Pencil size={14} />
                          </button>
                          <button
                            type="button"
                            className="guide-sub-btn danger-icon"
                            onClick={() => handleDeletePost(post)}
                            title="게시글 삭제"
                          >
                            <Trash2 size={14} />
                          </button>
                        </div>
                      )}
                    </div>

                    {/* 글 본문 및 첨부 이미지 */}
                    {isEditingThisPost ? (
                      <div className="board-post-edit-box">
                        <textarea
                          className="board-composer-textarea"
                          rows={4}
                          value={editingPostContent}
                          onChange={(e) => setEditingPostContent(e.target.value)}
                        />

                        {editingPostImages.length > 0 && (
                          <div className="board-preview-grid">
                            {editingPostImages.map((src, idx) => (
                              <div key={idx} className="board-preview-item">
                                <img src={src} alt={`수정 이미지 ${idx + 1}`} />
                                <button
                                  type="button"
                                  className="board-preview-remove"
                                  onClick={() =>
                                    setEditingPostImages((prev) =>
                                      prev.filter((_, i) => i !== idx)
                                    )
                                  }
                                >
                                  <X size={14} />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}

                        <div className="board-composer-footer">
                          <div>
                            <input
                              ref={editFileInputRef}
                              type="file"
                              accept="image/*"
                              multiple
                              hidden
                              onChange={handleSelectEditImages}
                            />
                            <button
                              type="button"
                              className="board-tool-btn"
                              onClick={() => editFileInputRef.current?.click()}
                            >
                              <ImageIcon size={15} />
                              <span>이미지 추가 ({editingPostImages.length}/4)</span>
                            </button>
                          </div>
                          <div style={{ display: 'flex', gap: '6px' }}>
                            <button
                              type="button"
                              className="secondary"
                              onClick={() => setEditingPostId(null)}
                            >
                              취소
                            </button>
                            <button
                              type="button"
                              className="primary"
                              onClick={() => handleSaveEditPost(post.id)}
                            >
                              저장
                            </button>
                          </div>
                        </div>
                      </div>
                    ) : (
                      <div className="board-post-body">
                        {post.content && (
                          <p className="board-post-text">{post.content}</p>
                        )}

                        {Array.isArray(post.images) && post.images.length > 0 && (
                          <div
                            className={
                              'board-media-grid ' +
                              (post.images.length === 1
                                ? 'cols-1'
                                : post.images.length === 2
                                ? 'cols-2'
                                : 'cols-multi')
                            }
                          >
                            {post.images.map((imgSrc, idx) => (
                              <button
                                key={idx}
                                type="button"
                                className="board-media-item"
                                onClick={() => setLightboxSrc(imgSrc)}
                              >
                                <img src={imgSrc} alt={`게시글 첨부 이미지 ${idx + 1}`} />
                              </button>
                            ))}
                          </div>
                        )}
                      </div>
                    )}

                    {/* 글 하단 무한 공감 표시 바 + 거품 떠오름 효과 */}
                    <div className="board-reaction-bar">
                      <div className="board-reaction-chips">
                        {(() => {
  const totalPostReactions = [...BOARD_REACTIONS, ...sharedCustomReactions].reduce(
    (sum, r) =>
      sum +
      (Array.isArray(post.reactions?.[r.key])
        ? post.reactions[r.key].length
        : 0),
    0
  );

  return (
    <>
      <button
        type="button"
        className="board-reaction-total-btn"
        onClick={() => setReactionBreakdownPostId(post.id)}
        title="공감별 참여자 및 횟수 상세 보기"
      >
        <span>총 공감</span>
        <b>{totalPostReactions}</b>
      </button>

      {/* 기본 공감 5종 */}
      {BOARD_REACTIONS.map(({ key, emoji, label }) => {
        const reactors = post.reactions?.[key] || [];
        const myCount = reactors.filter((u) => u === actorKey).length;
        const btnBubbles = reactionBubbles.filter(
          (b) => b.postId === post.id && b.reactionKey === key
        );
        const displayEmoji = emoji || '✨';

        return (
          <button
            key={key}
            type="button"
            className={'board-reaction-btn ' + (myCount > 0 ? 'active' : '')}
            onClick={() => handleAddInfiniteReaction(post, key, displayEmoji)}
            title={`${label} 공감 보내기 (무한 가능)`}
          >
            <span className="board-reaction-emoji">{displayEmoji}</span>
            <span className="board-reaction-label">{label}</span>
            {reactors.length > 0 && (
              <b className="board-reaction-count">{reactors.length}</b>
            )}

            {btnBubbles.length > 0 && (
              <span className="board-bubble-layer" aria-hidden="true">
                {btnBubbles.map((b) => (
                  <span
                    key={b.id}
                    className="board-reaction-bubble"
                    style={{
                      '--drift-x': `${b.driftX}px`,
                      '--bubble-scale': b.scale,
                      animationDelay: `${b.delayMs}ms`
                    }}
                  >
                    {b.emoji}
                  </span>
                ))}
              </span>
            )}
          </button>
        );
      })}

{/* 모든 게시글에 공통 적용되는 커스텀 공감 목록 + 삭제 버튼 */}
      {sharedCustomReactions.map((item) => {
        const { key, label, image } = item;
        const reactors = post.reactions?.[key] || [];
        const hasReacted = reactors.includes(actorKey);
        const btnBubbles = reactionBubbles.filter(
          (b) => b.postId === post.id && b.reactionKey === key
        );

        return (
          <div key={key} className="board-reaction-wrap" style={{ position: 'relative', display: 'inline-flex' }}>
            {btnBubbles.length > 0 && (
              <span className="board-bubble-layer" aria-hidden="true">
                {btnBubbles.map((b) => (
                  <span
                    key={b.id}
                    className="board-reaction-bubble"
                    style={{
                      '--drift-x': `${b.driftX}px`,
                      '--bubble-scale': b.scale,
                      animationDelay: `${b.delayMs}ms`
                    }}
                  >
                    <img
                      src={b.emoji}
                      alt=""
                      style={{ width: '20px', height: '20px', borderRadius: '4px', objectFit: 'cover' }}
                    />
                  </span>
                ))}
              </span>
            )}

            <button
              type="button"
              className={'board-reaction-btn ' + (hasReacted ? 'active' : '')}
              onClick={() => handleAddInfiniteReaction(post, key, image)}
              title={`${label} (무한 공감 가능)`}
              style={{ paddingRight: '22px' }}
            >
              <img
                src={image}
                alt={label}
                style={{
                  width: '17px',
                  height: '17px',
                  borderRadius: '4px',
                  objectFit: 'cover',
                  flexShrink: 0
                }}
              />
              <span className="board-reaction-label">{label}</span>
              {reactors.length > 0 && (
                <b className="board-reaction-count">{reactors.length}</b>
              )}
            </button>

            {/* 커스텀 공감 삭제 버튼 */}
            <button
              type="button"
              onClick={(e) => handleDeleteCustomReaction(e, item)}
              title={`'${label}' 공감 삭제`}
              aria-label={`${label} 공감 삭제`}
              style={{
                position: 'absolute',
                right: '5px',
                top: '50%',
                transform: 'translateY(-50%)',
                width: '15px',
                height: '15px',
                borderRadius: '50%',
                border: 'none',
                backgroundColor: 'rgba(100, 116, 139, 0.16)',
                color: '#475569',
                fontSize: '11px',
                fontWeight: 700,
                lineHeight: 1,
                display: 'inline-flex',
                alignItems: 'center',
                justifyContent: 'center',
                cursor: 'pointer',
                padding: 0
              }}
            >
              ×
            </button>
          </div>
        );
      })}

      {/* 새 커스텀 공감 추가 버튼 */}
      <button
        type="button"
        className="board-reaction-btn"
        onClick={() => {
          setCustomReactionTargetPost(post);
          setCustomReactionName('');
          setCustomReactionImage('');
        }}
        title="원하는 이미지와 이름으로 전 게시글 공용 공감 추가"
        style={{ borderStyle: 'dashed' }}
      >
        <Plus size={14} />
        <span className="board-reaction-label">공감 추가</span>
      </button>
    </>
  );
})()}
                      </div>

                      <span className="board-comment-summary">
                        <MessageCircle size={15} />
                        <span>댓글 {totalCommentsCount}</span>
                      </span>
                    </div>

                    {/* 댓글 & 답글 영역 (댓글/답글 이미지 첨부 포함) */}
                    <div className="board-comments-section">
                      {(post.comments || []).length > 0 && (
                        <div className="board-comments-list">
                          {(post.comments || []).map((cmt) => {
                            const isCommentMine = isOwnedByMe(cmt);
                            const isEditingThisComment = editingCommentId === cmt.id;
                            const isReplyBoxOpen = Boolean(replyOpenMap[cmt.id]);
                            const pendingReplyImages = replyImagesMap[cmt.id] || [];

                            return (
                              <div key={cmt.id} className="board-comment-thread">
                                <div className="board-comment-row">
                                  <BoardCircleAvatar name={cmt.author_name} role={cmt.author_role} size="small" photoUrl={getAuthorPhoto(cmt)} />

                                  <div className="board-comment-bubble">
                                    <div className="board-comment-head">
                                      <div className="board-comment-author">
                                        <b>{cmt.author_name}</b>
                                        {cmt.author_role && (
                                          <span className="board-mini-role">{cmt.author_role}</span>
                                        )}
                                        <span className="board-comment-time">
                                          {formatBoardTimestamp(cmt.created_at)}
                                          {cmt.updated_at ? ' · 수정됨' : ''}
                                        </span>
                                      </div>

                                      <div className="board-comment-actions">
                                    {(() => {
                                      const cmtLikes = Array.isArray(cmt.likes) ? cmt.likes : [];
                                      const isCmtLiked = cmtLikes.includes(actorKey);
                                      return (
                                        <button
                                          type="button"
                                          className="board-text-action"
                                          onClick={() => handleToggleCommentLike(post, cmt.id)}
                                          title={isCmtLiked ? '하트 취소' : '하트 공감'}
                                          style={{
                                            display: 'inline-flex',
                                            alignItems: 'center',
                                            gap: '3px',
                                            color: isCmtLiked ? '#ef4444' : undefined,
                                            fontWeight: isCmtLiked ? 700 : undefined
                                          }}
                                        >
                                          <Heart
                                            size={13}
                                            fill={isCmtLiked ? '#ef4444' : 'none'}
                                            color={isCmtLiked ? '#ef4444' : 'currentColor'}
                                          />
                                          {cmtLikes.length > 0 && <span>{cmtLikes.length}</span>}
                                        </button>
                                      );
                                    })()}

                                    <button
                                      type="button"
                                      className="board-text-action"
                                      onClick={() =>
                                        setReplyOpenMap((prev) => ({
                                          ...prev,
                                          [cmt.id]: !prev[cmt.id]
                                        }))
                                      }
                                    >
                                      답글
                                    </button>

                                        {isCommentMine && !isEditingThisComment && (
                                          <>
                                            <button
                                              type="button"
                                              className="board-text-action"
                                              onClick={() => {
                                                setEditingCommentId(cmt.id);
                                                setEditingCommentText(cmt.content || '');
                                                setEditingCommentImages(cmt.images || []);
                                              }}
                                            >
                                              수정
                                            </button>
                                            <button
                                              type="button"
                                              className="board-text-action danger"
                                              onClick={() => handleDeleteComment(post, cmt.id)}
                                            >
                                              삭제
                                            </button>
                                          </>
                                        )}
                                      </div>
                                    </div>

                                    {isEditingThisComment ? (
                                      <div className="board-inline-edit-box">
                                        <div className="board-inline-edit-row">
                                          <input
                                            type="text"
                                            value={editingCommentText}
                                            onChange={(e) => setEditingCommentText(e.target.value)}
                                            onKeyDown={(e) => {
                                              if (e.key === 'Enter') {
                                                e.preventDefault();
                                                handleSaveEditComment(post, cmt.id);
                                              }
                                            }}
                                          />
                                          <label className="board-attach-icon-btn" title="이미지 추가">
                                            <ImageIcon size={15} />
                                            <input
                                              type="file"
                                              accept="image/*"
                                              multiple
                                              hidden
                                              onChange={(e) => {
                                                compressImageFiles(e.target.files, (encoded) => {
                                                  setEditingCommentImages((prev) =>
                                                    [...prev, ...encoded].slice(0, 3)
                                                  );
                                                });
                                                e.target.value = '';
                                              }}
                                            />
                                          </label>
                                          <button
                                            type="button"
                                            className="primary"
                                            onClick={() => handleSaveEditComment(post, cmt.id)}
                                          >
                                            저장
                                          </button>
                                          <button
                                            type="button"
                                            className="secondary"
                                            onClick={() => setEditingCommentId(null)}
                                          >
                                            취소
                                          </button>
                                        </div>
                                        {editingCommentImages.length > 0 && (
                                          <div className="board-comment-preview-row">
                                            {editingCommentImages.map((src, idx) => (
                                              <div key={idx} className="board-comment-thumb">
                                                <img src={src} alt="수정 첨부" />
                                                <button
                                                  type="button"
                                                  onClick={() =>
                                                    setEditingCommentImages((prev) =>
                                                      prev.filter((_, i) => i !== idx)
                                                    )
                                                  }
                                                >
                                                  <X size={11} />
                                                </button>
                                              </div>
                                            ))}
                                          </div>
                                        )}
                                      </div>
                                    ) : (
                                      <>
                                        {cmt.content && (
                                          <p className="board-comment-text">{cmt.content}</p>
                                        )}
                                        {Array.isArray(cmt.images) && cmt.images.length > 0 && (
                                          <div className="board-comment-media-row">
                                            {cmt.images.map((imgSrc, idx) => (
                                              <button
                                                key={idx}
                                                type="button"
                                                className="board-comment-media-btn"
                                                onClick={() => setLightboxSrc(imgSrc)}
                                              >
                                                <img
                                                  src={imgSrc}
                                                  alt={`댓글 첨부 이미지 ${idx + 1}`}
                                                />
                                              </button>
                                            ))}
                                          </div>
                                        )}
                                      </>
                                    )}
                                  </div>
                                </div>

                                {/* 답글 목록 (답글의 답글 계층 지원) */}
                                {Array.isArray(cmt.replies) && cmt.replies.length > 0 && (() => {
                                  const renderNestedReplies = (replyList, depth = 1) => (
                                    <div
                                      className="board-replies-list"
                                      style={
                                        depth > 1
                                          ? {
                                              marginLeft: '18px',
                                              paddingLeft: '10px',
                                              borderLeft: '2px solid #cbd5e1'
                                            }
                                          : undefined
                                      }
                                    >
                                      {replyList.map((rp) => {
                                        const isReplyMine = isOwnedByMe(rp);
                                        const isEditingThisReply = editingReplyId === rp.id;
                                        const isNestedBoxOpen = Boolean(replyOpenMap[rp.id]);
                                        const pendingNestedImgs = replyImagesMap[rp.id] || [];
                                        const childCount = countRepliesInTree(rp.replies || []);

                                        return (
                                          <div key={rp.id} style={{ display: 'flex', flexDirection: 'column', gap: '6px' }}>
                                            <div className="board-reply-row">
                                              <CornerDownRight
                                                size={15}
                                                className="board-reply-branch-icon"
                                              />
                                              <BoardCircleAvatar name={rp.author_name} role={rp.author_role} size="tiny" photoUrl={getAuthorPhoto(rp)} />

                                              <div className="board-comment-bubble is-reply">
                                                <div className="board-comment-head">
                                                  <div className="board-comment-author">
                                                    <b>{rp.author_name}</b>
                                                    {rp.author_role && (
                                                      <span className="board-mini-role">
                                                        {rp.author_role}
                                                      </span>
                                                    )}
                                                    <span className="board-comment-time">
                                                      {formatBoardTimestamp(rp.created_at)}
                                                      {rp.updated_at ? ' · 수정됨' : ''}
                                                    </span>
                                                  </div>

                                                  <div className="board-comment-actions">
                                                    {(() => {
                                                      const rpLikes = Array.isArray(rp.likes) ? rp.likes : [];
                                                      const isRpLiked = rpLikes.includes(actorKey);
                                                      return (
                                                        <button
                                                          type="button"
                                                          className="board-text-action"
                                                          onClick={() =>
                                                            handleToggleCommentLike(post, cmt.id, rp.id)
                                                          }
                                                          title={isRpLiked ? '하트 취소' : '하트 공감'}
                                                          style={{
                                                            display: 'inline-flex',
                                                            alignItems: 'center',
                                                            gap: '3px',
                                                            color: isRpLiked ? '#ef4444' : undefined,
                                                            fontWeight: isRpLiked ? 700 : undefined
                                                          }}
                                                        >
                                                          <Heart
                                                            size={13}
                                                            fill={isRpLiked ? '#ef4444' : 'none'}
                                                            color={isRpLiked ? '#ef4444' : 'currentColor'}
                                                          />
                                                          {rpLikes.length > 0 && <span>{rpLikes.length}</span>}
                                                        </button>
                                                      );
                                                    })()}

                                                    {isReplyMine && !isEditingThisReply && (
                                                      <>
                                                        <button
                                                          type="button"
                                                          className="board-text-action"
                                                          onClick={() => {
                                                            setEditingReplyId(rp.id);
                                                            setEditingReplyText(rp.content || '');
                                                            setEditingReplyImages(rp.images || []);
                                                          }}
                                                        >
                                                          수정
                                                        </button>
                                                        <button
                                                          type="button"
                                                          className="board-text-action danger"
                                                          onClick={() =>
                                                            handleDeleteReply(post, cmt.id, rp.id)
                                                          }
                                                        >
                                                          삭제
                                                        </button>
                                                      </>
                                                    )}
                                                  </div>
                                                </div>

                                                {isEditingThisReply ? (
                                                  <div className="board-inline-edit-box">
                                                    <div className="board-inline-edit-row">
                                                      <input
                                                        type="text"
                                                        value={editingReplyText}
                                                        onChange={(e) =>
                                                          setEditingReplyText(e.target.value)
                                                        }
                                                        onKeyDown={(e) => {
                                                          if (e.key === 'Enter') {
                                                            e.preventDefault();
                                                            handleSaveEditReply(post, cmt.id, rp.id);
                                                          }
                                                        }}
                                                      />
                                                      <label
                                                        className="board-attach-icon-btn"
                                                        title="이미지 추가"
                                                      >
                                                        <ImageIcon size={15} />
                                                        <input
                                                          type="file"
                                                          accept="image/*"
                                                          multiple
                                                          hidden
                                                          onChange={(e) => {
                                                            compressImageFiles(
                                                              e.target.files,
                                                              (encoded) => {
                                                                setEditingReplyImages((prev) =>
                                                                  [...prev, ...encoded].slice(0, 3)
                                                                );
                                                              }
                                                            );
                                                            e.target.value = '';
                                                          }}
                                                        />
                                                      </label>
                                                      <button
                                                        type="button"
                                                        className="primary"
                                                        onClick={() =>
                                                          handleSaveEditReply(post, cmt.id, rp.id)
                                                        }
                                                      >
                                                        저장
                                                      </button>
                                                      <button
                                                        type="button"
                                                        className="secondary"
                                                        onClick={() => setEditingReplyId(null)}
                                                      >
                                                        취소
                                                      </button>
                                                    </div>
                                                    {editingReplyImages.length > 0 && (
                                                      <div className="board-comment-preview-row">
                                                        {editingReplyImages.map((src, idx) => (
                                                          <div key={idx} className="board-comment-thumb">
                                                            <img src={src} alt="수정 첨부" />
                                                            <button
                                                              type="button"
                                                              onClick={() =>
                                                                setEditingReplyImages((prev) =>
                                                                  prev.filter((_, i) => i !== idx)
                                                                )
                                                              }
                                                            >
                                                              <X size={11} />
                                                            </button>
                                                          </div>
                                                        ))}
                                                      </div>
                                                    )}
                                                  </div>
                                                ) : (
                                                  <>
                                                    {rp.content && (
                                                      <p className="board-comment-text">{rp.content}</p>
                                                    )}
                                                    {Array.isArray(rp.images) &&
                                                      rp.images.length > 0 && (
                                                        <div className="board-comment-media-row">
                                                          {rp.images.map((imgSrc, idx) => (
                                                            <button
                                                              key={idx}
                                                              type="button"
                                                              className="board-comment-media-btn"
                                                              onClick={() => setLightboxSrc(imgSrc)}
                                                            >
                                                              <img
                                                                src={imgSrc}
                                                                alt={`답글 첨부 이미지 ${idx + 1}`}
                                                              />
                                                            </button>
                                                          ))}
                                                        </div>
                                                      )}
                                                  </>
                                                )}

                                                <div className="board-comment-footer-actions" style={{ marginTop: '4px' }}>
                                                  <button
                                                    type="button"
                                                    className="board-text-action"
                                                    onClick={() =>
                                                      setReplyOpenMap((prev) => ({
                                                        ...prev,
                                                        [rp.id]: !prev[rp.id]
                                                      }))
                                                    }
                                                  >
                                                    <CornerDownRight size={12} />
                                                    <span>
                                                      답글{childCount > 0 ? ` (${childCount})` : ''}
                                                    </span>
                                                  </button>
                                                </div>
                                              </div>
                                            </div>

                                            {isNestedBoxOpen && (
                                              <div className="board-reply-form-wrap">
                                                <form
                                                  className="board-reply-form"
                                                  onSubmit={(e) => handleAddReply(post, rp.id, e)}
                                                >
                                                  <CornerDownRight
                                                    size={15}
                                                    className="board-reply-branch-icon"
                                                  />
                                                  <input
                                                    type="text"
                                                    placeholder={`${rp.author_name}님의 답글에 답글 남기기...`}
                                                    value={replyInputs[rp.id] || ''}
                                                    onChange={(e) =>
                                                      setReplyInputs((prev) => ({
                                                        ...prev,
                                                        [rp.id]: e.target.value
                                                      }))
                                                    }
                                                  />
                                                  <label
                                                    className="board-attach-icon-btn"
                                                    title="답글에 이미지 첨부"
                                                  >
                                                    <ImageIcon size={16} />
                                                    <input
                                                      type="file"
                                                      accept="image/*"
                                                      multiple
                                                      hidden
                                                      onChange={(e) =>
                                                        handleSelectReplyImages(rp.id, e)
                                                      }
                                                    />
                                                  </label>
                                                  <button
                                                    type="submit"
                                                    className="secondary"
                                                    disabled={
                                                      !String(replyInputs[rp.id] || '').trim() &&
                                                      pendingNestedImgs.length === 0
                                                    }
                                                  >
                                                    답글 등록
                                                  </button>
                                                </form>

                                                {pendingNestedImgs.length > 0 && (
                                                  <div className="board-comment-preview-row is-reply-indent">
                                                    {pendingNestedImgs.map((src, idx) => (
                                                      <div key={idx} className="board-comment-thumb">
                                                        <img
                                                          src={src}
                                                          alt={`중첩 답글 첨부 미리보기 ${idx + 1}`}
                                                        />
                                                        <button
                                                          type="button"
                                                          onClick={() =>
                                                            setReplyImagesMap((prev) => ({
                                                              ...prev,
                                                              [rp.id]: (prev[rp.id] || []).filter(
                                                                (_, i) => i !== idx
                                                              )
                                                            }))
                                                          }
                                                        >
                                                          <X size={11} />
                                                        </button>
                                                      </div>
                                                    ))}
                                                  </div>
                                                )}
                                              </div>
                                            )}

                                            {Array.isArray(rp.replies) &&
                                              rp.replies.length > 0 &&
                                              renderNestedReplies(rp.replies, depth + 1)}
                                          </div>
                                        );
                                      })}
                                    </div>
                                  );
                                  return renderNestedReplies(cmt.replies, 1);
                                })()}

                                {/* 답글 입력창 (이미지 첨부 가능) */}
                                {isReplyBoxOpen && (
                                  <div className="board-reply-form-wrap">
                                    <form
                                      className="board-reply-form"
                                      onSubmit={(e) => handleAddReply(post, cmt.id, e)}
                                    >
                                      <CornerDownRight
                                        size={15}
                                        className="board-reply-branch-icon"
                                      />
                                      <input
                                        type="text"
                                        placeholder={`${cmt.author_name}님에게 답글 남기기...`}
                                        value={replyInputs[cmt.id] || ''}
                                        onChange={(e) =>
                                          setReplyInputs((prev) => ({
                                            ...prev,
                                            [cmt.id]: e.target.value
                                          }))
                                        }
                                      />
                                      <label
                                        className="board-attach-icon-btn"
                                        title="답글에 이미지 첨부"
                                      >
                                        <ImageIcon size={16} />
                                        <input
                                          type="file"
                                          accept="image/*"
                                          multiple
                                          hidden
                                          onChange={(e) => handleSelectReplyImages(cmt.id, e)}
                                        />
                                      </label>
                                      <button
                                        type="submit"
                                        className="secondary"
                                        disabled={
                                          !String(replyInputs[cmt.id] || '').trim() &&
                                          pendingReplyImages.length === 0
                                        }
                                      >
                                        답글 등록
                                      </button>
                                    </form>

                                    {pendingReplyImages.length > 0 && (
                                      <div className="board-comment-preview-row is-reply-indent">
                                        {pendingReplyImages.map((src, idx) => (
                                          <div key={idx} className="board-comment-thumb">
                                            <img src={src} alt={`답글 첨부 미리보기 ${idx + 1}`} />
                                            <button
                                              type="button"
                                              onClick={() =>
                                                setReplyImagesMap((prev) => ({
                                                  ...prev,
                                                  [cmt.id]: (prev[cmt.id] || []).filter(
                                                    (_, i) => i !== idx
                                                  )
                                                }))
                                              }
                                            >
                                              <X size={11} />
                                            </button>
                                          </div>
                                        ))}
                                      </div>
                                    )}
                                  </div>
                                )}
                              </div>
                            );
                          })}
                        </div>
                      )}

                      {/* 새 댓글 입력창 (이미지 첨부 가능) */}
                      <div className="board-new-comment-wrap">
                        <form
                          className="board-new-comment-form"
                          onSubmit={(e) => handleAddComment(post, e)}
                        >
                          <BoardCircleAvatar name={currentUserName} role={currentUserRole} size="small" photoUrl={profilePhotoImg} />
                          <input
                            type="text"
                            placeholder="댓글을 입력하세요..."
                            value={commentInputs[post.id] || ''}
                            onChange={(e) =>
                              setCommentInputs((prev) => ({
                                ...prev,
                                [post.id]: e.target.value
                              }))
                            }
                          />
                          <label className="board-attach-icon-btn" title="댓글에 이미지 첨부">
                            <ImageIcon size={16} />
                            <input
                              type="file"
                              accept="image/*"
                              multiple
                              hidden
                              onChange={(e) => handleSelectCommentImages(post.id, e)}
                            />
                          </label>
                          <button
                            type="submit"
                            className="primary"
                            disabled={
                              !String(commentInputs[post.id] || '').trim() &&
                              pendingCommentImages.length === 0
                            }
                          >
                            등록
                          </button>
                        </form>

                        {pendingCommentImages.length > 0 && (
                          <div className="board-comment-preview-row">
                            {pendingCommentImages.map((src, idx) => (
                              <div key={idx} className="board-comment-thumb">
                                <img src={src} alt={`댓글 첨부 미리보기 ${idx + 1}`} />
                                <button
                                  type="button"
                                  onClick={() =>
                                    setCommentImagesMap((prev) => ({
                                      ...prev,
                                      [post.id]: (prev[post.id] || []).filter(
                                        (_, i) => i !== idx
                                      )
                                    }))
                                  }
                                >
                                  <X size={11} />
                                </button>
                              </div>
                            ))}
                          </div>
                        )}
                      </div>
                    </div>
                  </article>
                );
              })}
            </div>
          )}
        </div>

        {/* 오른쪽 사이드 컬럼: [최근 공유된 사진] + [인기 게시글] */}
        <aside className="board-side-col board-right-rail">
          {/* [내 알림] */}
          <section className="panel board-side-card board-noti-card">
            <div className="board-side-head">
              <h3>내 알림</h3>
              <span>{myBoardNotifications.length}건</span>
            </div>

            {myBoardNotifications.length > 0 ? (
              <div className="board-noti-list">
                {myBoardNotifications.map((noti) => (
                  <button
                    key={noti.id}
                    type="button"
                    className="board-noti-item"
                    onClick={() => navigateToPost(noti.postId)}
                    title="클릭하여 해당 게시글로 이동"
                  >
                    <div className="board-noti-top">
                      <span className={`board-noti-badge is-${noti.kind}`}>
                        {noti.summary}
                      </span>
                      <span className="board-noti-time">
                        {formatBoardTimestamp(noti.createdAt)}
                      </span>
                    </div>
                    <p className="board-noti-preview">
                      <b>{noti.actorName}</b> · {noti.previewText}
                    </p>
                  </button>
                ))}
              </div>
            ) : (
              <p className="board-side-empty">새로운 공감이나 댓글 알림이 없습니다.</p>
            )}
          </section>
          
          {/* [최근 공유된 사진] */}
          <section className="panel board-side-card">
            <div className="board-side-head">
              <h3>최근 공유된 사진</h3>
              <span>최근 {recentSharedPhotos.length}장</span>
            </div>

            {recentSharedPhotos.length > 0 ? (
              <div className="board-recent-photos-grid">
                {recentSharedPhotos.map((photo) => (
                  <button
                    key={photo.key}
                    type="button"
                    className="board-recent-photo-tile"
                    onClick={() => navigateToPost(photo.postId)}
                    title={`${photo.author}님의 게시글로 이동`}
                  >
                    <img src={photo.src} alt={`${photo.author} 공유 사진`} />
                  </button>
                ))}
              </div>
            ) : (
              <p className="board-side-empty">아직 공유된 사진이 없습니다.</p>
            )}
          </section>

          {/* [인기 게시글] */}
          <section className="panel board-side-card">
            <div className="board-side-head">
              <h3>인기 게시글</h3>
              <span>TOP {popularPosts.length}</span>
            </div>

            {popularPosts.length > 0 ? (
              <div className="board-popular-list">
                {popularPosts.map(({ post, totalReactions, totalComments }, idx) => (
                  <button
                    key={post.id}
                    type="button"
                    className="board-popular-item"
                    onClick={() => navigateToPost(post.id)}
                  >
                    <span className="board-popular-rank">{idx + 1}</span>
                    <div className="board-popular-body">
                      <p className="board-popular-title">
                        {post.content?.trim()
                          ? post.content.trim()
                          : post.images?.length
                          ? '📷 사진이 첨부된 게시글'
                          : '게시글'}
                      </p>
                      <div className="board-popular-meta">
                        <span>{post.author_name}</span>
                        <span>
                          ❤️ {totalReactions} · 💬 {totalComments}
                        </span>
                      </div>
                    </div>
                  </button>
                ))}
              </div>
            ) : (
              <p className="board-side-empty">등록된 게시글이 없습니다.</p>
            )}
          </section>
        </aside>
      </div>

      {/* 첨부 이미지 확대 모달 */}
      {lightboxSrc && (
        <div
          className="modal-backdrop"
          onClick={() => setLightboxSrc(null)}
        >
          <div className="board-lightbox-box" onClick={(e) => e.stopPropagation()}>
            <button
              type="button"
              className="board-lightbox-close"
              onClick={() => setLightboxSrc(null)}
            >
              <X size={20} />
            </button>
            <img src={lightboxSrc} alt="첨부 이미지 원본 보기" />
          </div>
        </div>
      )}

      {/* 공감별 상세 내역 모달 */}
      {reactionBreakdownPost && (
        <div
          className="modal-backdrop"
          onClick={() => setReactionBreakdownPostId(null)}
        >
          <div
            className="panel board-reaction-modal"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="board-reaction-modal-head">
              <div>
                <h3 style={{ margin: 0 }}>공감 상세 내역</h3>
                <p className="muted" style={{ margin: '3px 0 0', fontSize: '12.5px' }}>
                  {reactionBreakdownPost.author_name}님의 게시글 · 각 공감별 누른 사람과 횟수
                </p>
              </div>
              <button
                type="button"
                className="icon-btn"
                onClick={() => setReactionBreakdownPostId(null)}
                aria-label="닫기"
              >
                <X size={18} />
              </button>
            </div>

            <div className="board-reaction-breakdown-list">
              {buildReactionBreakdown(reactionBreakdownPost).map((item) => (
                <div key={item.key} className="board-reaction-breakdown-row">
                  <div className="board-reaction-breakdown-left">
                    {item.image ? (
                      <img
                        src={item.image}
                        alt={item.label}
                        style={{ width: '20px', height: '20px', borderRadius: '50%', objectFit: 'cover' }}
                      />
                    ) : (
                      <span className="board-reaction-breakdown-emoji">{item.emoji}</span>
                    )}
                    <b>{item.label}</b>
                    <span className="board-reaction-breakdown-count">{item.totalCount}개</span>
                  </div>
                  <div className="board-reaction-breakdown-users">
                    {item.users.length > 0 ? (
                      item.users.map((u) => (
                        <span key={u.name} className="board-reaction-user-chip">
                          {u.name} <b>{u.count}회</b>
                        </span>
                      ))
                    ) : (
                      <span className="muted" style={{ fontSize: '12.5px' }}>
                        아직 공감한 사람이 없습니다.
                      </span>
                    )}
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>
      )}
      {/* 커스텀 공감 추가 모달 */}
      {customReactionTargetPost && (
        <div
          className="modal-backdrop"
          onClick={() => setCustomReactionTargetPost(null)}
        >
          <div
            className="panel"
            style={{ width: '100%', maxWidth: '380px', padding: '20px' }}
            onClick={(e) => e.stopPropagation()}
          >
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', marginBottom: '14px' }}>
              <div>
                <b style={{ fontSize: '16px', display: 'block' }}>새 공감 아이콘 추가</b>
                <small className="muted">추가한 공감은 모든 게시글에 공통으로 적용됩니다.</small>
              </div>
              <button
                type="button"
                className="guide-sub-btn"
                onClick={() => setCustomReactionTargetPost(null)}
              >
                <X size={16} />
              </button>
            </div>

            <form onSubmit={handleCreateCustomReaction} style={{ display: 'flex', flexDirection: 'column', gap: '12px' }}>
              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>
                  1. 공감 아이콘 이미지 선택
                </label>
                <input
                  ref={customReactionFileRef}
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={handleSelectCustomReactionImage}
                />
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                  {customReactionImage ? (
                    <img
                      src={customReactionImage}
                      alt="공감 미리보기"
                      style={{
                        width: '44px',
                        height: '44px',
                        borderRadius: '8px',
                        objectFit: 'cover',
                        border: '1px solid var(--border-strong)'
                      }}
                    />
                  ) : (
                    <div
                      style={{
                        width: '44px',
                        height: '44px',
                        borderRadius: '8px',
                        border: '1px dashed var(--border-strong)',
                        display: 'grid',
                        placeItems: 'center',
                        color: 'var(--text-muted)'
                      }}
                    >
                      <ImageIcon size={18} />
                    </div>
                  )}
                  <button
                    type="button"
                    className="secondary"
                    onClick={() => customReactionFileRef.current?.click()}
                  >
                    {customReactionImage ? '이미지 변경' : '이미지 업로드'}
                  </button>
                </div>
              </div>

              <div>
                <label style={{ display: 'block', fontSize: '13px', fontWeight: 600, marginBottom: '6px' }}>
                  2. 공감 이름 입력
                </label>
                <input
                  type="text"
                  maxLength={10}
                  placeholder="예: 굿굿, 화이팅, 감동"
                  value={customReactionName}
                  onChange={(e) => setCustomReactionName(e.target.value)}
                  style={{
                    width: '100%',
                    height: '36px',
                    border: '1px solid var(--border-strong)',
                    borderRadius: '8px',
                    padding: '0 10px',
                    fontSize: '14px'
                  }}
                />
              </div>

              {customReactionImage && customReactionName.trim() && (
                <div style={{ display: 'flex', alignItems: 'center', gap: '8px', fontSize: '13px', color: 'var(--text-secondary)' }}>
                  <span>미리보기:</span>
                  <span className="board-reaction-btn active">
                    <img
                      src={customReactionImage}
                      alt=""
                      style={{ width: '17px', height: '17px', borderRadius: '4px', objectFit: 'cover' }}
                    />
                    <span>{customReactionName.trim()}</span>
                    <b>1</b>
                  </span>
                </div>
              )}

              <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '6px', marginTop: '4px' }}>
                <button
                  type="button"
                  className="secondary"
                  onClick={() => setCustomReactionTargetPost(null)}
                >
                  취소
                </button>
                <button
                  type="submit"
                  className="primary"
                  disabled={!customReactionImage || !customReactionName.trim()}
                >
                  전 게시글에 추가
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </>
  );
}


function ManagerManagementSection({
  pageTitle = '담당자 관리',
  siteConfig,
  onSaveSettings,
  managers = [],
  participants = [],
  currentUserName = '담당자',
  currentUserEmail = '',
  currentUserId = null,
  profilePhotoImg = '',
  profilePhotosByUser = {},
  batchSortOpen = false,
  onToggleBatchSort,
  batchRules = [{ key: 'name', direction: 'asc' }],
  batchSortActive = false,
  onApplyBatchRules,
  onResetBatchRules,
  onOpenNew,
  onOpenEdit,
  onDeleteRow,
  selectedIds = [],
  onToggleSelectId,
  onToggleSelectAllRows,
  onBulkDeleteRows
}) {
  const [nameFilter, setNameFilter] = useState('ALL');
  const [roleFilter, setRoleFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [searchQuery, setSearchQuery] = useState('');
  const [sortCol, setSortCol] = useState({ key: 'name', direction: 'asc' });

  const [selectedManagerId, setSelectedManagerId] = useState(() => managers[0]?.id || null);
  const [assignedListOpen, setAssignedListOpen] = useState(true);

  useEffect(() => {
    if (!managers.length) {
      setSelectedManagerId(null);
      return;
    }
    if (!selectedManagerId || !managers.some((m) => m.id === selectedManagerId)) {
      setSelectedManagerId(managers[0]?.id || null);
    }
  }, [managers, selectedManagerId]);

  const normalizeManagerName = (rawName = '') =>
  String(rawName || '')
    .replace(/^(선임\s*매니저|매니저)\s*/g, '')
    .trim();

const setManagerPresence = async (supabaseClient, user, isLoggedIn) => {
  if (!supabaseClient || !user) return null;

  const meta = user.user_metadata || {};
  const displayName =
    normalizeManagerName(meta.full_name || meta.name || '') ||
    (user.email ? user.email.split('@')[0] : '매니저');
  const roleVal = meta.role || '매니저';
  const nowIso = new Date().toISOString();

  // 1. user_id 또는 email 또는 이름으로 기존 매니저 조회
  const { data: rows, error: selError } = await supabaseClient
    .from('managers')
    .select('*')
    .limit(200);

  if (selError) {
    console.error('managers 조회 오류:', selError.message);
    return null;
  }

  const matched = (rows || []).find((m) => {
    if (m.user_id && String(m.user_id) === String(user.id)) return true;
    if (
      m.email &&
      user.email &&
      String(m.email).trim().toLowerCase() === String(user.email).trim().toLowerCase()
    ) {
      return true;
    }
    return normalizeManagerName(m.name) === displayName;
  });

  if (matched) {
    const patchPayload = {
      user_id: user.id,
      email: user.email || matched.email || null,
      is_logged_in: Boolean(isLoggedIn),
      last_seen_at: nowIso
    };
    if (!matched.name && displayName) patchPayload.name = displayName;

    const { data: updated, error: updError } = await supabaseClient
      .from('managers')
      .update(patchPayload)
      .eq('id', matched.id)
      .select()
      .single();

    if (!updError && updated) return updated;
    return { ...matched, ...patchPayload };
  }

  if (!isLoggedIn) return null;

  const { data: inserted, error: insError } = await supabaseClient
    .from('managers')
    .insert({
      name: displayName,
      role: roleVal,
      memo: '',
      phone: '',
      is_active: true,
      user_id: user.id,
      email: user.email || null,
      is_logged_in: true,
      last_seen_at: nowIso
    })
    .select()
    .single();

  if (insError) {
    console.error('managers 자동 등록 오류:', insError.message);
    return null;
  }
  return inserted;
};

  const getManagerPresenceState = (mgr) => {
    if (!mgr) return '로그아웃';
    const st = String(mgr.status || '').trim();
    if (st === '자리비움') return '자리비움';
    if (st === '로그아웃' || st === '오프라인') return '로그아웃';

    // last_seen_at 기준 30분 이상 비활성이고 로그인 플래그가 꺼져 있으면 자리비움 처리
    if (mgr.is_logged_in === true || mgr.logged_in === true || mgr.online === true || st === '로그인') {
      return '로그인';
    }
    if (mgr.last_seen_at) {
      const diff = Date.now() - new Date(mgr.last_seen_at).getTime();
      if (!Number.isNaN(diff) && diff >= 30 * 60 * 1000 && diff < 12 * 60 * 60 * 1000) {
        return '자리비움';
      }
    }
    return '로그아웃';
  };

  const isManagerLoggedIn = (mgr) => getManagerPresenceState(mgr) === '로그인';

  const getAssignedParticipants = (mgr) => {
    const cleanMgrName = stripRolePrefix(mgr?.name).replace(/\s+/g, '').trim();
    if (!cleanMgrName) return [];
    return (participants || []).filter((p) => {
      const pMeta = parseParticipantMeta(p);
      const rawAssigned =
        p?.manager || pMeta?.manager || p?.assigned_manager || p?.담당자 || '';
      const pMgr = stripRolePrefix(rawAssigned).replace(/\s+/g, '').trim();
      return Boolean(pMgr && pMgr === cleanMgrName);
    });
  };

  const resolveRowManagerPhoto = (mgr) => {
  const map = profilePhotosByUser && typeof profilePhotosByUser === 'object' ? profilePhotosByUser : {};
  if (mgr?.user_id && map[mgr.user_id]) return map[mgr.user_id];
  if (mgr?.id && map[mgr.id]) return map[mgr.id];

  const isMe =
    (mgr?.user_id && currentUserId && String(mgr.user_id) === String(currentUserId)) ||
    (mgr?.email &&
      currentUserEmail &&
      String(mgr.email).trim().toLowerCase() === String(currentUserEmail).trim().toLowerCase()) ||
    stripRolePrefix(mgr?.name || '').trim() === stripRolePrefix(currentUserName || '').trim();

  if (isMe) {
    return (currentUserId && map[currentUserId]) || profilePhotoImg || '';
  }
  return '';
};

  // 상단 3칸 통계 계산
  const topStats = useMemo(() => {
    const list = managers || [];
    const totalManagersCount = list.length;

    const loggedInCount = list.filter((m) => isManagerLoggedIn(m)).length;

    const totalAssignedAcrossManagers = list.reduce(
      (acc, m) => acc + getAssignedParticipants(m).length,
      0
    );
    const avgAssignedCount =
      totalManagersCount > 0 ? Math.floor(totalAssignedAcrossManagers / totalManagersCount) : 0;

    return {
      totalManagersCount,
      loggedInCount,
      avgAssignedCount
    };
  }, [managers, participants, currentUserId, currentUserEmail, currentUserName]);

  const nameOptions = useMemo(() => {
    const set = new Set();
    (managers || []).forEach((m) => {
      const n = stripRolePrefix(m.name).trim();
      if (n) set.add(n);
    });
    return Array.from(set).sort((a, b) => a.localeCompare(b, 'ko'));
  }, [managers]);

  const roleOptions = useMemo(() => {
    const set = new Set(MANAGER_ROLES);
    (managers || []).forEach((m) => {
      if (m.role) set.add(String(m.role).trim());
    });
    return Array.from(set);
  }, [managers]);

  const filteredManagers = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    const list = (managers || []).filter((m) => {
      const cleanName = stripRolePrefix(m.name).trim();
      const roleVal = String(m.role || '매니저').trim();
      const loggedIn = isManagerLoggedIn(m);
      const statusLabel = getManagerPresenceState(m);

      if (nameFilter !== 'ALL' && cleanName !== nameFilter) return false;
      if (roleFilter !== 'ALL' && roleVal.replace(/\s+/g, '') !== roleFilter.replace(/\s+/g, '')) {
        return false;
      }
      if (statusFilter !== 'ALL' && statusLabel !== statusFilter) return false;

      if (q) {
        const assignedCount = getAssignedParticipants(m).length;
        const hay = [cleanName, roleVal, statusLabel, `${assignedCount}명`, m.memo || '']
          .join(' ')
          .toLowerCase();
        if (!hay.includes(q)) return false;
      }
      return true;
    });

    if (batchSortActive && Array.isArray(batchRules) && batchRules.length > 0) {
      return [...list].sort((a, b) => {
        for (const rule of batchRules) {
          const colKey = rule?.key;
          const mode = rule?.direction;
          if (!colKey || !mode || mode === 'none') continue;
          let diff = 0;
          if (colKey === 'name') {
            diff = stripRolePrefix(a.name).localeCompare(stripRolePrefix(b.name), 'ko', {
              sensitivity: 'base'
            });
            if (mode === 'desc') diff = -diff;
          } else if (colKey === 'role') {
            diff = String(a.role || '').localeCompare(String(b.role || ''), 'ko', {
              sensitivity: 'base'
            });
            if (mode === 'desc') diff = -diff;
          } else if (colKey === 'assigned_count') {
            diff = getAssignedParticipants(a).length - getAssignedParticipants(b).length;
            if (mode === 'desc') diff = -diff;
          } else if (colKey === 'status') {
            const sA = isManagerLoggedIn(a) ? 1 : 0;
            const sB = isManagerLoggedIn(b) ? 1 : 0;
            diff = sA - sB;
            if (mode === 'desc') diff = -diff;
          }
          if (diff !== 0) return diff;
        }
        return 0;
      });
    }

    const factor = sortCol.direction === 'asc' ? 1 : -1;
    return [...list].sort((a, b) => {
      if (sortCol.key === 'assigned_count') {
        return (getAssignedParticipants(a).length - getAssignedParticipants(b).length) * factor;
      }
      if (sortCol.key === 'status') {
        const sA = isManagerLoggedIn(a) ? 1 : 0;
        const sB = isManagerLoggedIn(b) ? 1 : 0;
        return (sA - sB) * factor;
      }
      if (sortCol.key === 'role') {
        return String(a.role || '').localeCompare(String(b.role || ''), 'ko') * factor;
      }
      return stripRolePrefix(a.name).localeCompare(stripRolePrefix(b.name), 'ko') * factor;
    });
  }, [
    managers,
    participants,
    nameFilter,
    roleFilter,
    statusFilter,
    searchQuery,
    sortCol,
    batchSortActive,
    batchRules,
    currentUserId,
    currentUserEmail,
    currentUserName
  ]);

  const selectedManager = useMemo(() => {
    if (!selectedManagerId) return filteredManagers[0] || managers[0] || null;
    return (
      managers.find((m) => m.id === selectedManagerId) ||
      filteredManagers[0] ||
      managers[0] ||
      null
    );
  }, [managers, filteredManagers, selectedManagerId]);

  const selectedManagerParticipants = useMemo(() => {
    if (!selectedManager) return [];
    return getAssignedParticipants(selectedManager);
  }, [selectedManager, participants]);

  const handleHeaderSort = (key) => {
    setSortCol((prev) =>
      prev.key === key
        ? { key, direction: prev.direction === 'asc' ? 'desc' : 'asc' }
        : { key, direction: 'asc' }
    );
  };

  const resetAllFilters = () => {
    setNameFilter('ALL');
    setRoleFilter('ALL');
    setStatusFilter('ALL');
    setSearchQuery('');
  };

  const hasFilter =
    nameFilter !== 'ALL' ||
    roleFilter !== 'ALL' ||
    statusFilter !== 'ALL' ||
    Boolean(searchQuery.trim());

  const allVisibleSelected =
    filteredManagers.length > 0 && filteredManagers.every((m) => selectedIds.includes(m.id));

  const renderProfileSilhouette = (ariaLabel = '기본 프로필') => (
    <span className="linkage-profile-circle" aria-label={ariaLabel}>
      <svg
        viewBox="0 0 36 36"
        width="100%"
        height="100%"
        fill="none"
        xmlns="http://www.w3.org/2000/svg"
      >
        <rect width="36" height="36" fill="#CBD5E1" />
        <circle cx="18" cy="13.5" r="6" fill="#FFFFFF" />
        <path
          d="M6.5 33.5C7.8 27.6 12.4 24 18 24C23.6 24 28.2 27.6 29.5 33.5"
          fill="#FFFFFF"
        />
      </svg>
    </span>
  );

  return (
    <>
      <div className="page-heading">
        <div>
          <p className="eyebrow">DATA MANAGEMENT</p>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
            <h1 style={{ margin: 0 }}>{pageTitle}</h1>
            <PageHelpBadge
              helpKey="managers"
              title="담당자 관리"
              defaultText="담당자별 역할(선임 매니저·매니저), 담당 참여자 현황 및 로그인 상태를 확인하고 오른쪽 상세 패널에서 담당 내역을 관리합니다."
              siteConfig={siteConfig}
              onSaveSettings={onSaveSettings}
            />
          </div>
          <p className="muted">
            담당자별 역할·담당 인원·로그인 상태를 확인하고 오른쪽 상세보기에서 담당 내역을 관리합니다.
          </p>
        </div>

        <div style={{ display: 'flex', gap: '8px', flexWrap: 'wrap', alignItems: 'center' }}>
          <button
            type="button"
            className={batchSortOpen ? 'primary' : 'secondary'}
            onClick={() => onToggleBatchSort?.()}
          >
            <ArrowUpDown size={16} /> 열 일괄 정렬
          </button>

          {selectedIds.length > 0 && (
            <button type="button" className="danger" onClick={() => onBulkDeleteRows?.()}>
              <Trash2 size={16} /> 선택 {selectedIds.length}건 삭제
            </button>
          )}
        </div>
      </div>

      <div className="crm-filter-bar">
        <div className="search">
          <Search size={17} />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="담당자 이름, 역할, 상태 검색..."
          />
        </div>

        <select
          className="crm-filter-select"
          aria-label="이름 필터"
          value={nameFilter}
          onChange={(e) => setNameFilter(e.target.value)}
        >
          <option value="ALL">이름 전체</option>
          {nameOptions.map((nm) => (
            <option key={nm} value={nm}>
              {nm}
            </option>
          ))}
        </select>

        <select
          className="crm-filter-select"
          aria-label="역할 필터"
          value={roleFilter}
          onChange={(e) => setRoleFilter(e.target.value)}
        >
          <option value="ALL">역할 전체</option>
          {roleOptions.map((rl) => (
            <option key={rl} value={rl}>
              {rl}
            </option>
          ))}
        </select>

        <select
          className="crm-filter-select"
          aria-label="상태 필터"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          <option value="ALL">상태 전체</option>
          <option value="로그인">로그인</option>
          <option value="자리비움">자리비움</option>
          <option value="로그아웃">로그아웃</option>
        </select>

        {hasFilter && (
          <button type="button" className="text-button" onClick={resetAllFilters}>
            필터 초기화
          </button>
        )}

        <span className="count" style={{ marginLeft: 'auto', fontSize: '14.5px' }}>
          총 <b>{filteredManagers.length}</b>명
        </span>
      </div>

      {batchSortOpen && (
        <PriorityBatchSortBar
          columns={[
            { key: 'name', label: '이름', type: 'default' },
            { key: 'role', label: '역할', type: 'default' },
            { key: 'assigned_count', label: '담당 인원', type: 'default' },
            { key: 'status', label: '상태', type: 'default' }
          ]}
          rules={batchRules}
          active={batchSortActive}
          onChange={(next) => onApplyBatchRules?.(next)}
          onReset={() => onResetBatchRules?.()}
        />
      )}

      <div className="pm-split-workspace has-inspector mgr-split-workspace">
        <div className="mgr-left-column">
          {/* 데이터베이스 위 큰 세 칸 */}
          <div className="mgr-summary-cards-row">
            <div className="mgr-summary-card is-blue" role="region" aria-label="전체 담당자">
              <div className="mgr-summary-icon is-blue" aria-hidden="true">
                <Users size={22} />
              </div>
              <div className="mgr-summary-content">
                <div className="mgr-summary-label">전체 담당자</div>
                <div className="mgr-summary-metric">
                  <span className="mgr-summary-num">{topStats.totalManagersCount}</span>
                  <span className="mgr-summary-unit">명</span>
                </div>
              </div>
            </div>

            <div className="mgr-summary-card is-green" role="region" aria-label="현재 로그인">
              <div className="mgr-summary-icon is-green" aria-hidden="true">
                <CheckCircle2 size={22} />
              </div>
              <div className="mgr-summary-content">
                <div className="mgr-summary-label">현재 로그인</div>
                <div className="mgr-summary-metric">
                  <span className="mgr-summary-num">{topStats.loggedInCount}</span>
                  <span className="mgr-summary-unit">명</span>
                </div>
              </div>
            </div>

            <div className="mgr-summary-card is-purple" role="region" aria-label="담당자별 평균 관리 인원">
              <div className="mgr-summary-icon is-purple" aria-hidden="true">
                <ChartNoAxesCombined size={22} />
              </div>
              <div className="mgr-summary-content">
                <div className="mgr-summary-label">담당자별 평균 관리 인원</div>
                <div className="mgr-summary-metric">
                  <span className="mgr-summary-num">{topStats.avgAssignedCount}</span>
                  <span className="mgr-summary-unit">명</span>
                </div>
              </div>
            </div>
          </div>

          {/* 왼쪽 데이터베이스 (세로 폭 축소하여 남는 공간 없도록 구성) */}
          <div className="table-wrap grid-lined-wrap pm-table-box mgr-compact-table-box">
            <div className="pm-table-scroll-area mgr-compact-scroll-area">
              <table className="grid-lined-table mgr-compact-table" style={{ textAlign: 'center', width: '100%' }}>
                <thead>
                  <tr>
                    <th style={{ width: '40px', textAlign: 'center', verticalAlign: 'middle' }}>
                      <input
                        type="checkbox"
                        aria-label="전체 담당자 선택"
                        checked={allVisibleSelected}
                        onChange={() => onToggleSelectAllRows?.(filteredManagers)}
                      />
                    </th>
                    <th style={{ textAlign: 'center', verticalAlign: 'middle' }}>
                      <div style={{ display: 'flex', justifyContent: 'center' }}>
                        <SortableHeader
                          label="이름"
                          active={sortCol.key === 'name'}
                          direction={sortCol.direction}
                          onClick={() => handleHeaderSort('name')}
                        />
                      </div>
                    </th>
                    <th style={{ textAlign: 'center', verticalAlign: 'middle' }}>
                      <div style={{ display: 'flex', justifyContent: 'center' }}>
                        <SortableHeader
                          label="역할"
                          active={sortCol.key === 'role'}
                          direction={sortCol.direction}
                          onClick={() => handleHeaderSort('role')}
                        />
                      </div>
                    </th>
                    <th style={{ textAlign: 'center', verticalAlign: 'middle' }}>
                      <div style={{ display: 'flex', justifyContent: 'center' }}>
                        <SortableHeader
                          label="담당 인원"
                          active={sortCol.key === 'assigned_count'}
                          direction={sortCol.direction}
                          onClick={() => handleHeaderSort('assigned_count')}
                        />
                      </div>
                    </th>
                    <th style={{ textAlign: 'center', verticalAlign: 'middle' }}>
                      <div style={{ display: 'flex', justifyContent: 'center' }}>
                        <SortableHeader
                          label="상태"
                          active={sortCol.key === 'status'}
                          direction={sortCol.direction}
                          onClick={() => handleHeaderSort('status')}
                        />
                      </div>
                    </th>
                    <th style={{ textAlign: 'center', verticalAlign: 'middle', width: '74px' }}>보기</th>
                  </tr>
                </thead>
                <tbody>
                  {filteredManagers.length === 0 ? (
                    <tr>
                      <td colSpan={6} className="empty">
                        등록된 담당자가 없습니다.
                      </td>
                    </tr>
                  ) : (
                    filteredManagers.map((m) => {
                      const cleanName = stripRolePrefix(m.name) || '-';
                      const roleText = String(m.role || '매니저').trim();
                      const isSenior = roleText.replace(/\s+/g, '') === '선임매니저';
                      const roleSt = getManagerRoleStyle(roleText);
                      const assignedList = getAssignedParticipants(m);
                      const loggedIn = isManagerLoggedIn(m);
                      const isSelected = selectedManager?.id === m.id;
                      const isChecked = selectedIds.includes(m.id);
                      const photoUrl = resolveRowManagerPhoto(m);
                      const presenceState = getManagerPresenceState(m);
                      const presenceClass =
  presenceState === '로그인'
    ? 'is-online'
    : presenceState === '자리비움'
    ? 'is-away'
    : 'is-offline';

                      return (
                        <tr
                          key={m.id}
                          className={`clickable-row ${isSelected ? 'active-row' : ''} ${
                            isChecked ? 'selected-row' : ''
                          }`}
                          onClick={() => setSelectedManagerId(m.id)}
                        >
                          <td
                            style={{ textAlign: 'center', verticalAlign: 'middle' }}
                            onClick={(e) => e.stopPropagation()}
                          >
                            <input
                              type="checkbox"
                              aria-label={`${cleanName} 선택`}
                              checked={isChecked}
                              onChange={() => onToggleSelectId?.(m.id)}
                            />
                          </td>
                          <td style={{ textAlign: 'center', verticalAlign: 'middle' }}>
                            <div className="linkage-name-cell mgr-name-hover-item">
                              <span
                                className="linkage-profile-circle"
                                aria-hidden="true"
                                style={{ overflow: 'hidden', padding: 0 }}
                              >
                                {photoUrl ? (
                                  <img
                                    src={photoUrl}
                                    alt={cleanName}
                                    style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                                  />
                                ) : (
                                  <svg viewBox="0 0 36 36" width="100%" height="100%" fill="none">
                                    <rect width="36" height="36" fill="#CBD5E1" />
                                    <circle cx="18" cy="13.5" r="6" fill="#FFFFFF" />
                                    <path
                                      d="M6.5 33.5C7.8 27.6 12.4 24 18 24C23.6 24 28.2 27.6 29.5 33.5"
                                      fill="#FFFFFF"
                                    />
                                  </svg>
                                )}
                              </span>
                              <b className="linkage-name-text">{cleanName}</b>
                            </div>
                          </td>
                          <td style={{ textAlign: 'center', verticalAlign: 'middle' }}>
                            <span
                              className={`role-badge mgr-role-hover-item ${isSenior ? 'senior' : 'junior'}`}
                              style={{
                                backgroundColor: roleSt.bg,
                                color: roleSt.text,
                                border: `1px solid ${roleSt.border}`,
                                fontWeight: isSenior ? 700 : 600,
                                fontSize: '13.5px'
                              }}
                            >
                              {roleText}
                            </span>
                          </td>
                          <td
                            style={{
                              textAlign: 'center',
                              verticalAlign: 'middle',
                              fontVariantNumeric: 'tabular-nums'
                            }}
                          >
                            <b>{assignedList.length}명</b>
                          </td>
                          <td style={{ textAlign: 'center', verticalAlign: 'middle' }}>
                            <span className={`mgr-presence-badge mgr-status-hover-item ${presenceClass}`}>
  <span className="mgr-presence-dot" aria-hidden="true" />
  <span>{presenceState}</span>
</span>
                          </td>
                          <td
                            style={{ textAlign: 'center', verticalAlign: 'middle' }}
                            onClick={(e) => e.stopPropagation()}
                          >
                            <button
                              type="button"
                              className={`profile-open-btn ${isSelected ? 'is-viewing' : ''}`}
                              onClick={() => setSelectedManagerId(m.id)}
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
            </div>
          </div>
        </div>

        <aside className="panel pm-inspector-panel mgr-detail-panel" aria-label="담당자 상세 보기">
          {selectedManager ? (
            <>
              <div className="pm-inspector-head mgr-detail-head">
                <div className="pm-inspector-profile">
                  <div
                    className="pm-inspector-avatar"
                    aria-label="담당자 프로필"
                    style={{
                      backgroundColor: '#e2e8f0',
                      color: '#ffffff',
                      display: 'flex',
                      alignItems: 'center',
                      justifyContent: 'center',
                      overflow: 'hidden',
                      padding: 0
                    }}
                  >
                    {resolveRowManagerPhoto(selectedManager) ? (
                      <img
                        src={resolveRowManagerPhoto(selectedManager)}
                        alt={stripRolePrefix(selectedManager.name) || '담당자'}
                        style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                      />
                    ) : (
                      <svg
                        viewBox="0 0 36 36"
                        width="100%"
                        height="100%"
                        fill="none"
                        xmlns="http://www.w3.org/2000/svg"
                      >
                        <rect width="36" height="36" fill="#CBD5E1" />
                        <circle cx="18" cy="13.5" r="6" fill="#FFFFFF" />
                        <path
                          d="M6.5 33.5C7.8 27.6 12.4 24 18 24C23.6 24 28.2 27.6 29.5 33.5"
                          fill="#FFFFFF"
                        />
                      </svg>
                    )}
                  </div>
                  <div>
                    <div className="pm-inspector-title-row">
                      <h2>{stripRolePrefix(selectedManager.name) || '담당자'}</h2>
                      <span
                        className="role-badge"
                        style={{
                          backgroundColor: getManagerRoleStyle(selectedManager.role).bg,
                          color: getManagerRoleStyle(selectedManager.role).text,
                          border: `1px solid ${getManagerRoleStyle(selectedManager.role).border}`,
                          fontWeight: 700
                        }}
                      >
                        {selectedManager.role || '매니저'}
                      </span>
                      {/* 상세보기 헤더 배지 */}
                      {(() => {
                        const detailState = getManagerPresenceState(selectedManager);
                        const detailClass =
                          detailState === '로그인'
                            ? 'is-online'
                            : detailState === '자리비움'
                            ? 'is-away'
                            : 'is-offline';
                        return (
                          <span className={`mgr-presence-badge ${detailClass}`}>
                            <span className="mgr-presence-dot" aria-hidden="true" />
                            <span>{detailState}</span>
                          </span>
                        );
                      })()}
                    </div>
                    <p className="muted" style={{ fontSize: '12.5px', margin: '4px 0 0' }}>
                      담당 참여자 {selectedManagerParticipants.length}명
                    </p>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '6px' }}>
                  <button
                    type="button"
                    className="secondary"
                    style={{ padding: '5px 10px', fontSize: '12.5px' }}
                    onClick={() => onOpenEdit?.(selectedManager, 'managers')}
                  >
                    수정
                  </button>
                  <button
                    type="button"
                    className="danger"
                    style={{ padding: '5px 10px', fontSize: '12.5px' }}
                    onClick={() => onDeleteRow?.(selectedManager.id)}
                  >
                    삭제
                  </button>
                </div>
              </div>

              <div className="pm-inspector-body mgr-detail-body-spaced">
                <div className="pm-info-section">
                  <h4>
                    <UserCheck size={15} /> 담당자 상세 정보
                  </h4>
                  <div className="summary-line">
                    <span>이름</span>
                    <b>{stripRolePrefix(selectedManager.name) || '-'}</b>
                  </div>
                  <div className="summary-line">
                    <span>역할</span>
                    <b>{selectedManager.role || '매니저'}</b>
                  </div>
                  <div className="summary-line">
                    <span>담당 인원</span>
                    <b>{selectedManagerParticipants.length}명</b>
                  </div>
                  <div className="summary-line">
                    <span>접속 상태</span>
                    <b>{getManagerPresenceState(selectedManager)}</b>
                  </div>
                </div>

                <div className="pm-info-section">
                  <button
                    type="button"
                    className="mgr-toggle-header-btn"
                    aria-expanded={assignedListOpen}
                    onClick={() => setAssignedListOpen((prev) => !prev)}
                  >
                    <span className="mgr-toggle-title">
                      <Users size={15} /> 담당 참여자 목록 ({selectedManagerParticipants.length}명)
                    </span>
                    <span className="mgr-toggle-indicator">
                      {assignedListOpen ? '접기 ▲' : '열기 ▼'}
                    </span>
                  </button>

                  {assignedListOpen && (
                    <div className="mgr-toggle-content">
                      {selectedManagerParticipants.length === 0 ? (
                        <Empty text="현재 배정된 참여자가 없습니다." />
                      ) : (
                        <div className="profile-history-stack">
                          {selectedManagerParticipants.map((pt) => {
                            const pMeta = parseParticipantMeta(pt);
                            return (
                              <div key={pt.id} className="profile-history-card">
                                <div className="profile-history-head">
                                  <b>{pt.name}</b>
                                  <span className="pill">
                                    {pt.cohort || '1기'} · {pMeta.program_type || '단기'}
                                  </span>
                                </div>
                                <p>상태: {normalizeParticipantStatus(pt.status)}</p>
                              </div>
                            );
                          })}
                        </div>
                      )}
                    </div>
                  )}
                </div>
              </div>
            </>
          ) : (
            <Empty text="담당자를 선택하면 상세 정보가 표시됩니다." />
          )}
        </aside>
      </div>
    </>
  );
}

function FollowupManagementSection({
  pageTitle,
  siteConfig,
  onSaveSettings,
  rows = [],
  allFollowups = [],
  allParticipants = [],
  allConsultations = [],
  cohortOptions = PARTICIPANT_COHORT_OPTIONS,
  currentUserName = '담당자',
  batchSortOpen = false,
  onToggleBatchSort,
  batchRules = [{ key: 'name', direction: 'asc' }],
  batchSortActive = false,
  onApplyBatchRules,
  onResetBatchRules,
  selectedIds = [],
  onToggleSelectId,
  onToggleSelectAllRows,
  onBulkDeleteRows,
  onOpenNew,
  onBulkSync,
  onUpdateFollowupRow
}) {
  const [searchQuery, setSearchQuery] = useState('');
  const [cohortFilter, setCohortFilter] = useState('ALL');
  const [typeFilter, setTypeFilter] = useState('ALL');
  const [programFilter, setProgramFilter] = useState('ALL');
  const [statusFilter, setStatusFilter] = useState('ALL');
  const [currentPage, setCurrentPage] = useState(1);
  const PAGE_SIZE = 7;

  const [activeRecordId, setActiveRecordId] = useState(null);
  const [detailDraft, setDetailDraft] = useState(null);
  const [hasInitializedFirstDetail, setHasInitializedFirstDetail] = useState(false);
  const noteTimerRef = useRef(null);

  useEffect(() => {
    return () => {
      if (noteTimerRef.current) clearTimeout(noteTimerRef.current);
    };
  }, []);

  // 수료 / 장기수료 / 조기수료(조기 수료) 참여자를 사후관리 연동 대상으로 포함
  const isCompletedForFollowup = (participant) => {
    const rawSt = String(participant?.status || '').trim();
    const normSt = normalizeParticipantStatus(rawSt);
    const compactRaw = rawSt.replace(/\s+/g, '');
    const compactNorm = normSt.replace(/\s+/g, '');
    return (
      ['수료', '장기수료', '조기수료', '조기 수료'].includes(rawSt) ||
      ['수료', '장기수료', '조기수료', '조기 수료'].includes(normSt) ||
      ['수료', '장기수료', '조기수료'].includes(compactRaw) ||
      ['수료', '장기수료', '조기수료'].includes(compactNorm)
    );
  };

  const completedParticipants = useMemo(() => {
    return (allParticipants || []).filter(isCompletedForFollowup);
  }, [allParticipants]);

  const completedParticipantNameSet = useMemo(() => {
    const set = new Set();
    completedParticipants.forEach((p) => {
      const nm = String(p?.name || '').trim().toLowerCase();
      if (nm) set.add(nm);
    });
    return set;
  }, [completedParticipants]);

  const resolveName = (item) => {
    const meta = parseFollowupRecord(item);
    if (meta.participant_name) return meta.participant_name;
    const matched = (allParticipants || []).find((p) => String(p.id) === String(item.participant_id));
    return matched?.name || '이름 미상';
  };

  const resolveCohort = (item, meta) => {
    const pName = meta.participant_name || resolveName(item);
    const matched = (allParticipants || []).find(
      (p) => String(p.name || '').trim() === String(pName || '').trim()
    );
    return matched?.cohort || meta.cohort || '1기';
  };

  const resolveType = (item, meta) => {
    const pName = meta.participant_name || resolveName(item);
    const matched = (allParticipants || []).find(
      (p) => String(p.name || '').trim() === String(pName || '').trim()
    );
    return matched?.program_type || meta.program_type || '단기';
  };

  const resolvePrograms = (item, meta) => {
    if (meta.programs && meta.programs.length > 0) return meta.programs;
    const pName = meta.participant_name || resolveName(item);
    const linked = (allConsultations || []).find((c) => {
      const lm = parseLinkageMeta(c);
      const cName = lm.participant_name || c.participant_name || '';
      return String(cName).trim() === String(pName).trim();
    });
    if (linked) {
      return parseLinkageMeta(linked).programs;
    }
    return [];
  };

  // [수료] 및 [장기수료] 참여자 기준 상단 사후관리 완료율 계산 (예: 40명 -> 전체 120회)
  const overviewStats = useMemo(() => {
    const eligibleFollowups = (allFollowups || []).filter((item) => {
      const pName = String(resolveName(item) || '').trim().toLowerCase();
      if (completedParticipantNameSet.size > 0) {
        return completedParticipantNameSet.has(pName);
      }
      return true;
    });

    const targetParticipantCount =
      completedParticipants.length > 0 ? completedParticipants.length : eligibleFollowups.length;
    const totalPossibleSessions = targetParticipantCount * 3;

    let completedSessions = 0;
    let actionNeededCount = 0;
    let round1Count = 0;
    let round2Count = 0;
    let round3Count = 0;

    eligibleFollowups.forEach((item) => {
      const meta = parseFollowupRecord(item);
      completedSessions += meta.completedCount;

      if (meta.completedCount >= 1 || meta.round1_date) round1Count += 1;
      if (meta.completedCount >= 2 || meta.round2_date) round2Count += 1;
      if (meta.completedCount >= 3 || meta.round3_date) round3Count += 1;

      if (
        meta.completedCount < 3 &&
        meta.next_due_date &&
        meta.next_due_date <= today
      ) {
        actionNeededCount += 1;
      }
    });

    const completionRate =
      totalPossibleSessions > 0
        ? Math.min(100, Math.round((completedSessions / totalPossibleSessions) * 100))
        : 0;

    const denom = Math.max(eligibleFollowups.length, 1);
    const round1Pct =
      eligibleFollowups.length > 0
        ? Math.min(100, Math.round((round1Count / denom) * 100))
        : 0;
    const round2Pct =
      eligibleFollowups.length > 0
        ? Math.min(100, Math.round((round2Count / denom) * 100))
        : 0;
    const round3Pct =
      eligibleFollowups.length > 0
        ? Math.min(100, Math.round((round3Count / denom) * 100))
        : 0;

    return {
      targetParticipantCount,
      completionRate,
      completedSessions,
      totalPossibleSessions,
      actionNeededCount,
      round1Count,
      round2Count,
      round3Count,
      round1Pct,
      round2Pct,
      round3Pct,
      recordTotal: eligibleFollowups.length
    };
  }, [allFollowups, completedParticipants, completedParticipantNameSet]);

  const eligibleRows = useMemo(() => {
    if (!completedParticipantNameSet.size) return rows;
    return rows.filter((item) => {
      const pName = String(resolveName(item) || '').trim().toLowerCase();
      return completedParticipantNameSet.has(pName);
    });
  }, [rows, completedParticipantNameSet]);

  const filterOptions = useMemo(() => {
    const cohorts = Array.from(
      new Set([
        ...(cohortOptions || PARTICIPANT_COHORT_OPTIONS),
        ...eligibleRows.map((r) => resolveCohort(r, parseFollowupRecord(r))).filter(Boolean)
      ])
    );
    const types = Array.from(
      new Set([
        ...PARTICIPANT_TYPE_OPTIONS,
        ...eligibleRows.map((r) => resolveType(r, parseFollowupRecord(r))).filter(Boolean)
      ])
    );
    const programs = [
      LINKAGE_PROGRAM_NONE,
      ...LINKAGE_SELECTABLE_PROGRAMS
    ];
    return { cohorts, types, programs };
  }, [cohortOptions, eligibleRows]);

  const filteredRows = useMemo(() => {
    const q = searchQuery.trim().toLowerCase();
    return eligibleRows.filter((item) => {
      const meta = parseFollowupRecord(item);
      const pName = resolveName(item);
      const cohortVal = resolveCohort(item, meta);
      const typeVal = resolveType(item, meta);
      const progList = resolvePrograms(item, meta);
      const progDisplay = formatProgramsDisplay(progList);

      const matchSearch =
        !q ||
        [
          pName,
          cohortVal,
          typeVal,
          progDisplay,
          `${meta.completedCount}/3회 완료`,
          `${meta.progressPercent}%`,
          formatSlashYMD(meta.latest_date),
          formatSlashYMD(meta.next_due_date),
          meta.note
        ]
          .filter(Boolean)
          .some((v) => String(v).toLowerCase().includes(q));

      const matchCohort = cohortFilter === 'ALL' || cohortVal === cohortFilter;
      const matchType = typeFilter === 'ALL' || typeVal === typeFilter;
      const matchProgram =
        programFilter === 'ALL' ||
        (programFilter === LINKAGE_PROGRAM_NONE
          ? progList.length === 0
          : progList.includes(programFilter));

      let matchStatus = true;
      if (statusFilter === '0') matchStatus = meta.completedCount === 0;
      else if (statusFilter === '1') matchStatus = meta.completedCount === 1;
      else if (statusFilter === '2') matchStatus = meta.completedCount === 2;
      else if (statusFilter === '3') matchStatus = meta.completedCount === 3;
      else if (statusFilter === 'DUE_SOON') {
        matchStatus =
          meta.completedCount < 3 &&
          Boolean(meta.next_due_date) &&
          meta.next_due_date <= today;
      }

      return matchSearch && matchCohort && matchType && matchProgram && matchStatus;
    });
  }, [eligibleRows, searchQuery, cohortFilter, typeFilter, programFilter, statusFilter]);

  const sortedFollowupRows = useMemo(() => {
    if (!batchSortActive || !Array.isArray(batchRules) || batchRules.length === 0) {
      return filteredRows;
    }
    return [...filteredRows].sort((a, b) => {
      const mA = parseFollowupRecord(a);
      const mB = parseFollowupRecord(b);
      const nA = resolveName(a);
      const nB = resolveName(b);
      const cA = resolveCohort(a, mA);
      const cB = resolveCohort(b, mB);
      const tA = resolveType(a, mA);
      const tB = resolveType(b, mB);

      for (const rule of batchRules) {
        const colKey = rule?.key;
        const mode = rule?.direction;
        if (!colKey || !mode || mode === 'none') continue;
        let diff = 0;
        if (colKey === 'name') {
          diff = String(nA || '').trim().localeCompare(String(nB || '').trim(), 'ko', {
            sensitivity: 'base'
          });
          if (mode === 'desc') diff = -diff;
        } else if (colKey === 'cohort') {
          const numA = extractCohortNumber(cA);
          const numB = extractCohortNumber(cB);
          diff =
            numA !== numB
              ? numA - numB
              : String(cA || '').localeCompare(String(cB || ''), 'ko', { sensitivity: 'base' });
          if (mode === 'desc') diff = -diff;
        } else if (colKey === 'program_type') {
          const mapObj =
            mode === 'type_long_first' ? TYPE_ORDER_LONG_FIRST : TYPE_ORDER_SHORT_FIRST;
          const rA = mapObj[String(tA || '').trim()] ?? 99;
          const rB = mapObj[String(tB || '').trim()] ?? 99;
          diff =
            rA !== rB
              ? rA - rB
              : String(tA || '').localeCompare(String(tB || ''), 'ko', { sensitivity: 'base' });
        } else if (colKey === 'latest_date') {
          diff = String(mA.latest_date || '').localeCompare(String(mB.latest_date || ''));
          if (mode === 'desc') diff = -diff;
        } else if (colKey === 'next_due_date') {
          diff = String(mA.next_due_date || '').localeCompare(String(mB.next_due_date || ''));
          if (mode === 'desc') diff = -diff;
        }
        if (diff !== 0) return diff;
      }
      return 0;
    });
  }, [filteredRows, batchSortActive, batchRules]);

  const hasActiveFilter =
    Boolean(searchQuery.trim()) ||
    cohortFilter !== 'ALL' ||
    typeFilter !== 'ALL' ||
    programFilter !== 'ALL' ||
    statusFilter !== 'ALL';

  const resetFilters = () => {
    setSearchQuery('');
    setCohortFilter('ALL');
    setTypeFilter('ALL');
    setProgramFilter('ALL');
    setStatusFilter('ALL');
    setCurrentPage(1);
  };

  useEffect(() => {
    setCurrentPage(1);
  }, [searchQuery, cohortFilter, typeFilter, programFilter, statusFilter, eligibleRows.length]);

  const totalPages = Math.max(1, Math.ceil(sortedFollowupRows.length / PAGE_SIZE));
  const safeCurrentPage = Math.min(currentPage, totalPages);

  const paginatedRows = useMemo(() => {
    const startIdx = (safeCurrentPage - 1) * PAGE_SIZE;
    return sortedFollowupRows.slice(startIdx, startIdx + PAGE_SIZE);
  }, [sortedFollowupRows, safeCurrentPage]);

  useEffect(() => {
    if (hasInitializedFirstDetail) return;
    if (paginatedRows.length > 0 && !detailDraft) {
      const firstRow = paginatedRows[0];
      const meta = parseFollowupRecord(firstRow);
      const pName = resolveName(firstRow);
      const cohortVal = resolveCohort(firstRow, meta);
      const typeVal = resolveType(firstRow, meta);
      const progList = resolvePrograms(firstRow, meta);
      const latestVal = meta.latest_date || '';
      setActiveRecordId(firstRow.id);
      setDetailDraft({
        id: firstRow.id,
        participant_name: pName,
        cohort: cohortVal,
        program_type: typeVal,
        programs: progList,
        completedCount: meta.completedCount,
        latest_date: latestVal,
        next_due_date: latestVal ? addOneMonthDate(latestVal) : '',
        round1_date: meta.round1_date || '',
        round2_date: meta.round2_date || '',
        round3_date: meta.round3_date || '',
        note: meta.note || ''
      });
      setHasInitializedFirstDetail(true);
    }
  }, [paginatedRows, detailDraft, hasInitializedFirstDetail]);

  const handleOpenDetail = (row) => {
    setHasInitializedFirstDetail(true);
    if (noteTimerRef.current) clearTimeout(noteTimerRef.current);
    if (activeRecordId === row.id && detailDraft) {
      setActiveRecordId(null);
      setDetailDraft(null);
      return;
    }
    const meta = parseFollowupRecord(row);
    const pName = resolveName(row);
    const cohortVal = resolveCohort(row, meta);
    const typeVal = resolveType(row, meta);
    const progList = resolvePrograms(row, meta);
    const latestVal = meta.latest_date || '';

    setActiveRecordId(row.id);
    setDetailDraft({
      id: row.id,
      participant_name: pName,
      cohort: cohortVal,
      program_type: typeVal,
      programs: progList,
      completedCount: meta.completedCount,
      latest_date: latestVal,
      next_due_date: latestVal ? addOneMonthDate(latestVal) : '',
      round1_date: meta.round1_date || '',
      round2_date: meta.round2_date || '',
      round3_date: meta.round3_date || '',
      note: meta.note || ''
    });
  };

  const commitImmediateUpdate = (nextDraft) => {
    if (!nextDraft || !onUpdateFollowupRow) return;
    const computedNextDue = nextDraft.latest_date
      ? addOneMonthDate(nextDraft.latest_date)
      : '';
    onUpdateFollowupRow(nextDraft.id, {
      participant_name: nextDraft.participant_name,
      cohort: nextDraft.cohort,
      program_type: nextDraft.program_type,
      programs: nextDraft.programs,
      completedCount: nextDraft.completedCount,
      latest_date: nextDraft.latest_date,
      next_due_date: computedNextDue,
      round1_date: nextDraft.round1_date,
      round2_date: nextDraft.round2_date,
      round3_date: nextDraft.round3_date,
      note: nextDraft.note,
      actorName: currentUserName
    });
  };

  const handleDetailLatestDateChange = (nextLatest) => {
    const norm = normalizeDateInput(nextLatest);
    setDetailDraft((prev) => {
      if (!prev) return prev;
      const next = {
        ...prev,
        latest_date: norm,
        next_due_date: norm ? addOneMonthDate(norm) : ''
      };
      commitImmediateUpdate(next);
      return next;
    });
  };

  const handleDetailCountChange = (nextCount) => {
    const clamped = Math.min(3, Math.max(0, Number(nextCount) || 0));
    setDetailDraft((prev) => {
      if (!prev) return prev;
      const next = {
        ...prev,
        completedCount: clamped
      };
      commitImmediateUpdate(next);
      return next;
    });
  };

  const toggleDetailProgram = (prog) => {
    setDetailDraft((prev) => {
      if (!prev) return prev;
      const exists = prev.programs.includes(prog);
      const nextProgs = exists
        ? prev.programs.filter((p) => p !== prog)
        : [...prev.programs, prog];
      const next = { ...prev, programs: nextProgs };
      commitImmediateUpdate(next);
      return next;
    });
  };

  const handleDetailNoteChange = (nextNote) => {
    setDetailDraft((prev) => {
      if (!prev) return prev;
      const next = { ...prev, note: nextNote };
      if (noteTimerRef.current) clearTimeout(noteTimerRef.current);
      noteTimerRef.current = setTimeout(() => {
        commitImmediateUpdate(next);
      }, 450);
      return next;
    });
  };

  const handleDetailNoteBlur = () => {
    if (noteTimerRef.current) {
      clearTimeout(noteTimerRef.current);
      noteTimerRef.current = null;
    }
    if (detailDraft) {
      commitImmediateUpdate(detailDraft);
    }
  };

  const percentMap = { 0: 0, 1: 33, 2: 67, 3: 100 };
  const draftPercent = detailDraft ? percentMap[detailDraft.completedCount] ?? 0 : 0;

  return (
    <div className="followup-page-shell">
      <div className="page-heading compact-heading">
        <div>
          <p className="eyebrow">FOLLOW-UP MANAGEMENT</p>
          <div style={{ display: 'inline-flex', alignItems: 'center', gap: '8px' }}>
            <h1 style={{ margin: 0 }}>{pageTitle || '사후관리'}</h1>
            <PageHelpBadge
              helpKey="followups"
              title="사후관리"
              defaultText="수료 및 장기수료 참여자 기준 사후관리 진행현황, 완료율 및 필요 인원을 확인하고 차수별 일자와 메모를 관리합니다."
              siteConfig={siteConfig}
              onSaveSettings={onSaveSettings}
            />
          </div>
          <p className="muted">
            [수료] 및 [장기수료] 참여자 기준 사후관리 진행현황, 완료율 및 필요 인원을 확인하고 관리합니다.
          </p>
        </div>

        <div className="page-actions-row">
          <button type="button" className="secondary" onClick={onBulkSync}>
            <RefreshCw size={15} /> 참여자 DB 일괄 연동
          </button>
          <button
  type="button"
  className={batchSortOpen ? 'primary' : 'secondary'}
  onClick={() => onToggleBatchSort?.()}
>
  <ArrowUpDown size={15} /> 열 일괄 정렬
</button>
          <button type="button" className="primary" onClick={onOpenNew}>
            <Plus size={16} /> 참여자 등록
          </button>
          {selectedIds.length > 0 && onBulkDeleteRows && (
            <button type="button" className="danger" onClick={onBulkDeleteRows}>
              <Trash2 size={15} /> 선택 {selectedIds.length}명 삭제
            </button>
          )}
        </div>
      </div>

      <div className="fu-top-overview-grid">
        <div className="fu-rate-card fu-hero-hoverable">
          <div className="fu-donut-large-wrap" aria-label={`사후관리 완료율 ${overviewStats.completionRate}%`}>
            {(() => {
              const r = 54;
              const circ = 2 * Math.PI * r;
              const dash = (overviewStats.completionRate / 100) * circ;
              return (
                <svg viewBox="0 0 138 138" width="138" height="138">
                  <circle
                    cx="69"
                    cy="69"
                    r={r}
                    fill="none"
                    stroke="rgba(30, 58, 138, 0.16)"
                    strokeWidth="18"
                  />
                  <circle
                    cx="69"
                    cy="69"
                    r={r}
                    fill="none"
                    stroke="#1e3a8a"
                    strokeWidth="18"
                    strokeLinecap="butt"
                    strokeDasharray={`${dash} ${circ}`}
                    transform="rotate(-90 69 69)"
                  />
                </svg>
              );
            })()}
          </div>

          <div className="fu-rate-col-right">
            <div className="fu-rate-title">사후관리 완료율</div>
            <div className="fu-rate-percent-large">
              {overviewStats.completionRate}
              <small>%</small>
            </div>
            <div className="fu-rate-sub">
              전체 {overviewStats.totalPossibleSessions}회 중 {overviewStats.completedSessions}회 완료
            </div>
          </div>
        </div>

        <div
          className="fu-need-card fu-hero-hoverable"
          onClick={() =>
            setStatusFilter((prev) => (prev === 'DUE_SOON' ? 'ALL' : 'DUE_SOON'))
          }
          title="클릭하여 사후관리 필요 인원 필터링"
        >
          <div className="fu-need-icon-flat" aria-hidden="true">
            <MessageSquareText size={34} />
          </div>
          <div className="fu-need-text-block">
            <div className="fu-need-title">사후관리 필요 인원</div>
            <div className="fu-need-count-large">
              {overviewStats.actionNeededCount}
              <small>명</small>
            </div>
            <div className="fu-need-caption">금일 기준</div>
          </div>
        </div>

        <div className="fu-progress-card fu-hero-hoverable">
          <div className="fu-progress-card-head">
            <h3>사후관리 진행현황</h3>
            <span>전체 {overviewStats.recordTotal}명 기준 (1차 · 2차 · 3차)</span>
          </div>

          <div className="fu-round-bars-list">
            <div
              className="fu-round-bar-row round-1 fu-sub-hoverable"
              onClick={() => setStatusFilter((prev) => (prev === '1' ? 'ALL' : '1'))}
              title="클릭하여 1차 사후관리 대상 필터링"
            >
              <div className="fu-round-bar-top">
                <span className="fu-round-bar-label">1차 사후관리</span>
                <span className="fu-round-bar-stat">
                  {overviewStats.round1Count}명 / {overviewStats.recordTotal}명 · <b>{overviewStats.round1Pct}%</b>
                </span>
              </div>
              <div className="fu-round-progress-track">
                <div
                  className="fu-round-progress-fill fill-1"
                  style={{ width: `${overviewStats.round1Pct}%` }}
                />
              </div>
            </div>

            <div
              className="fu-round-bar-row round-2 fu-sub-hoverable"
              onClick={() => setStatusFilter((prev) => (prev === '2' ? 'ALL' : '2'))}
              title="클릭하여 2차 사후관리 대상 필터링"
            >
              <div className="fu-round-bar-top">
                <span className="fu-round-bar-label">2차 사후관리</span>
                <span className="fu-round-bar-stat">
                  {overviewStats.round2Count}명 / {overviewStats.recordTotal}명 · <b>{overviewStats.round2Pct}%</b>
                </span>
              </div>
              <div className="fu-round-progress-track">
                <div
                  className="fu-round-progress-fill fill-2"
                  style={{ width: `${overviewStats.round2Pct}%` }}
                />
              </div>
            </div>

            <div
              className="fu-round-bar-row round-3 fu-sub-hoverable"
              onClick={() => setStatusFilter((prev) => (prev === '3' ? 'ALL' : '3'))}
              title="클릭하여 3차 사후관리 대상 필터링"
            >
              <div className="fu-round-bar-top">
                <span className="fu-round-bar-label">3차 사후관리</span>
                <span className="fu-round-bar-stat">
                  {overviewStats.round3Count}명 / {overviewStats.recordTotal}명 · <b>{overviewStats.round3Pct}%</b>
                </span>
              </div>
              <div className="fu-round-progress-track">
                <div
                  className="fu-round-progress-fill fill-3"
                  style={{ width: `${overviewStats.round3Pct}%` }}
                />
              </div>
            </div>
          </div>
        </div>
      </div>

      <div className="crm-filter-bar">
        <div className="search">
          <Search size={17} />
          <input
            value={searchQuery}
            onChange={(e) => setSearchQuery(e.target.value)}
            placeholder="이름, 기수, 유형, 연계 프로그램, 회차, 날짜 검색..."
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
          aria-label="연계 프로그램 필터"
          value={programFilter}
          onChange={(e) => setProgramFilter(e.target.value)}
        >
          <option value="ALL">연계 프로그램 전체</option>
          {filterOptions.programs.map((prog) => (
            <option key={prog} value={prog}>
              {prog}
            </option>
          ))}
        </select>

        <select
          className="crm-filter-select"
          aria-label="사후관리 현황 필터"
          value={statusFilter}
          onChange={(e) => setStatusFilter(e.target.value)}
        >
          {FOLLOWUP_STATUS_FILTERS.map((sf) => (
            <option key={sf.key} value={sf.key}>
              {sf.label}
            </option>
          ))}
        </select>

        {hasActiveFilter && (
          <button type="button" className="text-button" onClick={resetFilters}>
            필터 초기화
          </button>
        )}
      </div>

      {batchSortOpen && (
  <PriorityBatchSortBar
    columns={[
      { key: 'name', label: '이름', type: 'default' },
      { key: 'cohort', label: '기수', type: 'default' },
      { key: 'program_type', label: '유형', type: 'program_type' },
      { key: 'latest_date', label: '최근 작성일', type: 'default' },
      { key: 'next_due_date', label: '다음 예정일', type: 'default' }
    ]}
    rules={batchRules}
    active={batchSortActive}
    onChange={(next) => onApplyBatchRules?.(next)}
    onReset={() => onResetBatchRules?.()}
  />
)}

      <div className={`pm-split-workspace fu-split-layout ${detailDraft ? 'has-inspector' : ''}`}>
        <div className="table-wrap grid-lined-wrap pm-table-box">
          <div className="pm-table-scroll-area">
            <table className="grid-lined-table fu-main-table" style={{ textAlign: 'center', width: '100%' }}>
              <thead>
                <tr>
                  <th style={{ width: '34px', textAlign: 'center', verticalAlign: 'middle', whiteSpace: 'nowrap' }}>
                    <input
                      type="checkbox"
                      aria-label="전체 선택"
                      checked={
                        paginatedRows.length > 0 &&
                        paginatedRows.every((r) => selectedIds.includes(r.id))
                      }
                      onChange={() => onToggleSelectAllRows?.(paginatedRows)}
                    />
                  </th>
                  <th style={{ width: '54px', textAlign: 'center', verticalAlign: 'middle', whiteSpace: 'nowrap' }}>순번</th>
                  <th style={{ textAlign: 'center', verticalAlign: 'middle', whiteSpace: 'nowrap' }}>이름</th>
                  <th style={{ textAlign: 'center', verticalAlign: 'middle', whiteSpace: 'nowrap' }}>기수</th>
                  <th style={{ textAlign: 'center', verticalAlign: 'middle', whiteSpace: 'nowrap' }}>유형</th>
                  <th style={{ textAlign: 'center', verticalAlign: 'middle', whiteSpace: 'nowrap' }}>연계 프로그램</th>
                  <th style={{ width: '165px', textAlign: 'center', verticalAlign: 'middle', whiteSpace: 'nowrap' }}>사후관리 현황</th>
                  <th style={{ textAlign: 'center', verticalAlign: 'middle', whiteSpace: 'nowrap' }}>최근 작성일</th>
                  <th style={{ textAlign: 'center', verticalAlign: 'middle', whiteSpace: 'nowrap' }}>다음 예정일</th>
                  <th style={{ width: '60px', textAlign: 'center', verticalAlign: 'middle', whiteSpace: 'nowrap' }}>상세</th>
                </tr>
              </thead>
              <tbody>
                {paginatedRows.length === 0 ? (
                  <tr>
                    <td colSpan={10} className="empty">
                      조건에 일치하는 [수료] 및 [장기수료] 참여자가 없습니다.
                    </td>
                  </tr>
                ) : (
                  paginatedRows.map((row, idx) => {
                    const meta = parseFollowupRecord(row);
                    const pName = resolveName(row);
                    const cohortVal = resolveCohort(row, meta);
                    const typeVal = resolveType(row, meta);
                    const progList = resolvePrograms(row, meta);
                    const rowNum = (safeCurrentPage - 1) * PAGE_SIZE + idx + 1;
                    const isChecked = selectedIds.includes(row.id);
                    const isDetailOpen = activeRecordId === row.id && Boolean(detailDraft);
                    const cohortSt = getCohortStyle(cohortVal);
                    const typeSt = getParticipantTypeStyle(typeVal);

                    const autoNextDue = meta.latest_date
                      ? addOneMonthDate(meta.latest_date)
                      : '';

                    return (
                      <tr
                        key={row.id}
                        className={`clickable-row ${isDetailOpen ? 'active-row' : ''} ${
                          isChecked ? 'selected-row' : ''
                        }`}
                        onClick={() => handleOpenDetail(row)}
                      >
                        <td
                          style={{ textAlign: 'center', verticalAlign: 'middle' }}
                          onClick={(e) => e.stopPropagation()}
                        >
                          <input
                            type="checkbox"
                            aria-label={`${pName} 선택`}
                            checked={isChecked}
                            onChange={() => onToggleSelectId?.(row.id)}
                          />
                        </td>
                        <td
                          style={{
                            textAlign: 'center',
                            verticalAlign: 'middle',
                            color: '#64748b',
                            fontWeight: 600,
                            fontVariantNumeric: 'tabular-nums',
                            whiteSpace: 'nowrap',
                            wordBreak: 'keep-all'
                          }}
                        >
                          {rowNum}
                        </td>
                        <td style={{ textAlign: 'center', verticalAlign: 'middle', paddingInline: '6px' }}>
                          <div className="linkage-name-cell fu-name-hover-item">
                            <span className="linkage-profile-circle" aria-hidden="true">
                              <svg
                                viewBox="0 0 36 36"
                                width="100%"
                                height="100%"
                                fill="none"
                                xmlns="http://www.w3.org/2000/svg"
                              >
                                <rect width="36" height="36" fill="#CBD5E1" />
                                <circle cx="18" cy="13.5" r="6" fill="#FFFFFF" />
                                <path
                                  d="M6.5 33.5C7.8 27.6 12.4 24 18 24C23.6 24 28.2 27.6 29.5 33.5"
                                  fill="#FFFFFF"
                                />
                              </svg>
                            </span>
                            <b className="linkage-name-text">{pName || '-'}</b>
                          </div>
                        </td>
                        <td style={{ textAlign: 'center', verticalAlign: 'middle' }}>
                          <span
                            className="type-color-badge pm-pill-hover"
                            style={{
                              backgroundColor: cohortSt.bg,
                              color: cohortSt.text,
                              borderColor: cohortSt.border
                            }}
                          >
                            {cohortVal}
                          </span>
                        </td>
                        <td style={{ textAlign: 'center', verticalAlign: 'middle' }}>
                          <span
                            className="type-color-badge pm-pill-hover"
                            style={{
                              backgroundColor: typeSt.bg,
                              color: typeSt.text,
                              borderColor: typeSt.border
                            }}
                          >
                            {typeVal}
                          </span>
                        </td>
                        <td style={{ textAlign: 'center', verticalAlign: 'middle' }}>
                          <div className="fu-prog-badges-cell">
                            {progList.length === 0 ? (
                              <span
                                className="type-color-badge"
                                style={{
                                  backgroundColor: getProgramStyle(LINKAGE_PROGRAM_NONE).bg,
                                  color: getProgramStyle(LINKAGE_PROGRAM_NONE).text,
                                  borderColor: getProgramStyle(LINKAGE_PROGRAM_NONE).border,
                                  fontSize: '12px'
                                }}
                              >
                                {LINKAGE_PROGRAM_NONE}
                              </span>
                            ) : (
                              progList.map((prog) => {
                                const pSt = getProgramStyle(prog);
                                return (
                                  <span
                                    key={prog}
                                    className="type-color-badge"
                                    style={{
                                      backgroundColor: pSt.bg,
                                      color: pSt.text,
                                      borderColor: pSt.border,
                                      fontSize: '12px'
                                    }}
                                  >
                                    {prog}
                                  </span>
                                );
                              })
                            )}
                          </div>
                        </td>
                        <td style={{ textAlign: 'center', verticalAlign: 'middle', whiteSpace: 'nowrap', paddingInline: '8px' }}>
                          <div className="fu-status-bar-cell" style={{ minWidth: '132px', maxWidth: '160px', margin: '0 auto' }}>
                            <div className="fu-status-bar-top">
                              <span className="fu-status-count-text" style={{ fontSize: '12px' }}>
                                {meta.completedCount}/3회
                              </span>
                              <span className="fu-status-pct-text" style={{ fontSize: '12px' }}>
                                {meta.progressPercent}%
                              </span>
                            </div>
                            <div className="fu-status-mini-track" style={{ height: '6px' }}>
                              <div
                                className={`fu-status-mini-fill ${
                                  meta.completedCount === 0
                                    ? 'bar-none'
                                    : meta.completedCount === 1
                                    ? 'bar-start'
                                    : meta.completedCount === 2
                                    ? 'bar-mid'
                                    : 'bar-full'
                                }`}
                                style={{ width: `${meta.progressPercent}%` }}
                              />
                            </div>
                          </div>
                        </td>
                        <td style={{ textAlign: 'center', verticalAlign: 'middle', whiteSpace: 'nowrap', fontSize: '13.5px' }}>
                          {formatSlashYMD(meta.latest_date)}
                        </td>
                        <td style={{ textAlign: 'center', verticalAlign: 'middle', whiteSpace: 'nowrap', fontSize: '13.5px' }}>
                          {meta.completedCount < 3 ? formatSlashYMD(autoNextDue) : '-'}
                        </td>
                        <td
                          style={{ textAlign: 'center', verticalAlign: 'middle' }}
                          onClick={(e) => e.stopPropagation()}
                        >
                          <button
                            type="button"
                            className={`profile-open-btn ${isDetailOpen ? 'is-viewing' : ''}`}
                            onClick={() => handleOpenDetail(row)}
                          >
                            상세
                          </button>
                        </td>
                      </tr>
                    );
                  })
                )}
              </tbody>
            </table>
          </div>

          <div className="pm-table-footer">
            <span>
              총 <b>{sortedFollowupRows.length}</b>명 (수료·장기수료 {completedParticipants.length}명 기준)
            </span>

            <div className="pm-pagination" role="navigation" aria-label="사후관리 목록 페이지 이동">
              <button
                type="button"
                className="pm-page-btn"
                disabled={safeCurrentPage <= 1}
                onClick={() => setCurrentPage((prev) => Math.max(1, prev - 1))}
                aria-label="이전 페이지"
              >
                <ChevronLeft size={15} />
              </button>

              {Array.from({ length: totalPages }, (_, idx) => idx + 1).map((pageNum) => (
                <button
                  key={pageNum}
                  type="button"
                  className={`pm-page-btn ${safeCurrentPage === pageNum ? 'active' : ''}`}
                  onClick={() => setCurrentPage(pageNum)}
                >
                  {pageNum}
                </button>
              ))}

              <button
                type="button"
                className="pm-page-btn"
                disabled={safeCurrentPage >= totalPages}
                onClick={() => setCurrentPage((prev) => Math.min(totalPages, prev + 1))}
                aria-label="다음 페이지"
              >
                <ChevronRight size={15} />
              </button>
            </div>
          </div>
        </div>

        {detailDraft && (
          <aside className="panel pm-inspector-panel fu-detail-drawer" aria-label="사후관리 상세 보기 및 수정">
            <div className="pm-inspector-head">
              <div className="pm-inspector-profile">
                <div
                  className="pm-inspector-avatar"
                  aria-label="기본 프로필"
                  style={{
                    backgroundColor: '#e2e8f0',
                    color: '#ffffff',
                    display: 'flex',
                    alignItems: 'center',
                    justifyContent: 'center',
                    overflow: 'hidden'
                  }}
                >
                  <svg
                    viewBox="0 0 36 36"
                    width="100%"
                    height="100%"
                    fill="none"
                    xmlns="http://www.w3.org/2000/svg"
                  >
                    <rect width="36" height="36" fill="#CBD5E1" />
                    <circle cx="18" cy="13.5" r="6" fill="#FFFFFF" />
                    <path
                      d="M6.5 33.5C7.8 27.6 12.4 24 18 24C23.6 24 28.2 27.6 29.5 33.5"
                      fill="#FFFFFF"
                    />
                  </svg>
                </div>
                <div>
                  <div className="pm-inspector-title-row">
                    <h2>{detailDraft.participant_name}</h2>
                    {detailDraft.cohort && (
                      <span
                        className="type-color-badge"
                        style={{
                          backgroundColor: getCohortStyle(detailDraft.cohort).bg,
                          color: getCohortStyle(detailDraft.cohort).text,
                          borderColor: getCohortStyle(detailDraft.cohort).border
                        }}
                      >
                        {detailDraft.cohort}
                      </span>
                    )}
                    {detailDraft.program_type && (
                      <span
                        className="type-color-badge"
                        style={{
                          backgroundColor: getParticipantTypeStyle(detailDraft.program_type).bg,
                          color: getParticipantTypeStyle(detailDraft.program_type).text,
                          borderColor: getParticipantTypeStyle(detailDraft.program_type).border
                        }}
                      >
                        {detailDraft.program_type}
                      </span>
                    )}
                  </div>
                  <p className="muted" style={{ fontSize: 12.5, margin: '4px 0 0' }}>
                    현재 {detailDraft.completedCount} / 3회 ({draftPercent}%)
                    {detailDraft.completedCount < 3 && (
                      <> ㆍ 다음 예정일 : {formatSlashYMD(detailDraft.next_due_date)}</>
                    )}
                  </p>
                </div>
              </div>

              <button
                type="button"
                className="icon-btn"
                title="상세 패널 닫기"
                onClick={() => {
                  if (noteTimerRef.current) {
                    clearTimeout(noteTimerRef.current);
                    noteTimerRef.current = null;
                    commitImmediateUpdate(detailDraft);
                  }
                  setDetailDraft(null);
                  setActiveRecordId(null);
                }}
              >
                <X size={18} />
              </button>
            </div>

            <div className="pm-inspector-body">
              <div className="fu-detail-form">
                <div className="fu-field">
                  <span>연계 프로그램</span>
                  <div className="fu-drawer-prog-list">
                    {LINKAGE_SELECTABLE_PROGRAMS.map((prog) => {
                      const checked = detailDraft.programs.includes(prog);
                      return (
                        <button
                          key={prog}
                          type="button"
                          className={`fu-drawer-prog-btn ${checked ? 'is-on' : ''}`}
                          onClick={() => toggleDetailProgram(prog)}
                        >
                          {checked ? '✓ ' : '+ '}
                          {prog}
                        </button>
                      );
                    })}
                  </div>
                </div>

                <div className="fu-field-row-2">
                  <label className="fu-field">
                    <span>사후관리 횟수</span>
                    <select
                      value={detailDraft.completedCount}
                      onChange={(e) => handleDetailCountChange(e.target.value)}
                    >
                      <option value={0}>0 / 3회 완료 (0%)</option>
                      <option value={1}>1 / 3회 완료 (33%)</option>
                      <option value={2}>2 / 3회 완료 (67%)</option>
                      <option value={3}>3 / 3회 완료 (100%)</option>
                    </select>
                  </label>

                  <label className="fu-field">
                    <span>완료율</span>
                    <input type="text" readOnly value={`${draftPercent}%`} className="fu-readonly-box" />
                  </label>
                </div>

                <div className="fu-field-row-2">
                  <label className="fu-field">
                    <span>최근 작성일 (연/월/일)</span>
                    <input
                      type="date"
                      value={detailDraft.latest_date || ''}
                      onChange={(e) => handleDetailLatestDateChange(e.target.value)}
                    />
                    <small className="fu-helper-date">
                      표기: {formatSlashYMD(detailDraft.latest_date)}
                    </small>
                  </label>

                  <label className="fu-field">
                    <span>다음 예정일 (1개월 뒤 자동)</span>
                    <input
                      type="text"
                      readOnly
                      value={detailDraft.completedCount < 3 ? formatSlashYMD(detailDraft.next_due_date) : ''}
                      className="fu-readonly-box"
                    />
                    <small className="fu-helper-date">
                      {detailDraft.completedCount < 3 ? '작성일 + 1개월 자동 산출' : '3/3회 완료 (100%)'}
                    </small>
                  </label>
                </div>

                <label className="fu-field">
                  <span>사후관리 메모 / 상담 기록</span>
                  <textarea
                    rows={4}
                    value={detailDraft.note}
                    onChange={(e) => handleDetailNoteChange(e.target.value)}
                    onBlur={handleDetailNoteBlur}
                    placeholder="사후관리 진행 내용 및 특이사항을 입력하세요. (입력 시 자동 반영)"
                  />
                </label>
              </div>
            </div>
          </aside>
        )}
      </div>
    </div>
  );
}

export default App;