import React, { useEffect, useMemo, useRef, useState } from 'react';
import {
  LogIn,
  UserPlus,
  AlertCircle,
  CheckCircle2,
  X,
  Lock,
  RefreshCw,
  Image as ImageIcon,
  Camera,
  Trash2
} from 'lucide-react';

const LOGIN_ICON_STORAGE_KEY = 'cheongdoji_login_logo_img_v1';
const LOGIN_BG_STORAGE_KEY = 'cheongdoji_login_bg_img_v1';

export const nameToAuthEmail = (rawName) => {
  const clean = String(rawName || '').trim().replace(/\s+/g, '');
  const encoded = Array.from(clean)
    .map((ch) => ch.codePointAt(0).toString(16))
    .join('_');
  return `u_${encoded}@cheongdoji.local`;
};

const stripRolePrefix = (rawName) =>
  String(rawName || '')
    .replace(/^\[(선임\s*매니저|매니저)\]\s*/g, '')
    .replace(/^(선임\s*매니저|매니저)\s+/g, '')
    .trim();

function FullCircleProfileIcon() {
  return (
    <svg
      viewBox="0 0 64 64"
      width="100%"
      height="100%"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      aria-hidden="true"
    >
      <circle cx="32" cy="22" r="10.5" fill="currentColor" fillOpacity="0.9" />
      <path
        d="M8 60C10.2 45.8 19.8 36.5 32 36.5C44.2 36.5 53.8 45.8 56 60C49.2 62.6 40.8 64 32 64C23.2 64 14.8 62.6 8 60Z"
        fill="currentColor"
        fillOpacity="0.9"
      />
    </svg>
  );
}

// 이미지 압축 후 DataURL 변환
const readAndCompressImage = (file, maxSide = 1600, quality = 0.85) =>
  new Promise((resolve) => {
    if (!file || !file.type.startsWith('image/')) {
      resolve('');
      return;
    }
    const reader = new FileReader();
    reader.onload = () => {
      const img = new Image();
      img.onload = () => {
        const scale =
          Math.max(img.width, img.height) > maxSide
            ? maxSide / Math.max(img.width, img.height)
            : 1;
        const canvas = document.createElement('canvas');
        canvas.width = Math.max(1, Math.round(img.width * scale));
        canvas.height = Math.max(1, Math.round(img.height * scale));
        const ctx = canvas.getContext('2d');
        ctx.drawImage(img, 0, 0, canvas.width, canvas.height);
        resolve(canvas.toDataURL('image/jpeg', quality));
      };
      img.onerror = () => resolve(String(reader.result || ''));
      img.src = String(reader.result || '');
    };
    reader.readAsDataURL(file);
  });

export default function AuthScreen({ supabase, brandTitle = '전북청년도전지원사업단', siteConfig,
  onSaveSettings }) {
  const [managers, setManagers] = useState([]);
  const [loadingManagers, setLoadingManagers] = useState(true);

  const [selectedManager, setSelectedManager] = useState(null);
  const [password, setPassword] = useState('');
  const [authLoading, setAuthLoading] = useState(false);
  const [modalError, setModalError] = useState('');

  const [signupModalOpen, setSignupModalOpen] = useState(false);
  const [signupName, setSignupName] = useState('');
  const [signupRole, setSignupRole] = useState('매니저');
  const [signupPassword, setSignupPassword] = useState('');
  const [signupPasswordConfirm, setSignupPasswordConfirm] = useState('');
  const [signupError, setSignupError] = useState('');
  const [signupNotice, setSignupNotice] = useState('');

  // 좌상단 아이콘 클릭 시 여는 커스텀 첨부 메뉴/모달 상태
  const [visualPickerOpen, setVisualPickerOpen] = useState(false);
  const PROFILE_PHOTOS_STORAGE_KEY = 'cheongdoji_profile_photos_by_user_v1';

  const [customLogoImg, setCustomLogoImg] = useState(() => {
    if (siteConfig?.dashboard_config?.login_logo_image) {
      return siteConfig.dashboard_config.login_logo_image;
    }
    try {
      return localStorage.getItem(LOGIN_ICON_STORAGE_KEY) || '';
    } catch (_) {
      return '';
    }
  });

  const [customBgImg, setCustomBgImg] = useState(() => {
    if (siteConfig?.dashboard_config?.login_bg_image) {
      return siteConfig.dashboard_config.login_bg_image;
    }
    try {
      return localStorage.getItem(LOGIN_BG_STORAGE_KEY) || '';
    } catch (_) {
      return '';
    }
  });

  const [profilePhotosByUser, setProfilePhotosByUser] = useState(() => {
    const raw = siteConfig?.dashboard_config?.profile_photos_by_user;
    if (raw && typeof raw === 'object' && Object.keys(raw).length > 0) {
      return raw;
    }
    try {
      const cached = localStorage.getItem(PROFILE_PHOTOS_STORAGE_KEY);
      if (cached) {
        const parsed = JSON.parse(cached);
        if (parsed && typeof parsed === 'object') return parsed;
      }
    } catch (_) {}
    return {};
  });

  useEffect(() => {
    const nextLogo = siteConfig?.dashboard_config?.login_logo_image;
    if (typeof nextLogo === 'string' && nextLogo) {
      setCustomLogoImg(nextLogo);
      try {
        localStorage.setItem(LOGIN_ICON_STORAGE_KEY, nextLogo);
      } catch (_) {}
    }

    const nextBg = siteConfig?.dashboard_config?.login_bg_image;
    if (typeof nextBg === 'string' && nextBg) {
      setCustomBgImg(nextBg);
      try {
        localStorage.setItem(LOGIN_BG_STORAGE_KEY, nextBg);
      } catch (_) {}
    }

    const rawPhotos = siteConfig?.dashboard_config?.profile_photos_by_user;
    if (rawPhotos && typeof rawPhotos === 'object' && Object.keys(rawPhotos).length > 0) {
      setProfilePhotosByUser(rawPhotos);
      try {
        localStorage.setItem(PROFILE_PHOTOS_STORAGE_KEY, JSON.stringify(rawPhotos));
      } catch (_) {}
    }
  }, [
    siteConfig?.dashboard_config?.login_logo_image,
    siteConfig?.dashboard_config?.login_bg_image,
    siteConfig?.dashboard_config?.profile_photos_by_user
  ]);

  const getManagerPhoto = (mgr) => {
    if (!mgr) return '';
    if (mgr.user_id && profilePhotosByUser[mgr.user_id]) {
      return profilePhotosByUser[mgr.user_id];
    }
    return '';
  };

  const logoFileInputRef = useRef(null);
  const bgFileInputRef = useRef(null);

// 로그인 화면에 머물러 있을 때도 다른 PC에서 변경한 이미지를 실시간 수신
  useEffect(() => {
    if (!supabase) return;
    let active = true;

    const applyDashVisuals = (dash) => {
      if (!dash || !active) return;
      const logo = typeof dash.login_logo_image === 'string' ? dash.login_logo_image : '';
      const bg = typeof dash.login_bg_image === 'string' ? dash.login_bg_image : '';
      const photos =
        dash.profile_photos_by_user && typeof dash.profile_photos_by_user === 'object'
          ? dash.profile_photos_by_user
          : {};

      setCustomLogoImg(logo);
      setCustomBgImg(bg);
      setProfilePhotosByUser(photos);

      try {
        if (logo) localStorage.setItem(LOGIN_ICON_STORAGE_KEY, logo);
        else localStorage.removeItem(LOGIN_ICON_STORAGE_KEY);

        if (bg) localStorage.setItem(LOGIN_BG_STORAGE_KEY, bg);
        else localStorage.removeItem(LOGIN_BG_STORAGE_KEY);

        localStorage.setItem(PROFILE_PHOTOS_STORAGE_KEY, JSON.stringify(photos));
      } catch (_) {}
    };

    // 1) 페이지 열리자마자 Supabase에서 즉시 조회
    supabase
      .from('site_settings')
      .select('dashboard_config')
      .eq('id', 'default')
      .maybeSingle()
      .then(({ data, error }) => {
        if (!error && data?.dashboard_config) {
          applyDashVisuals(data.dashboard_config);
        }
      });

    // 2) 실시간 변경 수신
    const channel = supabase
      .channel('auth-screen-site-settings-live')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'site_settings', filter: 'id=eq.default' },
        (payload) => {
          applyDashVisuals(payload?.new?.dashboard_config);
        }
      )
      .subscribe();

    return () => {
      active = false;
      supabase.removeChannel(channel);
    };
  }, [supabase]);

const saveLoginVisualsToDB = async (patchFields) => {
    if (onSaveSettings && siteConfig) {
      await onSaveSettings({
        ...siteConfig,
        dashboard_config: {
          ...(siteConfig.dashboard_config || {}),
          ...patchFields
        }
      });
      return;
    }
    if (!supabase) return;
    const { data: latest } = await supabase
      .from('site_settings')
      .select('*')
      .eq('id', 'default')
      .maybeSingle();

    const mergedDash = {
      ...(latest?.dashboard_config || {}),
      ...patchFields
    };

    await supabase.from('site_settings').upsert(
      {
        id: 'default',
        brand_title: latest?.brand_title || brandTitle,
        dashboard_config: mergedDash,
        updated_at: new Date().toISOString()
      },
      { onConflict: 'id' }
    );
  };

  const handleLogoFileChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const encoded = await readAndCompressImage(file, 320, 0.9);
    if (!encoded) return;
    setCustomLogoImg(encoded);
    await saveLoginVisualsToDB({ login_logo_image: encoded });
  };

  const handleBgFileChange = async (e) => {
    const file = e.target.files?.[0];
    e.target.value = '';
    if (!file) return;
    const encoded = await readAndCompressImage(file, 1600, 0.82);
    if (!encoded) return;
    setCustomBgImg(encoded);
    await saveLoginVisualsToDB({ login_bg_image: encoded });
  };

  const handleResetLogoImg = async () => {
    setCustomLogoImg('');
    try {
      localStorage.removeItem(LOGIN_ICON_STORAGE_KEY);
    } catch (_) {}
    await saveLoginVisualsToDB({ login_logo_image: '' });
  };

  const handleResetBgImg = async () => {
    setCustomBgImg('');
    try {
      localStorage.removeItem(LOGIN_BG_STORAGE_KEY);
    } catch (_) {}
    await saveLoginVisualsToDB({ login_bg_image: '' });
  };

  const fetchManagers = async () => {
    if (!supabase) {
      setLoadingManagers(false);
      return;
    }
    setLoadingManagers(true);
    const { data, error } = await supabase
      .from('managers')
      .select('*')
      .order('created_at', { ascending: true });

    if (!error && Array.isArray(data)) {
      setManagers(data);
    }
    setLoadingManagers(false);
  };

  useEffect(() => {
    fetchManagers();

    if (!supabase) return;
    const channel = supabase
      .channel('auth-screen-managers-live')
      .on(
        'postgres_changes',
        { event: '*', schema: 'public', table: 'managers' },
        () => {
          fetchManagers();
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [supabase]);

  const sortedManagers = useMemo(() => {
    return [...managers].sort((a, b) => {
      const roleA = String(a.role || '').replace(/\s+/g, '') === '선임매니저' ? 0 : 1;
      const roleB = String(b.role || '').replace(/\s+/g, '') === '선임매니저' ? 0 : 1;
      if (roleA !== roleB) return roleA - roleB;
      return stripRolePrefix(a.name).localeCompare(stripRolePrefix(b.name), 'ko');
    });
  }, [managers]);

  const checkIsOnline = (mgr) => {
    if (!mgr) return false;
    if (mgr.is_logged_in === true || mgr.online === true) {
      if (mgr.last_seen_at) {
        const diffMs = Date.now() - new Date(mgr.last_seen_at).getTime();
        if (!Number.isNaN(diffMs) && diffMs > 5 * 60 * 1000) return false;
      }
      return true;
    }
    return false;
  };

  const handleSelectProfile = (mgr) => {
    setSelectedManager(mgr);
    setPassword('');
    setModalError('');
  };

  const handleCloseLoginModal = () => {
    if (authLoading) return;
    setSelectedManager(null);
    setPassword('');
    setModalError('');
  };

  useEffect(() => {
    const onKeyDown = (e) => {
      if (e.key === 'Escape') {
        if (visualPickerOpen) setVisualPickerOpen(false);
        if (selectedManager && !authLoading) handleCloseLoginModal();
        if (signupModalOpen && !authLoading) setSignupModalOpen(false);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [visualPickerOpen, selectedManager, signupModalOpen, authLoading]);

  const handleProfileLoginSubmit = async (e) => {
    e.preventDefault();
    if (!selectedManager || !supabase) return;

    if (!password) {
      setModalError('비밀번호를 입력해 주세요.');
      return;
    }

    const cleanName = stripRolePrefix(selectedManager.name);
    const loginEmail =
      selectedManager.email && String(selectedManager.email).trim()
        ? String(selectedManager.email).trim()
        : nameToAuthEmail(cleanName);

    setModalError('');
    setAuthLoading(true);

    try {
      const { error: signInError } = await supabase.auth.signInWithPassword({
        email: loginEmail,
        password
      });

      if (signInError) {
        if (/Invalid login credentials/i.test(signInError.message)) {
          setModalError('비밀번호가 일치하지 않습니다. 다시 확인해 주세요.');
        } else {
          setModalError(signInError.message);
        }
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const handleSignupSubmit = async (e) => {
    e.preventDefault();
    setSignupError('');
    setSignupNotice('');

    const trimmedName = signupName.trim();
    if (!trimmedName) {
      setSignupError('담당자 이름(아이디)을 입력해 주세요.');
      return;
    }
    if (!signupPassword) {
      setSignupError('비밀번호를 입력해 주세요.');
      return;
    }
    if (signupPassword !== signupPasswordConfirm) {
      setSignupError('비밀번호 확인이 일치하지 않습니다.');
      return;
    }

    const email = nameToAuthEmail(trimmedName);
    setAuthLoading(true);

    try {
      const { data, error: signUpError } = await supabase.auth.signUp({
        email,
        password: signupPassword,
        options: {
          data: {
            full_name: trimmedName,
            role: signupRole
          }
        }
      });

      if (signUpError) {
        if (/already registered/i.test(signUpError.message)) {
          setSignupError('이미 등록된 담당자 이름입니다. 프로필을 선택하여 로그인해 주세요.');
        } else {
          setSignupError(signUpError.message);
        }
        return;
      }

      const createdUserId = data?.user?.id || null;
      const { data: existingManagers } = await supabase
        .from('managers')
        .select('id, name, email, user_id');

      const matched = (existingManagers || []).find(
        (m) =>
          (createdUserId && m.user_id === createdUserId) ||
          (m.email && m.email.toLowerCase() === email.toLowerCase()) ||
          stripRolePrefix(m.name) === trimmedName
      );

      if (matched) {
        await supabase
          .from('managers')
          .update({
            user_id: createdUserId || matched.user_id,
            email,
            role: signupRole
          })
          .eq('id', matched.id);
      } else {
        await supabase.from('managers').insert({
          name: trimmedName,
          role: signupRole,
          memo: '',
          phone: '',
          is_active: true,
          user_id: createdUserId,
          email,
          is_logged_in: Boolean(data?.session),
          last_seen_at: data?.session ? new Date().toISOString() : null
        });
      }

      await fetchManagers();

      if (!data?.session) {
        setSignupNotice(`${trimmedName} 담당자 계정이 등록되었습니다. 프로필을 선택해 로그인해 주세요.`);
        setSignupPassword('');
        setSignupPasswordConfirm('');
      }
    } finally {
      setAuthLoading(false);
    }
  };

  const pageStyle = customBgImg
    ? {
        backgroundImage: `linear-gradient(rgba(255, 255, 255, 0.72), rgba(248, 250, 252, 0.78)), url("${customBgImg}")`,
        backgroundSize: 'cover',
        backgroundPosition: 'center',
        backgroundRepeat: 'no-repeat'
      }
    : undefined;

  return (
    <div className="profile-auth-page" style={pageStyle}>
      {!customBgImg && (
        <>
          <div className="profile-auth-bg-glow glow-top-left" aria-hidden="true" />
          <div className="profile-auth-bg-glow glow-bottom-right" aria-hidden="true" />
        </>
      )}

      <header className="profile-auth-topbar">
        <div className="profile-auth-brand">
          <button
            type="button"
            className="profile-auth-logo-btn"
            onClick={() => setVisualPickerOpen((prev) => !prev)}
            title="클릭하여 로고 이미지 및 로그인 배경화면 첨부"
            aria-label="로고 이미지 및 로그인 배경화면 설정"
          >
            {customLogoImg ? (
              <img
                src={customLogoImg}
                alt="전북청년도전지원사업단 로고"
                className="profile-auth-logo-img"
              />
            ) : (
              <span className="profile-auth-logo-default">청</span>
            )}
          </button>

          <div className="profile-auth-brand-text">
            <strong>{brandTitle}</strong>
            <span>JEONBUK YOUTH CHALLENGE</span>
          </div>

          {visualPickerOpen && (
            <div className="login-visual-popover" role="dialog" aria-label="화면 이미지 설정">
              <div className="login-visual-popover-head">
                <strong>로그인 화면 이미지 설정</strong>
                <button
                  type="button"
                  className="icon-btn"
                  onClick={() => setVisualPickerOpen(false)}
                  aria-label="설정 닫기"
                >
                  <X size={15} />
                </button>
              </div>

              <div className="login-visual-actions">
                <input
                  ref={logoFileInputRef}
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={handleLogoFileChange}
                />
                <button
                  type="button"
                  className="secondary login-visual-btn"
                  onClick={() => logoFileInputRef.current?.click()}
                >
                  <Camera size={15} />
                  <span>원형 아이콘 이미지 첨부</span>
                </button>
                {customLogoImg && (
                  <button
                    type="button"
                    className="icon-btn danger"
                    onClick={handleResetLogoImg}
                    title="아이콘 이미지 기본값으로 복원"
                  >
                    <Trash2 size={15} />
                  </button>
                )}
              </div>

              <div className="login-visual-actions">
                <input
                  ref={bgFileInputRef}
                  type="file"
                  accept="image/*"
                  hidden
                  onChange={handleBgFileChange}
                />
                <button
                  type="button"
                  className="secondary login-visual-btn"
                  onClick={() => bgFileInputRef.current?.click()}
                >
                  <ImageIcon size={15} />
                  <span>로그인 배경화면 첨부</span>
                </button>
                {customBgImg && (
                  <button
                    type="button"
                    className="icon-btn danger"
                    onClick={handleResetBgImg}
                    title="배경화면 기본값으로 복원"
                  >
                    <Trash2 size={15} />
                  </button>
                )}
              </div>
            </div>
          )}
        </div>

        <div className="profile-auth-slogan">
          청년의 도전을, 함께하는 우리
        </div>
      </header>

      <main className="profile-auth-main">
        <div className="profile-auth-hero">
          <h1 className="profile-auth-greeting">안녕하세요!</h1>
          <h2 className="profile-auth-title">담당자 계정을 선택해주세요.</h2>
          <p className="profile-auth-subtitle">
            프로필을 클릭하면 비밀번호를 입력하여 로그인할 수 있습니다.
          </p>
        </div>

        {loadingManagers ? (
          <div className="profile-auth-loading">
            <RefreshCw size={20} className="spin" />
            <span>담당자 프로필을 불러오는 중입니다...</span>
          </div>
        ) : sortedManagers.length === 0 ? (
          <div className="profile-auth-empty">
            <p>등록된 담당자 계정이 없습니다.</p>
            <button
              type="button"
              className="primary"
              onClick={() => {
                setSignupError('');
                setSignupNotice('');
                setSignupModalOpen(true);
              }}
            >
              <UserPlus size={16} /> 첫 담당자 계정 등록하기
            </button>
          </div>
        ) : (
          <section className="profile-card-grid" aria-label="담당자 프로필 목록">
            {sortedManagers.map((mgr) => {
              const cleanName = stripRolePrefix(mgr.name) || '담당자';
              const roleLabel = mgr.role || '매니저';
              const isSenior = String(roleLabel).replace(/\s+/g, '') === '선임매니저';
              const isSelected = selectedManager?.id === mgr.id;
              const isOnline = checkIsOnline(mgr);

              return (
                <button
                  key={mgr.id || cleanName}
                  type="button"
                  className={`profile-select-card ${isSelected ? 'is-selected' : ''}`}
                  onClick={() => handleSelectProfile(mgr)}
                >
                  <div className="profile-avatar-wrap">
                    <div className={`profile-avatar-circle ${isSenior ? 'is-senior' : ''}`}>
                      {getManagerPhoto(mgr) ? (
                        <img
                          src={getManagerPhoto(mgr)}
                          alt={cleanName}
                          style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
                        />
                      ) : (
                        <FullCircleProfileIcon />
                      )}
                    </div>
                    {isOnline && (
                      <span
                        className="profile-online-dot"
                        title="현재 온라인"
                        aria-label="온라인 상태"
                      />
                    )}
                  </div>

                  <div className="profile-card-info">
                    <strong className="profile-card-name">{cleanName}</strong>
                    <span className={`profile-card-role ${isSenior ? 'senior' : 'junior'}`}>
                      {roleLabel}
                    </span>
                  </div>
                </button>
              );
            })}
          </section>
        )}

        <div className="profile-auth-footer-bar">
          <span>신규 담당자 계정 등록이 필요하신가요?</span>
          <button
            type="button"
            className="profile-signup-link-btn"
            onClick={() => {
              setSignupName('');
              setSignupRole('매니저');
              setSignupPassword('');
              setSignupPasswordConfirm('');
              setSignupError('');
              setSignupNotice('');
              setSignupModalOpen(true);
            }}
          >
            <UserPlus size={15} />
            <span>계정 등록</span>
          </button>
        </div>
      </main>

      {selectedManager && (
        <div
          className="profile-modal-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget) handleCloseLoginModal();
          }}
        >
          <div
            className="profile-login-modal"
            role="dialog"
            aria-modal="true"
            aria-labelledby="profile-login-modal-title"
          >
            <button
              type="button"
              className="profile-modal-close-btn"
              onClick={handleCloseLoginModal}
              aria-label="닫기"
            >
              <X size={19} />
            </button>

            <div className="profile-modal-header">
              <div className="profile-avatar-wrap large">
                <div
                  className={`profile-avatar-circle large ${
                    String(selectedManager.role || '').replace(/\s+/g, '') === '선임매니저'
                      ? 'is-senior'
                      : ''
                  }`}
                >
                  {getManagerPhoto(selectedManager) ? (
  <img
    src={getManagerPhoto(selectedManager)}
    alt={stripRolePrefix(selectedManager?.name || '매니저')}
    style={{ width: '100%', height: '100%', objectFit: 'cover', display: 'block' }}
  />
) : (
  <FullCircleProfileIcon />
)}
                </div>
                {checkIsOnline(selectedManager) && (
                  <span className="profile-online-dot" title="현재 온라인" />
                )}
              </div>

              <span className="profile-modal-role-pill">
                {selectedManager.role || '매니저'}
              </span>
              <h3 id="profile-login-modal-title" className="profile-modal-name">
                {stripRolePrefix(selectedManager.name)} 담당자
              </h3>
              <p className="profile-modal-desc">
                워크스페이스 접속을 위해 비밀번호를 입력해 주세요.
              </p>
            </div>

            {modalError && (
              <div className="profile-modal-error" role="alert">
                <AlertCircle size={16} />
                <span>{modalError}</span>
              </div>
            )}

            <form onSubmit={handleProfileLoginSubmit} className="profile-modal-form">
              <label className="profile-modal-input-wrap">
                <span className="sr-only">비밀번호</span>
                <div className="profile-password-field">
                  <Lock size={16} className="profile-password-icon" />
                  <input
                    type="password"
                    autoFocus
                    placeholder="비밀번호 입력"
                    value={password}
                    onChange={(e) => {
                      setPassword(e.target.value);
                      if (modalError) setModalError('');
                    }}
                    autoComplete="current-password"
                    required
                  />
                </div>
              </label>

              <div className="profile-modal-actions">
                <button
                  type="button"
                  className="secondary profile-modal-btn"
                  onClick={handleCloseLoginModal}
                  disabled={authLoading}
                >
                  취소
                </button>
                <button
                  type="submit"
                  className="primary profile-modal-btn"
                  disabled={authLoading}
                >
                  <LogIn size={16} />
                  <span>{authLoading ? '로그인 중...' : '로그인'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}

      {signupModalOpen && (
        <div
          className="profile-modal-overlay"
          onMouseDown={(e) => {
            if (e.target === e.currentTarget && !authLoading) setSignupModalOpen(false);
          }}
        >
          <div className="profile-login-modal" role="dialog" aria-modal="true">
            <button
              type="button"
              className="profile-modal-close-btn"
              onClick={() => setSignupModalOpen(false)}
              aria-label="닫기"
            >
              <X size={19} />
            </button>

            <div className="profile-modal-header">
              <div className="profile-auth-logo-btn" style={{ margin: '0 auto 10px', cursor: 'default' }}>
                {customLogoImg ? (
                  <img src={customLogoImg} alt="로고" className="profile-auth-logo-img" />
                ) : (
                  <span className="profile-auth-logo-default">청</span>
                )}
              </div>
              <h3 className="profile-modal-name">담당자 계정 등록</h3>
              <p className="profile-modal-desc">
                등록 완료 시 담당자 프로필 목록에 자동으로 반영됩니다.
              </p>
            </div>

            {signupError && (
              <div className="profile-modal-error" role="alert">
                <AlertCircle size={16} />
                <span>{signupError}</span>
              </div>
            )}

            {signupNotice && (
              <div className="auth-notice" style={{ marginBottom: '12px' }}>
                <CheckCircle2 size={16} />
                <span>{signupNotice}</span>
              </div>
            )}

            <form onSubmit={handleSignupSubmit} className="profile-modal-form">
              <div className="form-grid" style={{ gridTemplateColumns: '1fr', gap: '10px' }}>
                <label>
                  담당자 이름 (아이디)
                  <input
                    type="text"
                    placeholder="예: 홍길동"
                    value={signupName}
                    onChange={(e) => setSignupName(e.target.value)}
                    required
                  />
                </label>

                <label>
                  담당 역할
                  <select value={signupRole} onChange={(e) => setSignupRole(e.target.value)}>
                    <option value="매니저">매니저</option>
                    <option value="선임 매니저">선임 매니저</option>
                  </select>
                </label>

                <label>
                  비밀번호 (6자리 이상)
                  <input
                    type="password"
                    placeholder="비밀번호 입력"
                    value={signupPassword}
                    onChange={(e) => setSignupPassword(e.target.value)}
                    required
                  />
                </label>

                <label>
                  비밀번호 확인 (6자리 이상)
                  <input
                    type="password"
                    placeholder="비밀번호 한 번 더 입력"
                    value={signupPasswordConfirm}
                    onChange={(e) => setSignupPasswordConfirm(e.target.value)}
                    required
                  />
                </label>
              </div>

              <div className="profile-modal-actions" style={{ marginTop: '16px' }}>
                <button
                  type="button"
                  className="secondary profile-modal-btn"
                  onClick={() => setSignupModalOpen(false)}
                  disabled={authLoading}
                >
                  닫기
                </button>
                <button
                  type="submit"
                  className="primary profile-modal-btn"
                  disabled={authLoading}
                >
                  <UserPlus size={16} />
                  <span>{authLoading ? '등록 중...' : '등록 완료'}</span>
                </button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}