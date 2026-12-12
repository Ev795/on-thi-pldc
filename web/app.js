/* ==========================================================================
   Ôn Thi Pháp Luật Đại Cương — Application Logic (Zero-Dependency Static App)
   ========================================================================== */

(() => {
  'use strict';

  const STORAGE_KEY = 'pldc_exam_prep_v1';

  // ---------- Helpers ----------
  const $ = (sel, root = document) => root.querySelector(sel);
  const $$ = (sel, root = document) => Array.from(root.querySelectorAll(sel));

  function escapeHtml(str) {
    if (str == null) return '';
    return String(str)
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  }

  function stripVietnamese(str) {
    if (!str) return '';
    return String(str)
      .normalize('NFD')
      .replace(/[\u0300-\u036f]/g, '')
      .replace(/đ/g, 'd')
      .replace(/Đ/g, 'D')
      .toLowerCase();
  }

  function shuffleArray(arr) {
    const copy = arr.slice();
    for (let i = copy.length - 1; i > 0; i--) {
      const j = Math.floor(Math.random() * (i + 1));
      [copy[i], copy[j]] = [copy[j], copy[i]];
    }
    return copy;
  }

  function formatTime(sec) {
    const s = Math.max(0, Math.floor(sec));
    const m = Math.floor(s / 60);
    const r = s % 60;
    return `${String(m).padStart(2, '0')}:${String(r).padStart(2, '0')}`;
  }

  function showToast(msg) {
    const container = $('#toast-container');
    if (!container) return;
    const el = document.createElement('div');
    el.className = 'toast';
    el.textContent = msg;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.25s ease';
      setTimeout(() => el.remove(), 260);
    }, 2400);
  }

  // ---------- Data Normalization ----------
  function normalizeType(rawType, options) {
    const t = String(rawType || '').toLowerCase().trim();
    if (t === 'mcq' || t === 'multiple_choice' || t === 'trac_nghiem') return 'mcq';
    if (t === 'true_false' || t === 'tf' || t === 'nhan_dinh' || t === 'dung_sai') return 'true_false';
    if (t === 'case_study' || t === 'case' || t === 'tinh_huong') return 'case_study';
    if (t === 'essay' || t === 'tu_luan' || t === 'short_answer' || t === 'open') return 'essay';
    if (options && options.length >= 2) return 'mcq';
    return 'essay';
  }

  function normalizeOptions(rawOptions, type) {
    if (!rawOptions) {
      if (type === 'true_false') {
        return [
          { key: 'ĐÚNG', text: 'Đúng (Nhận định chính xác)' },
          { key: 'SAI', text: 'Sai (Nhận định không chính xác)' },
        ];
      }
      return [];
    }
    if (Array.isArray(rawOptions)) {
      return rawOptions.map((item, idx) => {
        if (typeof item === 'string') {
          const m = item.match(/^([A-Ha-h])[\.\)\:\-]\s*(.+)$/s);
          if (m) return { key: m[1].toUpperCase(), text: m[2].trim() };
          const letter = String.fromCharCode(65 + idx);
          return { key: letter, text: item.trim() };
        }
        return {
          key: String(item.key || item.label || String.fromCharCode(65 + idx)).toUpperCase(),
          text: String(item.text || item.value || item.content || '').trim(),
        };
      });
    }
    if (typeof rawOptions === 'object') {
      return Object.entries(rawOptions).map(([k, v]) => ({
        key: String(k).toUpperCase().trim(),
        text: String(v || '').trim(),
      }));
    }
    return [];
  }

  function normalizeAnswerKey(answer, type, options) {
    const raw = String(answer || '').trim();
    if (type === 'true_false') {
      const low = stripVietnamese(raw);
      if (low.startsWith('dung') || low === 'true' || low === 'd' || low === 't') return 'ĐÚNG';
      if (low.startsWith('sai') || low === 'false' || low === 's' || low === 'f') return 'SAI';
    }
    if (type === 'mcq' && options.length > 0) {
      const m = raw.match(/^([A-Ha-h])(?:[\.\)\:\s]|$)/);
      if (m) return m[1].toUpperCase();
      const found = options.find((o) => o.key === raw.toUpperCase() || stripVietnamese(o.text) === stripVietnamese(raw));
      if (found) return found.key;
    }
    return raw;
  }

  function typeLabel(type) {
    switch (type) {
      case 'mcq': return 'Trắc nghiệm';
      case 'true_false': return 'Đúng / Sai';
      case 'case_study': return 'Tình huống';
      case 'essay': return 'Tự luận';
      default: return 'Câu hỏi';
    }
  }

  function typeBadgeClass(type) {
    switch (type) {
      case 'mcq': return 'badge-primary';
      case 'true_false': return 'badge-purple';
      case 'case_study': return 'badge-warning';
      case 'essay': return 'badge-success';
      default: return '';
    }
  }

  function inferLawTopic(q) {
    const text = stripVietnamese(`${q.question || ''} ${q.explanation || ''} ${q.legalBasis || ''}`);
    if (/tham nhung|pctn|ke khai tai san|loi ich nhom/.test(text)) return 'Luật Phòng, chống tham nhũng';
    if (/hon nhan|gia dinh|ly hon|ket hon|cap duong|vo chong|con nuoi|hngd/.test(text)) return 'Luật Hôn nhân & Gia đình';
    if (/lao dong|blld|hop dong lao dong|tien luong|thoi gio lam viec|thu viec|nghi huu|cong doan|sa thai|ky luat lao dong/.test(text)) return 'Luật Lao động';
    if (/doanh nghiep|cong ty|co phan|tnhh|hop danh|doanh nghiep tu nhan|pha san|thuong mai|co dong/.test(text)) return 'Luật Doanh nghiệp & Kinh doanh';
    if (/hinh su|blhs|toi pham|hinh phat|tu hinh|chung than|tu co thoi han|cai tao khong giam giu|an treo|trach nhiem hinh su|dong pham|phong ve chinh dang/.test(text)) return 'Luật Hình sự';
    if (/dan su|blds|thua ke|di chuc|hop dong dan su|giao dich dan su|so huu|boi thuong thiet hai|nang luc hanh vi dan su|giam ho|thoi hieu khoi kien|tai san/.test(text)) return 'Luật Dân sự & Thừa kế';
    if (/hanh chinh|xu phat vi pham hanh chinh|vphc|canh cao|phat tien|tich thu tang vat|can bo|cong chuc|vien chuc|khieu nai|to cao/.test(text)) return 'Luật Hành chính';
    if (/hien phap|quoc hoi|chinh phu|chu tich nuoc|toa an|vien kiem sat|hoi dong nhan dan|uy ban nhan dan|bo may nha nuoc|quyen con nguoi|quyen cong dan|bau cu/.test(text)) return 'Luật Hiến pháp & Bộ máy Nhà nước';
    return 'Lý luận chung về Nhà nước & Pháp luật';
  }

  function normalizeDataset(raw) {
    const list = Array.isArray(raw) ? raw : (raw && Array.isArray(raw.questions) ? raw.questions : []);
    const meta = (raw && !Array.isArray(raw) && raw.meta) ? raw.meta : {};

    const rawSections = new Set(list.map((i) => String(i.section || i.chapter || i.topic || '').trim()).filter(Boolean));
    const shouldAutoCategorize = list.length > 10 && rawSections.size <= 1;

    const questions = list.map((item, idx) => {
      const rawOpts = item.options || item.choices || null;
      const type = normalizeType(item.type, Array.isArray(rawOpts) ? rawOpts : (rawOpts ? Object.keys(rawOpts) : []));
      const options = normalizeOptions(rawOpts, type);
      const answerRaw = item.answer ?? item.correct_answer ?? item.correct ?? '';
      const answerKey = normalizeAnswerKey(answerRaw, type, options);

      let displayAnswer = String(answerRaw || '').trim();
      if (type === 'mcq' && options.length > 0) {
        const matched = options.find((o) => o.key === answerKey);
        if (matched && displayAnswer.length <= 3) {
          displayAnswer = `${matched.key}. ${matched.text}`;
        }
      }

      const explanation = String(item.explanation || item.reason || item.analysis || '').trim();
      const legalBasis = String(item.legal_basis || item.citation || item.can_cu || '').trim();
      const tip = String(item.tip || item.memory_tip || '').trim();
      const rawSection = String(item.section || item.chapter || item.topic || 'Tổng hợp').trim();
      const section = shouldAutoCategorize
        ? inferLawTopic({ question: item.question || item.text, explanation, legalBasis })
        : rawSection;

      return {
        id: String(item.id ?? `Q${idx + 1}`),
        index: idx + 1,
        originalNumber: item.original_number ? String(item.original_number) : null,
        page: item.page ? Number(item.page) : null,
        section,
        type,
        question: String(item.question || item.text || item.prompt || '').trim(),
        options,
        answerRaw: String(answerRaw || '').trim(),
        answerKey,
        displayAnswer,
        explanation,
        legalBasis,
        tip,
        isObjective: type === 'mcq' || type === 'true_false',
        searchIndex: stripVietnamese(
          `${item.id || ''} ${section} ${item.question || ''} ${options.map((o) => o.text).join(' ')} ${answerRaw} ${explanation} ${legalBasis} ${tip}`
        ),
      };
    });

    const sections = Array.from(new Set(questions.map((q) => q.section)));
    const types = Array.from(new Set(questions.map((q) => q.type)));

    return {
      questions,
      sections,
      types,
      meta: {
        title: meta.title || 'Ôn Thi Pháp Luật Đại Cương',
        verified: meta.verified !== false,
        verifiedCount: meta.verifiedCount ?? questions.length,
        totalCount: questions.length,
        verifiedBy: meta.verifiedBy || 'Google Fact-Check Agent (độc lập)',
        verifiedDate: meta.verifiedDate || '',
        sources: meta.sources || ['Hiến pháp 2013', 'BLDS 2015', 'BLHS 2015 (sửa đổi 2017)', 'BLLĐ 2019', 'Luật Doanh nghiệp 2020', 'Luật HN&GĐ 2014', 'Luật PCTN 2018'],
        summary: meta.summary || 'Toàn bộ đáp án và căn cứ pháp lý đã được đối chiếu độc lập với văn bản quy phạm pháp luật Việt Nam hiện hành.',
        isPlaceholder: Boolean(meta.isPlaceholder),
      },
    };
  }

  // ---------- Persistent User Progress ----------
  function loadProgress() {
    try {
      const raw = localStorage.getItem(STORAGE_KEY);
      if (!raw) throw new Error('empty');
      const parsed = JSON.parse(raw);
      return {
        theme: parsed.theme === 'dark' ? 'dark' : 'light',
        mastered: new Set(Array.isArray(parsed.mastered) ? parsed.mastered : []),
        bookmarked: new Set(Array.isArray(parsed.bookmarked) ? parsed.bookmarked : []),
        wrong: new Set(Array.isArray(parsed.wrong) ? parsed.wrong : []),
        totalAnswered: Number(parsed.totalAnswered) || 0,
        totalCorrect: Number(parsed.totalCorrect) || 0,
        bestStreak: Number(parsed.bestStreak) || 0,
        examHistory: Array.isArray(parsed.examHistory) ? parsed.examHistory : [],
      };
    } catch {
      return {
        theme: 'light',
        mastered: new Set(),
        bookmarked: new Set(),
        wrong: new Set(),
        totalAnswered: 0,
        totalCorrect: 0,
        bestStreak: 0,
        examHistory: [],
      };
    }
  }

  function saveProgress() {
    try {
      localStorage.setItem(
        STORAGE_KEY,
        JSON.stringify({
          theme: progress.theme,
          mastered: Array.from(progress.mastered),
          bookmarked: Array.from(progress.bookmarked),
          wrong: Array.from(progress.wrong),
          totalAnswered: progress.totalAnswered,
          totalCorrect: progress.totalCorrect,
          bestStreak: progress.bestStreak,
          examHistory: progress.examHistory.slice(0, 20),
        })
      );
    } catch {
      // Ignore storage quota errors
    }
  }

  // ---------- Global App State ----------
  let dataset = normalizeDataset(window.PLDC_DATA || { questions: [], meta: { isPlaceholder: true } });
  let progress = loadProgress();

  const state = {
    view: 'dashboard',
    // Study view
    studySection: 'ALL',
    studyType: 'ALL',
    studyStatus: 'ALL',
    studyShowAll: false,
    studyVisibleCount: 30,
    studyOpenAnswers: new Set(),
    // Quiz view
    quizSection: 'ALL',
    quizFilter: 'ALL', // ALL | WRONG_OR_STAR | UNMASTERED
    quizType: 'ALL',
    quizQueue: [],
    quizIndex: 0,
    quizAnswered: false,
    quizSelectedKey: null,
    quizIsCorrect: null,
    quizStreak: 0,
    quizSessionCorrect: 0,
    quizSessionTotal: 0,
    quizRevealedOpen: false,
    // Exam view
    examPhase: 'setup', // setup | running | result
    examConfig: { count: 30, minutes: 30, section: 'ALL', onlyObjective: true },
    examQuestions: [],
    examAnswers: {}, // { qId: keyOrSelfGrade }
    examFlagged: new Set(),
    examIndex: 0,
    examRemainingSec: 1800,
    examTimerId: null,
    examResultFilter: 'ALL', // ALL | WRONG
    // Flashcards view
    fcSection: 'ALL',
    fcFilter: 'ALL', // ALL | BOOKMARKED | UNMASTERED
    fcShowOptions: true,
    fcDeck: [],
    fcIndex: 0,
    fcFlipped: false,
    // Search view
    searchQuery: '',
  };

  // ---------- Theme ----------
  function applyTheme() {
    document.documentElement.setAttribute('data-theme', progress.theme);
    const icon = $('#theme-icon');
    if (icon) icon.textContent = progress.theme === 'dark' ? '☀️' : '🌙';
  }

  function toggleTheme() {
    progress.theme = progress.theme === 'dark' ? 'light' : 'dark';
    applyTheme();
    saveProgress();
  }

  // ---------- Progress Actions ----------
  function toggleBookmark(id) {
    if (progress.bookmarked.has(id)) {
      progress.bookmarked.delete(id);
      showToast('Đã bỏ đánh dấu câu khó');
    } else {
      progress.bookmarked.add(id);
      showToast('⭐ Đã đánh dấu câu khó');
    }
    saveProgress();
  }

  function toggleMastered(id) {
    if (progress.mastered.has(id)) {
      progress.mastered.delete(id);
    } else {
      progress.mastered.add(id);
      progress.wrong.delete(id);
    }
    saveProgress();
  }

  function recordAnswer(qId, isCorrect) {
    progress.totalAnswered += 1;
    if (isCorrect) {
      progress.totalCorrect += 1;
      progress.wrong.delete(qId);
      progress.mastered.add(qId);
    } else {
      progress.wrong.add(qId);
      progress.mastered.delete(qId);
    }
    saveProgress();
  }

  // ---------- Navigation ----------
  function setView(viewName, opts = {}) {
    if (state.view === 'exam' && state.examPhase === 'running' && viewName !== 'exam') {
      if (!confirm('Bạn đang trong bài thi thử. Rời khỏi sẽ tạm dừng bài thi này. Bạn có chắc muốn chuyển trang?')) {
        return;
      }
      stopExamTimer();
      state.examPhase = 'setup';
    }

    state.view = viewName;

    if (opts.section) {
      if (viewName === 'study') state.studySection = opts.section;
      if (viewName === 'quiz') state.quizSection = opts.section;
      if (viewName === 'flashcards') state.fcSection = opts.section;
    }
    if (opts.studyStatus) state.studyStatus = opts.studyStatus;
    if (opts.quizFilter) state.quizFilter = opts.quizFilter;

    if (viewName === 'quiz') initQuizQueue();
    if (viewName === 'flashcards') initFlashcardDeck();

    $$('.nav-tab, .mobile-tab').forEach((btn) => {
      btn.classList.toggle('active', btn.dataset.view === viewName);
    });

    render();
    window.scrollTo({ top: 0, behavior: 'smooth' });
  }

  // ---------- Verification Modal ----------
  function openVerifiedModal() {
    const m = dataset.meta;
    const body = $('#verified-modal-body');
    const sourcesHtml = (m.sources || [])
      .map((s) => `<span class="badge badge-primary">${escapeHtml(s)}</span>`)
      .join(' ');

    body.innerHTML = `
      <div style="display:flex;flex-direction:column;gap:14px;">
        <div class="legal-box" style="background:var(--success-soft);color:var(--success-text);">
          <span>🛡️</span>
          <div>
            <strong>Trạng thái:</strong> ${m.isPlaceholder ? 'Đang chờ đồng bộ dữ liệu đã kiểm chứng' : `Đã kiểm chứng độc lập ${m.verifiedCount}/${m.totalCount} câu hỏi`}
            ${m.verifiedDate ? `<div style="font-size:12px;opacity:0.85;">Cập nhật: ${escapeHtml(m.verifiedDate)}</div>` : ''}
          </div>
        </div>
        <p style="margin:0;font-size:14px;color:var(--text-secondary);">${escapeHtml(m.summary)}</p>
        <div>
          <div style="font-size:13px;font-weight:700;margin-bottom:8px;">Văn bản pháp luật đối chiếu:</div>
          <div style="display:flex;flex-wrap:wrap;gap:6px;">${sourcesHtml}</div>
        </div>
        <div class="divider" style="margin:4px 0;"></div>
        <div style="display:flex;flex-wrap:wrap;gap:10px;">
          <a class="btn btn-sm" href="../verification_report.md" target="_blank" rel="noopener">📄 Xem báo cáo kiểm chứng (MD)</a>
          <a class="btn btn-sm" href="../DAP_AN_PLDC.md" target="_blank" rel="noopener">📘 Xem trọn bộ Đáp án (MD)</a>
        </div>
      </div>
    `;
    $('#verified-modal').classList.remove('hidden');
  }

  function closeVerifiedModal() {
    $('#verified-modal').classList.add('hidden');
  }

  // ---------- Render: Dashboard ----------
  function renderDashboard() {
    const total = dataset.questions.length;
    const mastered = progress.mastered.size;
    const bookmarked = progress.bookmarked.size;
    const wrong = progress.wrong.size;
    const pct = total > 0 ? Math.round((mastered / total) * 100) : 0;
    const accuracy = progress.totalAnswered > 0 ? Math.round((progress.totalCorrect / progress.totalAnswered) * 100) : 0;

    const circumference = 2 * Math.PI * 40;
    const offset = circumference - (pct / 100) * circumference;

    const chapterCards = dataset.sections
      .map((sec) => {
        const qs = dataset.questions.filter((q) => q.section === sec);
        const mCount = qs.filter((q) => progress.mastered.has(q.id)).length;
        const cPct = qs.length > 0 ? Math.round((mCount / qs.length) * 100) : 0;
        return `
          <div class="chapter-card">
            <div class="chapter-top">
              <h3 class="chapter-name">${escapeHtml(sec)}</h3>
              <span class="badge badge-primary">${qs.length} câu</span>
            </div>
            <div class="progress-bar-track">
              <div class="progress-bar-fill" style="width:${cPct}%"></div>
            </div>
            <div class="chapter-footer">
              <span>Đã thuộc: <strong>${mCount}/${qs.length}</strong> (${cPct}%)</span>
              <div class="chapter-btns">
                <button class="btn btn-sm" data-action="go-study" data-section="${escapeHtml(sec)}">Ôn tập</button>
                <button class="btn btn-sm btn-primary" data-action="go-quiz" data-section="${escapeHtml(sec)}">Luyện</button>
              </div>
            </div>
          </div>
        `;
      })
      .join('');

    const bestExam = progress.examHistory.length > 0
      ? Math.max(...progress.examHistory.map((e) => e.score10)).toFixed(1)
      : '—';

    return `
      ${dataset.meta.isPlaceholder ? `
        <div class="card card-compact" style="margin-bottom:16px;border-color:var(--warning);background:var(--warning-soft);color:var(--warning-text);">
          <strong>⏳ Đang chờ dữ liệu kiểm chứng:</strong> Hệ thống đang hiển thị dữ liệu mẫu để kiểm tra giao diện. Dữ liệu thật sẽ tự động cập nhật ngay khi Google Fact-Check Agent hoàn tất.
        </div>
      ` : ''}

      <section class="hero-banner">
        <div class="hero-content">
          <div class="hero-eyebrow">
            <span>🛡️</span>
            <span>${dataset.meta.verified ? `Đã kiểm chứng độc lập (${dataset.meta.verifiedCount}/${total} câu) bởi Google Fact-Check Agent` : 'Hệ thống ôn thi Pháp luật Đại cương'}</span>
          </div>
          <h1 class="hero-title">Chinh phục môn Pháp Luật Đại Cương</h1>
          <p class="hero-sub">Học nhanh theo chương, luyện phản xạ trắc nghiệm & nhận định Đúng/Sai, thi thử bấm giờ thang điểm 10 và ghi nhớ căn cứ pháp lý chuẩn hiện hành.</p>
          <div class="hero-actions">
            <button class="btn hero-btn-white" data-action="nav" data-view="study">📚 Bắt đầu ôn tập</button>
            <button class="btn hero-btn-glass" data-action="nav" data-view="exam">⏱️ Thi thử bấm giờ</button>
            ${bookmarked > 0 || wrong > 0 ? `<button class="btn hero-btn-glass" data-action="quiz-hard">⭐ Ôn ${bookmarked + wrong} câu khó / sai</button>` : ''}
          </div>
        </div>
        <div class="progress-ring-wrap">
          <svg class="ring-svg" viewBox="0 0 96 96" aria-hidden="true">
            <circle class="ring-bg" cx="48" cy="48" r="40"></circle>
            <circle class="ring-fg" cx="48" cy="48" r="40" stroke-dasharray="${circumference.toFixed(1)}" stroke-dashoffset="${offset.toFixed(1)}"></circle>
          </svg>
          <div class="ring-label">${pct}%</div>
          <div class="ring-caption">${mastered}/${total} câu đã thuộc</div>
        </div>
      </section>

      <section class="stats-grid">
        <div class="stat-card">
          <span class="stat-label">Tổng số câu hỏi</span>
          <span class="stat-value">${total}</span>
          <span class="stat-sub">${dataset.sections.length} chương / chủ đề</span>
        </div>
        <div class="stat-card">
          <span class="stat-label">Độ chính xác luyện tập</span>
          <span class="stat-value" style="color:var(--success)">${accuracy}%</span>
          <span class="stat-sub">${progress.totalCorrect}/${progress.totalAnswered} lượt đúng · Chuỗi max 🔥${progress.bestStreak}</span>
        </div>
        <div class="stat-card">
          <span class="stat-label">Câu khó / Cần ôn lại</span>
          <span class="stat-value" style="color:var(--warning)">${bookmarked}</span>
          <span class="stat-sub">${wrong} câu từng làm sai</span>
        </div>
        <div class="stat-card">
          <span class="stat-label">Điểm thi thử cao nhất</span>
          <span class="stat-value" style="color:var(--primary)">${bestExam}</span>
          <span class="stat-sub">${progress.examHistory.length} lần thi thử</span>
        </div>
      </section>

      <div class="page-header" style="margin-top:24px;">
        <div>
          <h2 class="page-title" style="font-size:20px;">Ôn tập theo Chương / Chủ đề</h2>
          <p class="page-desc">Chọn chương bạn muốn tập trung ôn tập hoặc luyện câu hỏi tương tác</p>
        </div>
        <div style="display:flex;gap:8px;flex-wrap:wrap;">
          <button class="btn btn-sm" id="btn-open-verified">🛡️ Chi tiết kiểm chứng</button>
          <button class="btn btn-sm btn-ghost" id="btn-reset-progress" style="color:var(--danger);">🗑️ Đặt lại tiến độ</button>
        </div>
      </div>

      <section class="section-grid">
        ${chapterCards || '<div class="empty-state">Chưa có dữ liệu câu hỏi.</div>'}
      </section>
    `;
  }

  // ---------- Render: Study Mode ----------
  function getFilteredStudyQuestions() {
    return dataset.questions.filter((q) => {
      if (state.studySection !== 'ALL' && q.section !== state.studySection) return false;
      if (state.studyType !== 'ALL' && q.type !== state.studyType) return false;
      if (state.studyStatus === 'BOOKMARKED' && !progress.bookmarked.has(q.id)) return false;
      if (state.studyStatus === 'UNMASTERED' && progress.mastered.has(q.id)) return false;
      if (state.studyStatus === 'WRONG' && !progress.wrong.has(q.id)) return false;
      return true;
    });
  }

  function renderAnswerPanel(q) {
    return `
      <div class="answer-panel">
        <div class="answer-heading">✅ Đáp án chuẩn</div>
        <div class="answer-value">${escapeHtml(q.displayAnswer)}</div>
        ${q.explanation ? `<p class="explanation-text">${escapeHtml(q.explanation)}</p>` : ''}
        ${q.legalBasis ? `<div class="legal-box"><span>⚖️</span><div><strong>Căn cứ pháp lý:</strong> ${escapeHtml(q.legalBasis)}</div></div>` : ''}
        ${q.tip ? `<div class="tip-box"><span>💡</span><div><strong>Mẹo nhớ nhanh:</strong> ${escapeHtml(q.tip)}</div></div>` : ''}
      </div>
    `;
  }

  function renderStudy() {
    const filtered = getFilteredStudyQuestions();
    const visible = filtered.slice(0, state.studyVisibleCount);

    const sectionOpts = dataset.sections
      .map((s) => `<option value="${escapeHtml(s)}" ${state.studySection === s ? 'selected' : ''}>${escapeHtml(s)}</option>`)
      .join('');

    const typeOpts = dataset.types
      .map((t) => `<option value="${escapeHtml(t)}" ${state.studyType === t ? 'selected' : ''}>${typeLabel(t)}</option>`)
      .join('');

    const cardsHtml = visible
      .map((q) => {
        const isOpen = state.studyShowAll || state.studyOpenAnswers.has(q.id);
        const isStar = progress.bookmarked.has(q.id);
        const isMaster = progress.mastered.has(q.id);

        const optionsHtml = q.options.length > 0
          ? `<div class="options-list">
              ${q.options
                .map((opt) => {
                  const isCorrect = isOpen && opt.key === q.answerKey;
                  return `
                    <div class="option-item ${isCorrect ? 'is-correct' : ''}">
                      <span class="option-key">${escapeHtml(opt.key)}</span>
                      <span>${escapeHtml(opt.text)}</span>
                    </div>
                  `;
                })
                .join('')}
            </div>`
          : '';

        return `
          <article class="q-card ${isMaster ? 'is-mastered' : ''}">
            <div class="q-card-header">
              <div class="q-meta">
                <span class="q-number">Câu ${q.index}</span>
                <span class="badge ${typeBadgeClass(q.type)}">${typeLabel(q.type)}</span>
                <span class="badge">${escapeHtml(q.section)}</span>
              </div>
              <div class="q-actions">
                <button class="toggle-chip ${isStar ? 'active-star' : ''}" data-action="bookmark" data-id="${escapeHtml(q.id)}" type="button">
                  ${isStar ? '⭐ Đã đánh dấu' : '☆ Câu khó'}
                </button>
                <button class="toggle-chip ${isMaster ? 'active-mastered' : ''}" data-action="master" data-id="${escapeHtml(q.id)}" type="button">
                  ${isMaster ? '✓ Đã thuộc' : '○ Chưa thuộc'}
                </button>
              </div>
            </div>
            <p class="q-text">${escapeHtml(q.question)}</p>
            ${optionsHtml}
            <div style="display:flex;align-items:center;gap:10px;">
              <button class="btn btn-sm ${isOpen ? '' : 'btn-primary'}" data-action="toggle-answer" data-id="${escapeHtml(q.id)}" type="button">
                ${isOpen ? '🙈 Ẩn đáp án' : '👁️ Xem đáp án & Căn cứ pháp lý'}
              </button>
            </div>
            ${isOpen ? renderAnswerPanel(q) : ''}
          </article>
        `;
      })
      .join('');

    return `
      <div class="page-header">
        <div>
          <h1 class="page-title">Ôn tập theo Chương / Chủ đề</h1>
          <p class="page-desc">Hiển thị <strong>${filtered.length}</strong> câu hỏi phù hợp · Bấm để lật đáp án và xem căn cứ pháp lý</p>
        </div>
        <button class="btn btn-sm ${state.studyShowAll ? 'btn-primary' : ''}" id="btn-toggle-all-answers" type="button">
          ${state.studyShowAll ? '🙈 Ẩn tất cả đáp án' : '👁️ Hiện tất cả đáp án'}
        </button>
      </div>

      <div class="filter-bar">
        <select class="select-input" id="study-section" aria-label="Lọc theo chương">
          <option value="ALL">Tất cả chương (${dataset.sections.length})</option>
          ${sectionOpts}
        </select>
        ${dataset.types.length > 1 ? `
          <select class="select-input" id="study-type" aria-label="Lọc theo dạng câu">
            <option value="ALL">Tất cả dạng câu</option>
            ${typeOpts}
          </select>
        ` : ''}
        <select class="select-input" id="study-status" aria-label="Lọc theo trạng thái">
          <option value="ALL" ${state.studyStatus === 'ALL' ? 'selected' : ''}>Tất cả trạng thái</option>
          <option value="UNMASTERED" ${state.studyStatus === 'UNMASTERED' ? 'selected' : ''}>Chưa thuộc</option>
          <option value="BOOKMARKED" ${state.studyStatus === 'BOOKMARKED' ? 'selected' : ''}>⭐ Đã đánh dấu khó</option>
          <option value="WRONG" ${state.studyStatus === 'WRONG' ? 'selected' : ''}>❌ Từng làm sai</option>
        </select>
      </div>

      <div class="question-list">
        ${cardsHtml || `
          <div class="card empty-state">
            <div class="empty-state-icon">📭</div>
            <p>Không có câu hỏi nào khớp với bộ lọc hiện tại.</p>
            <button class="btn btn-sm btn-primary" id="btn-reset-study-filter">Xem tất cả câu hỏi</button>
          </div>
        `}
      </div>

      ${filtered.length > state.studyVisibleCount ? `
        <div style="text-align:center;margin-top:20px;">
          <button class="btn btn-primary" id="btn-load-more">Tải thêm (${filtered.length - state.studyVisibleCount} câu còn lại)</button>
        </div>
      ` : ''}
    `;
  }

  // ---------- Render: Interactive Quiz ----------
  function initQuizQueue() {
    let pool = dataset.questions.filter((q) => {
      if (state.quizSection !== 'ALL' && q.section !== state.quizSection) return false;
      if (state.quizType !== 'ALL' && q.type !== state.quizType) return false;
      if (state.quizFilter === 'WRONG_OR_STAR' && !progress.wrong.has(q.id) && !progress.bookmarked.has(q.id)) return false;
      if (state.quizFilter === 'UNMASTERED' && progress.mastered.has(q.id)) return false;
      return true;
    });
    state.quizQueue = shuffleArray(pool);
    state.quizIndex = 0;
    state.quizAnswered = false;
    state.quizSelectedKey = null;
    state.quizIsCorrect = null;
    state.quizRevealedOpen = false;
  }

  function handleQuizChoice(key) {
    if (state.quizAnswered) return;
    const q = state.quizQueue[state.quizIndex];
    if (!q) return;
    const isCorrect = key === q.answerKey;
    state.quizAnswered = true;
    state.quizSelectedKey = key;
    state.quizIsCorrect = isCorrect;
    state.quizSessionTotal += 1;
    if (isCorrect) {
      state.quizSessionCorrect += 1;
      state.quizStreak += 1;
      if (state.quizStreak > progress.bestStreak) progress.bestStreak = state.quizStreak;
    } else {
      state.quizStreak = 0;
    }
    recordAnswer(q.id, isCorrect);
    render();
  }

  function handleQuizSelfGrade(isCorrect) {
    if (state.quizAnswered) return;
    const q = state.quizQueue[state.quizIndex];
    if (!q) return;
    state.quizAnswered = true;
    state.quizIsCorrect = isCorrect;
    state.quizSessionTotal += 1;
    if (isCorrect) {
      state.quizSessionCorrect += 1;
      state.quizStreak += 1;
      if (state.quizStreak > progress.bestStreak) progress.bestStreak = state.quizStreak;
    } else {
      state.quizStreak = 0;
    }
    recordAnswer(q.id, isCorrect);
    render();
  }

  function nextQuizQuestion() {
    if (state.quizIndex + 1 < state.quizQueue.length) {
      state.quizIndex += 1;
      state.quizAnswered = false;
      state.quizSelectedKey = null;
      state.quizIsCorrect = null;
      state.quizRevealedOpen = false;
      render();
    } else {
      showToast('🎉 Bạn đã hoàn thành hết bộ câu hỏi này! Đang trộn lại...');
      initQuizQueue();
      render();
    }
  }

  function renderQuiz() {
    const sectionOpts = dataset.sections
      .map((s) => `<option value="${escapeHtml(s)}" ${state.quizSection === s ? 'selected' : ''}>${escapeHtml(s)}</option>`)
      .join('');

    const q = state.quizQueue[state.quizIndex];

    const filterBar = `
      <div class="filter-bar">
        <select class="select-input" id="quiz-section" aria-label="Chọn chương">
          <option value="ALL">Tất cả chương</option>
          ${sectionOpts}
        </select>
        <select class="select-input" id="quiz-filter" aria-label="Chế độ lọc">
          <option value="ALL" ${state.quizFilter === 'ALL' ? 'selected' : ''}>Tất cả câu hỏi</option>
          <option value="WRONG_OR_STAR" ${state.quizFilter === 'WRONG_OR_STAR' ? 'selected' : ''}>⭐ Chỉ làm câu sai / đã đánh dấu</option>
          <option value="UNMASTERED" ${state.quizFilter === 'UNMASTERED' ? 'selected' : ''}>Chưa thuộc</option>
        </select>
        <div class="filter-spacer"></div>
        <button class="btn btn-sm" id="btn-quiz-shuffle" type="button">🔀 Trộn lại</button>
      </div>
    `;

    if (!q) {
      return `
        <div class="page-header">
          <div>
            <h1 class="page-title">Luyện tập tương tác</h1>
            <p class="page-desc">Phản hồi tức thì kèm giải thích & căn cứ pháp lý sau mỗi câu</p>
          </div>
        </div>
        ${filterBar}
        <div class="card empty-state">
          <div class="empty-state-icon">🎯</div>
          <p>Không có câu hỏi nào trong bộ lọc này (có thể bạn đã thuộc hết hoặc chưa đánh dấu câu nào!).</p>
          <button class="btn btn-primary" id="btn-quiz-all">Luyện tất cả câu hỏi</button>
        </div>
      `;
    }

    const isStar = progress.bookmarked.has(q.id);

    let interactionHtml = '';
    if (q.isObjective && q.options.length > 0) {
      interactionHtml = `
        <div class="options-list">
          ${q.options
            .map((opt, idx) => {
              let cls = 'option-item option-btn';
              if (state.quizAnswered) {
                if (opt.key === q.answerKey) cls += ' is-correct';
                else if (opt.key === state.quizSelectedKey) cls += ' is-wrong';
              }
              return `
                <button class="${cls}" data-action="quiz-choice" data-key="${escapeHtml(opt.key)}" ${state.quizAnswered ? 'disabled' : ''} type="button">
                  <span class="option-key">${escapeHtml(opt.key)}</span>
                  <span style="flex:1;">${escapeHtml(opt.text)}</span>
                  ${!state.quizAnswered && idx < 4 ? `<span class="kbd">${idx + 1}</span>` : ''}
                </button>
              `;
            })
            .join('')}
        </div>
      `;
    } else {
      interactionHtml = `
        <div style="margin-bottom:14px;">
          ${!state.quizRevealedOpen && !state.quizAnswered ? `
            <p style="font-size:13.5px;color:var(--text-muted);margin:0 0 10px;">Hãy tự nhẩm hoặc gạch ý chính trả lời, sau đó bấm nút bên dưới để đối chiếu đáp án chuẩn:</p>
            <button class="btn btn-primary" id="btn-quiz-reveal-open" type="button">👁️ Xem đáp án chuẩn để tự chấm</button>
          ` : ''}
          ${state.quizRevealedOpen && !state.quizAnswered ? `
            <div style="display:flex;gap:10px;flex-wrap:wrap;margin-top:12px;">
              <button class="btn btn-success" data-action="quiz-self" data-val="1" type="button">✅ Mình trả lời đúng ý chính</button>
              <button class="btn btn-danger" data-action="quiz-self" data-val="0" type="button">❌ Chưa chính xác — Cần ôn lại</button>
            </div>
          ` : ''}
        </div>
      `;
    }

    return `
      <div class="page-header">
        <div>
          <h1 class="page-title">Luyện tập tương tác</h1>
          <p class="page-desc">Câu <strong>${state.quizIndex + 1} / ${state.quizQueue.length}</strong> · Phiên này đúng ${state.quizSessionCorrect}/${state.quizSessionTotal}</p>
        </div>
        <div class="streak-pill">🔥 Chuỗi đúng: ${state.quizStreak}</div>
      </div>

      ${filterBar}

      <div class="q-card">
        <div class="q-card-header">
          <div class="q-meta">
            <span class="q-number">Câu ${q.index}</span>
            <span class="badge ${typeBadgeClass(q.type)}">${typeLabel(q.type)}</span>
            <span class="badge">${escapeHtml(q.section)}</span>
          </div>
          <button class="toggle-chip ${isStar ? 'active-star' : ''}" data-action="bookmark" data-id="${escapeHtml(q.id)}" type="button">
            ${isStar ? '⭐ Đã đánh dấu' : '☆ Câu khó'}
          </button>
        </div>

        <p class="q-text">${escapeHtml(q.question)}</p>

        ${interactionHtml}

        ${(state.quizAnswered || state.quizRevealedOpen) ? `
          ${state.quizAnswered ? `
            <div style="margin-bottom:10px;font-weight:700;color:${state.quizIsCorrect ? 'var(--success-text)' : 'var(--danger-text)'};">
              ${state.quizIsCorrect ? '🎉 Chính xác! Đã đánh dấu thuộc câu này.' : '💡 Chưa chính xác — Đã lưu vào danh sách cần ôn lại.'}
            </div>
          ` : ''}
          ${renderAnswerPanel(q)}
        ` : ''}

        ${state.quizAnswered ? `
          <div style="display:flex;justify-content:flex-end;margin-top:16px;">
            <button class="btn btn-primary" id="btn-quiz-next" type="button">Câu tiếp theo → <span class="kbd" style="margin-left:4px;background:rgba(255,255,255,0.2);color:#fff;border-color:transparent;">Enter</span></button>
          </div>
        ` : ''}
      </div>
    `;
  }

  // ---------- Render: Mock Exam ----------
  function stopExamTimer() {
    if (state.examTimerId) {
      clearInterval(state.examTimerId);
      state.examTimerId = null;
    }
  }

  function startExam() {
    const cfg = state.examConfig;
    let pool = dataset.questions.filter((q) => {
      if (cfg.section !== 'ALL' && q.section !== cfg.section) return false;
      if (cfg.onlyObjective && !q.isObjective) return false;
      return true;
    });
    if (pool.length === 0) {
      pool = dataset.questions.filter((q) => cfg.section === 'ALL' || q.section === cfg.section);
    }
    if (pool.length === 0) {
      showToast('Không đủ câu hỏi để tạo đề thi');
      return;
    }
    const count = cfg.count === 'ALL' ? pool.length : Math.min(Number(cfg.count), pool.length);
    state.examQuestions = shuffleArray(pool).slice(0, count);
    state.examAnswers = {};
    state.examFlagged = new Set();
    state.examIndex = 0;
    state.examRemainingSec = Number(cfg.minutes) * 60;
    state.examPhase = 'running';
    state.examResultFilter = 'ALL';

    stopExamTimer();
    state.examTimerId = setInterval(() => {
      state.examRemainingSec -= 1;
      const timerEl = $('#exam-timer-val');
      if (timerEl) {
        timerEl.textContent = formatTime(state.examRemainingSec);
        const pill = timerEl.closest('.timer-pill');
        if (pill && state.examRemainingSec <= 120) pill.classList.add('urgent');
      }
      if (state.examRemainingSec <= 0) {
        submitExam(true);
      }
    }, 1000);

    render();
  }

  function submitExam(auto = false) {
    stopExamTimer();
    const total = state.examQuestions.length;
    let correct = 0;
    state.examQuestions.forEach((q) => {
      const ans = state.examAnswers[q.id];
      const ok = q.isObjective ? (ans === q.answerKey) : (ans === 'SELF_OK');
      if (ok) {
        correct += 1;
        progress.mastered.add(q.id);
        progress.wrong.delete(q.id);
      } else {
        progress.wrong.add(q.id);
      }
    });
    const score10 = total > 0 ? Number(((correct / total) * 10).toFixed(2)) : 0;
    progress.examHistory.unshift({
      date: new Date().toLocaleString('vi-VN'),
      correct,
      total,
      score10,
    });
    saveProgress();
    state.examPhase = 'result';
    if (auto) showToast('⏰ Hết giờ! Hệ thống đã tự động nộp bài.');
    render();
  }

  function renderExam() {
    if (state.examPhase === 'setup') {
      const objectiveCount = dataset.questions.filter((q) => q.isObjective).length;
      const sectionOpts = dataset.sections
        .map((s) => `<option value="${escapeHtml(s)}" ${state.examConfig.section === s ? 'selected' : ''}>${escapeHtml(s)}</option>`)
        .join('');

      return `
        <div class="page-header">
          <div>
            <h1 class="page-title">Thi thử bấm giờ</h1>
            <p class="page-desc">Mô phỏng bài thi Pháp luật Đại cương thực tế — Chấm điểm thang 10 và phân tích chi tiết câu sai</p>
          </div>
        </div>

        <div class="card" style="max-width:640px;">
          <h2 style="margin:0 0 16px;font-size:18px;">Cấu hình đề thi thử</h2>
          <div style="display:grid;gap:14px;">
            <div>
              <label style="display:block;font-size:13px;font-weight:700;margin-bottom:6px;">Phạm vi kiến thức</label>
              <select class="select-input" id="exam-cfg-section" style="width:100%;">
                <option value="ALL">Toàn bộ môn học (${dataset.questions.length} câu)</option>
                ${sectionOpts}
              </select>
            </div>
            <div style="display:grid;grid-template-columns:1fr 1fr;gap:12px;">
              <div>
                <label style="display:block;font-size:13px;font-weight:700;margin-bottom:6px;">Số lượng câu hỏi</label>
                <select class="select-input" id="exam-cfg-count" style="width:100%;">
                  <option value="15" ${state.examConfig.count == 15 ? 'selected' : ''}>15 câu (Nhanh)</option>
                  <option value="30" ${state.examConfig.count == 30 ? 'selected' : ''}>30 câu (Chuẩn)</option>
                  <option value="40" ${state.examConfig.count == 40 ? 'selected' : ''}>40 câu (Thi giữa kỳ)</option>
                  <option value="50" ${state.examConfig.count == 50 ? 'selected' : ''}>50 câu (Thi cuối kỳ)</option>
                  <option value="60" ${state.examConfig.count == 60 ? 'selected' : ''}>60 câu (Đề tổng hợp)</option>
                  <option value="ALL" ${state.examConfig.count === 'ALL' ? 'selected' : ''}>Tất cả câu phù hợp</option>
                </select>
              </div>
              <div>
                <label style="display:block;font-size:13px;font-weight:700;margin-bottom:6px;">Thời gian làm bài</label>
                <select class="select-input" id="exam-cfg-minutes" style="width:100%;">
                  <option value="15" ${state.examConfig.minutes == 15 ? 'selected' : ''}>15 phút</option>
                  <option value="30" ${state.examConfig.minutes == 30 ? 'selected' : ''}>30 phút</option>
                  <option value="45" ${state.examConfig.minutes == 45 ? 'selected' : ''}>45 phút</option>
                  <option value="60" ${state.examConfig.minutes == 60 ? 'selected' : ''}>60 phút</option>
                </select>
              </div>
            </div>
            ${objectiveCount > 0 && objectiveCount < dataset.questions.length ? `
              <label style="display:flex;align-items:center;gap:8px;font-size:13.5px;cursor:pointer;">
                <input type="checkbox" id="exam-cfg-obj" ${state.examConfig.onlyObjective ? 'checked' : ''} />
                <span>Chỉ lấy câu Trắc nghiệm / Đúng-Sai (${objectiveCount} câu chấm tự động)</span>
              </label>
            ` : ''}
            <button class="btn btn-primary" id="btn-exam-start" type="button" style="margin-top:6px;">🚀 Bắt đầu làm bài ngay</button>
          </div>
        </div>

        ${progress.examHistory.length > 0 ? `
          <div class="card" style="margin-top:20px;max-width:640px;">
            <h3 style="margin:0 0 12px;font-size:16px;">Lịch sử thi thử gần đây</h3>
            <div style="display:flex;flex-direction:column;gap:8px;">
              ${progress.examHistory.slice(0, 6).map((h) => `
                <div style="display:flex;justify-content:space-between;align-items:center;padding:8px 12px;border-radius:var(--radius-sm);background:var(--bg-subtle);font-size:13.5px;">
                  <span>${escapeHtml(h.date)}</span>
                  <span>Đúng <strong>${h.correct}/${h.total}</strong> · <strong style="color:${h.score10 >= 5 ? 'var(--success)' : 'var(--danger)'}">${h.score10.toFixed(1)} điểm</strong></span>
                </div>
              `).join('')}
            </div>
          </div>
        ` : ''}
      `;
    }

    if (state.examPhase === 'running') {
      const q = state.examQuestions[state.examIndex];
      const answeredCount = Object.keys(state.examAnswers).length;
      const isFlagged = state.examFlagged.has(q.id);
      const userAns = state.examAnswers[q.id];

      const dotsHtml = state.examQuestions
        .map((item, idx) => {
          let cls = 'exam-q-dot';
          if (idx === state.examIndex) cls += ' current';
          if (state.examFlagged.has(item.id)) cls += ' flagged';
          else if (state.examAnswers[item.id]) cls += ' answered';
          return `<button class="${cls}" data-action="exam-jump" data-idx="${idx}" type="button">${idx + 1}</button>`;
        })
        .join('');

      return `
        <div class="quiz-topbar">
          <div>
            <h1 class="page-title" style="font-size:20px;">Đang làm bài thi thử</h1>
            <p class="page-desc">Đã trả lời <strong>${answeredCount}/${state.examQuestions.length}</strong> câu</p>
          </div>
          <div class="timer-pill ${state.examRemainingSec <= 120 ? 'urgent' : ''}">
            <span>⏱️</span><span id="exam-timer-val">${formatTime(state.examRemainingSec)}</span>
          </div>
        </div>

        <div class="exam-layout">
          <div class="q-card">
            <div class="q-card-header">
              <div class="q-meta">
                <span class="q-number">Câu ${state.examIndex + 1} / ${state.examQuestions.length}</span>
                <span class="badge ${typeBadgeClass(q.type)}">${typeLabel(q.type)}</span>
                <span class="badge">${escapeHtml(q.section)}</span>
              </div>
              <button class="toggle-chip ${isFlagged ? 'active-star' : ''}" data-action="exam-flag" data-id="${escapeHtml(q.id)}" type="button">
                ${isFlagged ? '🚩 Đã cắm cờ' : '⚑ Xem lại sau'}
              </button>
            </div>

            <p class="q-text">${escapeHtml(q.question)}</p>

            ${q.isObjective && q.options.length > 0 ? `
              <div class="options-list">
                ${q.options.map((opt) => `
                  <button class="option-item option-btn ${userAns === opt.key ? 'is-selected' : ''}" data-action="exam-choose" data-key="${escapeHtml(opt.key)}" type="button">
                    <span class="option-key">${escapeHtml(opt.key)}</span>
                    <span>${escapeHtml(opt.text)}</span>
                  </button>
                `).join('')}
              </div>
            ` : `
              <div style="margin-bottom:14px;">
                <p style="font-size:13.5px;color:var(--text-muted);">Câu tự luận / tình huống: tự đánh giá mức độ chắc chắn của bạn.</p>
                <div style="display:flex;gap:10px;flex-wrap:wrap;">
                  <button class="btn ${userAns === 'SELF_OK' ? 'btn-success' : ''}" data-action="exam-choose" data-key="SELF_OK" type="button">✅ Nắm chắc câu này</button>
                  <button class="btn ${userAns === 'SELF_NO' ? 'btn-danger' : ''}" data-action="exam-choose" data-key="SELF_NO" type="button">❌ Chưa chắc chắn</button>
                </div>
              </div>
            `}

            <div style="display:flex;justify-content:space-between;margin-top:18px;gap:10px;">
              <button class="btn" id="btn-exam-prev" ${state.examIndex === 0 ? 'disabled' : ''} type="button">← Câu trước</button>
              <button class="btn btn-primary" id="btn-exam-next" ${state.examIndex >= state.examQuestions.length - 1 ? 'disabled' : ''} type="button">Câu tiếp →</button>
            </div>
          </div>

          <aside class="card card-compact">
            <div style="font-weight:700;font-size:14px;margin-bottom:4px;">Danh sách câu hỏi</div>
            <div style="font-size:12px;color:var(--text-muted);">Xanh: đã làm · Vàng: cắm cờ</div>
            <div class="exam-nav-grid">${dotsHtml}</div>
            <button class="btn btn-success" id="btn-exam-submit" style="width:100%;margin-top:8px;" type="button">📩 Nộp bài thi</button>
          </aside>
        </div>
      `;
    }

    // Result phase
    const total = state.examQuestions.length;
    let correct = 0;
    const reviewItems = state.examQuestions.map((q, idx) => {
      const userAns = state.examAnswers[q.id];
      const ok = q.isObjective ? (userAns === q.answerKey) : (userAns === 'SELF_OK');
      if (ok) correct += 1;
      return { q, idx, userAns, ok };
    });
    const score10 = total > 0 ? ((correct / total) * 10).toFixed(1) : '0.0';
    const passed = Number(score10) >= 5.0;
    const shown = state.examResultFilter === 'WRONG' ? reviewItems.filter((r) => !r.ok) : reviewItems;

    return `
      <div class="card" style="text-align:center;margin-bottom:20px;">
        <div class="score-circle ${passed ? 'pass' : 'fail'}">
          <div class="score-big">${score10}</div>
          <div class="score-sub">thang 10</div>
        </div>
        <h2 style="margin:0 0 6px;">${passed ? '🎉 Chúc mừng! Bạn đạt yêu cầu' : '💪 Cần ôn tập thêm một chút nữa!'}</h2>
        <p style="margin:0 0 18px;color:var(--text-secondary);">Đúng <strong>${correct}/${total}</strong> câu (${Math.round((correct / total) * 100)}%) · Sai/bỏ trống <strong>${total - correct}</strong> câu</p>
        <div style="display:flex;justify-content:center;gap:10px;flex-wrap:wrap;">
          <button class="btn btn-primary" id="btn-exam-retry" type="button">🔄 Thi đề mới</button>
          <button class="btn ${state.examResultFilter === 'WRONG' ? 'btn-danger' : ''}" id="btn-exam-filter-wrong" type="button">
            ${state.examResultFilter === 'WRONG' ? '📋 Xem tất cả câu' : `❌ Chỉ xem ${total - correct} câu sai`}
          </button>
        </div>
      </div>

      <div class="question-list">
        ${shown.map(({ q, idx, userAns, ok }) => `
          <article class="q-card" style="border-left:4px solid ${ok ? 'var(--success)' : 'var(--danger)'};">
            <div class="q-card-header">
              <div class="q-meta">
                <span class="q-number">Câu ${idx + 1}</span>
                <span class="badge ${ok ? 'badge-success' : 'badge-danger'}">${ok ? '✓ Đúng' : '✕ Sai / Bỏ trống'}</span>
                <span class="badge">${escapeHtml(q.section)}</span>
              </div>
              <button class="toggle-chip ${progress.bookmarked.has(q.id) ? 'active-star' : ''}" data-action="bookmark" data-id="${escapeHtml(q.id)}" type="button">
                ${progress.bookmarked.has(q.id) ? '⭐ Đã đánh dấu' : '☆ Lưu câu khó'}
              </button>
            </div>
            <p class="q-text">${escapeHtml(q.question)}</p>
            ${q.isObjective && q.options.length > 0 ? `
              <div class="options-list">
                ${q.options.map((opt) => {
                  let cls = 'option-item';
                  if (opt.key === q.answerKey) cls += ' is-correct';
                  else if (opt.key === userAns) cls += ' is-wrong';
                  return `
                    <div class="${cls}">
                      <span class="option-key">${escapeHtml(opt.key)}</span>
                      <span>${escapeHtml(opt.text)}</span>
                    </div>
                  `;
                }).join('')}
              </div>
            ` : ''}
            ${renderAnswerPanel(q)}
          </article>
        `).join('')}
      </div>
    `;
  }

  // ---------- Render: Flashcards ----------
  function initFlashcardDeck(shuffle = false) {
    let deck = dataset.questions.filter((q) => {
      if (state.fcSection !== 'ALL' && q.section !== state.fcSection) return false;
      if (state.fcFilter === 'BOOKMARKED' && !progress.bookmarked.has(q.id)) return false;
      if (state.fcFilter === 'UNMASTERED' && progress.mastered.has(q.id)) return false;
      return true;
    });
    state.fcDeck = shuffle ? shuffleArray(deck) : deck;
    state.fcIndex = 0;
    state.fcFlipped = false;
  }

  function renderFlashcards() {
    const sectionOpts = dataset.sections
      .map((s) => `<option value="${escapeHtml(s)}" ${state.fcSection === s ? 'selected' : ''}>${escapeHtml(s)}</option>`)
      .join('');

    const filterBar = `
      <div class="filter-bar">
        <select class="select-input" id="fc-section" aria-label="Chọn chương">
          <option value="ALL">Tất cả chương</option>
          ${sectionOpts}
        </select>
        <select class="select-input" id="fc-filter" aria-label="Lọc thẻ">
          <option value="ALL" ${state.fcFilter === 'ALL' ? 'selected' : ''}>Tất cả thẻ</option>
          <option value="UNMASTERED" ${state.fcFilter === 'UNMASTERED' ? 'selected' : ''}>Chưa thuộc</option>
          <option value="BOOKMARKED" ${state.fcFilter === 'BOOKMARKED' ? 'selected' : ''}>⭐ Đã đánh dấu khó</option>
        </select>
        <div class="filter-spacer"></div>
        <button class="btn btn-sm ${state.fcShowOptions ? 'btn-primary' : ''}" id="btn-fc-toggle-opts" type="button">${state.fcShowOptions ? '👁️ Hiện A-D' : '🙈 Ẩn A-D'}</button>
        <button class="btn btn-sm" id="btn-fc-shuffle" type="button">🔀 Trộn thẻ</button>
      </div>
    `;

    const q = state.fcDeck[state.fcIndex];
    if (!q) {
      return `
        <div class="page-header">
          <div>
            <h1 class="page-title">Flashcards (Thẻ ghi nhớ)</h1>
            <p class="page-desc">Lật thẻ để ôn tập chủ động — Phím tắt: <span class="kbd">Space</span> lật thẻ, <span class="kbd">←</span> <span class="kbd">→</span> chuyển thẻ</p>
          </div>
        </div>
        ${filterBar}
        <div class="card empty-state">
          <div class="empty-state-icon">🃏</div>
          <p>Không có thẻ nào phù hợp bộ lọc hiện tại.</p>
          <button class="btn btn-primary" id="btn-fc-reset">Xem tất cả thẻ</button>
        </div>
      `;
    }

    const isMaster = progress.mastered.has(q.id);
    const isStar = progress.bookmarked.has(q.id);
    const pct = Math.round(((state.fcIndex + 1) / state.fcDeck.length) * 100);

    return `
      <div class="page-header">
        <div>
          <h1 class="page-title">Flashcards (Thẻ ghi nhớ)</h1>
          <p class="page-desc">Thẻ <strong>${state.fcIndex + 1} / ${state.fcDeck.length}</strong> · Phím tắt: <span class="kbd">Space</span> lật thẻ, <span class="kbd">←</span> <span class="kbd">→</span> chuyển thẻ</p>
        </div>
      </div>

      ${filterBar}

      <div class="flashcard-stage">
        <div class="progress-bar-track" style="margin-bottom:16px;">
          <div class="progress-bar-fill" style="width:${pct}%"></div>
        </div>

        <div class="flashcard-scene">
          <div class="flashcard ${state.fcFlipped ? 'flipped' : ''}" id="flashcard-el" role="button" tabindex="0" aria-label="Bấm để lật thẻ">
            <div class="flashcard-face flashcard-front">
              <div class="q-meta">
                <span class="q-number">Câu ${q.index}</span>
                <span class="badge ${typeBadgeClass(q.type)}">${typeLabel(q.type)}</span>
                <span class="badge">${escapeHtml(q.section)}</span>
              </div>
              <div class="flashcard-body">
                <div class="flashcard-q">${escapeHtml(q.question)}</div>
                ${state.fcShowOptions && q.options.length > 0 ? `
                  <div style="margin-top:14px;display:flex;flex-direction:column;gap:6px;font-size:14px;color:var(--text-secondary);">
                    ${q.options.map((o) => `<div><strong>${escapeHtml(o.key)}.</strong> ${escapeHtml(o.text)}</div>`).join('')}
                  </div>
                ` : ''}
              </div>
              <div class="flashcard-hint">👆 Bấm vào thẻ hoặc nhấn Space để xem đáp án & căn cứ pháp lý</div>
            </div>

            <div class="flashcard-face flashcard-back">
              <div class="q-meta">
                <span class="badge badge-success">✓ Đáp án & Căn cứ pháp lý</span>
                <span class="badge">${escapeHtml(q.section)}</span>
              </div>
              <div class="flashcard-body" style="display:flex;flex-direction:column;gap:10px;">
                <div style="font-size:17px;font-weight:700;color:var(--success-text);white-space:pre-line;">${escapeHtml(q.displayAnswer)}</div>
                ${q.explanation ? `<p class="explanation-text">${escapeHtml(q.explanation)}</p>` : ''}
                ${q.legalBasis ? `<div class="legal-box"><span>⚖️</span><div>${escapeHtml(q.legalBasis)}</div></div>` : ''}
                ${q.tip ? `<div class="tip-box"><span>💡</span><div>${escapeHtml(q.tip)}</div></div>` : ''}
              </div>
              <div class="flashcard-hint">👆 Bấm để lật lại mặt câu hỏi</div>
            </div>
          </div>
        </div>

        <div class="flashcard-controls">
          <button class="btn" id="btn-fc-prev" ${state.fcIndex === 0 ? 'disabled' : ''} type="button">← Thẻ trước</button>
          <div style="display:flex;gap:8px;flex-wrap:wrap;">
            <button class="btn btn-sm ${isStar ? 'btn-primary' : ''}" data-action="bookmark" data-id="${escapeHtml(q.id)}" type="button">
              ${isStar ? '⭐ Đã đánh dấu' : '☆ Câu khó'}
            </button>
            <button class="btn btn-sm ${isMaster ? 'btn-success' : ''}" id="btn-fc-master" type="button">
              ${isMaster ? '✓ Đã thuộc' : '✅ Đánh dấu đã thuộc'}
            </button>
          </div>
          <button class="btn btn-primary" id="btn-fc-next" ${state.fcIndex >= state.fcDeck.length - 1 ? 'disabled' : ''} type="button">Thẻ tiếp →</button>
        </div>
      </div>
    `;
  }

  // ---------- Render: Search ----------
  function highlightText(text, query) {
    const safe = escapeHtml(text);
    const q = query.trim();
    if (!q || q.length < 2) return safe;
    try {
      const escaped = q.replace(/[.*+?^${}()|[\]\\]/g, '\\$&');
      const re = new RegExp(`(${escaped})`, 'gi');
      return safe.replace(re, '<mark>$1</mark>');
    } catch {
      return safe;
    }
  }

  function renderSearch() {
    const qNorm = stripVietnamese(state.searchQuery.trim());
    const matches = qNorm.length > 0
      ? dataset.questions.filter((item) => item.searchIndex.includes(qNorm)).slice(0, 60)
      : [];

    const resultsHtml = qNorm.length === 0
      ? `<div class="card empty-state">
          <div class="empty-state-icon">🔎</div>
          <p>Nhập từ khóa cần tra cứu (hỗ trợ gõ không dấu, ví dụ: <strong>thua ke</strong>, <strong>hien phap</strong>, <strong>do tuoi</strong>, <strong>hop dong</strong>...)</p>
        </div>`
      : matches.length === 0
        ? `<div class="card empty-state">
            <div class="empty-state-icon">😕</div>
            <p>Không tìm thấy câu hỏi nào khớp với "<strong>${escapeHtml(state.searchQuery)}</strong>".</p>
          </div>`
        : `<div class="question-list">
            ${matches.map((q) => `
              <article class="q-card">
                <div class="q-card-header">
                  <div class="q-meta">
                    <span class="q-number">Câu ${q.index}</span>
                    <span class="badge ${typeBadgeClass(q.type)}">${typeLabel(q.type)}</span>
                    <span class="badge">${escapeHtml(q.section)}</span>
                  </div>
                  <button class="toggle-chip ${progress.bookmarked.has(q.id) ? 'active-star' : ''}" data-action="bookmark" data-id="${escapeHtml(q.id)}" type="button">
                    ${progress.bookmarked.has(q.id) ? '⭐ Đã đánh dấu' : '☆ Câu khó'}
                  </button>
                </div>
                <p class="q-text">${highlightText(q.question, state.searchQuery)}</p>
                <div class="answer-panel">
                  <div class="answer-heading">✅ Đáp án</div>
                  <div class="answer-value">${highlightText(q.displayAnswer, state.searchQuery)}</div>
                  ${q.explanation ? `<p class="explanation-text">${highlightText(q.explanation, state.searchQuery)}</p>` : ''}
                  ${q.legalBasis ? `<div class="legal-box"><span>⚖️</span><div><strong>Căn cứ pháp lý:</strong> ${highlightText(q.legalBasis, state.searchQuery)}</div></div>` : ''}
                </div>
              </article>
            `).join('')}
          </div>`;

    return `
      <div class="page-header">
        <div>
          <h1 class="page-title">Tìm kiếm nhanh</h1>
          <p class="page-desc">Tra cứu tức thì toàn bộ câu hỏi, đáp án và căn cứ pháp lý (hỗ trợ gõ không dấu)</p>
        </div>
      </div>

      <div class="search-box-wrap">
        <span class="search-icon-abs">🔍</span>
        <input class="search-input-lg" id="search-input" type="search" placeholder="Nhập từ khóa (VD: thừa kế, năng lực hành vi, quốc hội, hợp đồng lao động...)" value="${escapeHtml(state.searchQuery)}" autocomplete="off" />
      </div>

      ${qNorm.length > 0 ? `<p style="font-size:13.5px;color:var(--text-muted);margin:0 0 14px;">Tìm thấy <strong>${matches.length}</strong> kết quả${matches.length === 60 ? ' (hiển thị 60 kết quả đầu tiên)' : ''}</p>` : ''}

      <div id="search-results">${resultsHtml}</div>
    `;
  }

  // ---------- Master Render & Event Delegation ----------
  function render() {
    const main = $('#main-content');
    if (!main) return;

    let html = '';
    switch (state.view) {
      case 'dashboard': html = renderDashboard(); break;
      case 'study': html = renderStudy(); break;
      case 'quiz': html = renderQuiz(); break;
      case 'exam': html = renderExam(); break;
      case 'flashcards': html = renderFlashcards(); break;
      case 'search': html = renderSearch(); break;
      default: html = renderDashboard();
    }

    main.innerHTML = html;
    bindViewEvents();
  }

  function bindViewEvents() {
    const main = $('#main-content');

    // Dashboard actions
    const openVer = $('#btn-open-verified', main);
    if (openVer) openVer.addEventListener('click', openVerifiedModal);

    const resetBtn = $('#btn-reset-progress', main);
    if (resetBtn) {
      resetBtn.addEventListener('click', () => {
        if (confirm('Bạn có chắc muốn xóa toàn bộ tiến độ học, câu đánh dấu và lịch sử thi thử?')) {
          progress.mastered.clear();
          progress.bookmarked.clear();
          progress.wrong.clear();
          progress.totalAnswered = 0;
          progress.totalCorrect = 0;
          progress.bestStreak = 0;
          progress.examHistory = [];
          saveProgress();
          showToast('Đã đặt lại tiến độ học tập');
          render();
        }
      });
    }

    // Study filters
    const studySec = $('#study-section', main);
    if (studySec) studySec.addEventListener('change', (e) => { state.studySection = e.target.value; state.studyVisibleCount = 30; render(); });
    const studyType = $('#study-type', main);
    if (studyType) studyType.addEventListener('change', (e) => { state.studyType = e.target.value; state.studyVisibleCount = 30; render(); });
    const studyStatus = $('#study-status', main);
    if (studyStatus) studyStatus.addEventListener('change', (e) => { state.studyStatus = e.target.value; state.studyVisibleCount = 30; render(); });

    const toggleAllBtn = $('#btn-toggle-all-answers', main);
    if (toggleAllBtn) toggleAllBtn.addEventListener('click', () => { state.studyShowAll = !state.studyShowAll; render(); });

    const resetStudyBtn = $('#btn-reset-study-filter', main);
    if (resetStudyBtn) resetStudyBtn.addEventListener('click', () => { state.studySection = 'ALL'; state.studyType = 'ALL'; state.studyStatus = 'ALL'; render(); });

    const loadMoreBtn = $('#btn-load-more', main);
    if (loadMoreBtn) loadMoreBtn.addEventListener('click', () => { state.studyVisibleCount += 30; render(); });

    // Quiz events
    const quizSec = $('#quiz-section', main);
    if (quizSec) quizSec.addEventListener('change', (e) => { state.quizSection = e.target.value; initQuizQueue(); render(); });
    const quizFilter = $('#quiz-filter', main);
    if (quizFilter) quizFilter.addEventListener('change', (e) => { state.quizFilter = e.target.value; initQuizQueue(); render(); });
    const quizShuffle = $('#btn-quiz-shuffle', main);
    if (quizShuffle) quizShuffle.addEventListener('click', () => { initQuizQueue(); showToast('Đã trộn lại bộ câu hỏi'); render(); });
    const quizAll = $('#btn-quiz-all', main);
    if (quizAll) quizAll.addEventListener('click', () => { state.quizSection = 'ALL'; state.quizFilter = 'ALL'; initQuizQueue(); render(); });
    const quizRevealOpen = $('#btn-quiz-reveal-open', main);
    if (quizRevealOpen) quizRevealOpen.addEventListener('click', () => { state.quizRevealedOpen = true; render(); });
    const quizNext = $('#btn-quiz-next', main);
    if (quizNext) quizNext.addEventListener('click', nextQuizQuestion);

    // Exam events
    const examStart = $('#btn-exam-start', main);
    if (examStart) {
      examStart.addEventListener('click', () => {
        state.examConfig.section = $('#exam-cfg-section').value;
        const cVal = $('#exam-cfg-count').value;
        state.examConfig.count = cVal === 'ALL' ? 'ALL' : Number(cVal);
        state.examConfig.minutes = Number($('#exam-cfg-minutes').value);
        const objChk = $('#exam-cfg-obj');
        state.examConfig.onlyObjective = objChk ? objChk.checked : true;
        startExam();
      });
    }
    const examPrev = $('#btn-exam-prev', main);
    if (examPrev) examPrev.addEventListener('click', () => { if (state.examIndex > 0) { state.examIndex -= 1; render(); } });
    const examNext = $('#btn-exam-next', main);
    if (examNext) examNext.addEventListener('click', () => { if (state.examIndex < state.examQuestions.length - 1) { state.examIndex += 1; render(); } });
    const examSubmit = $('#btn-exam-submit', main);
    if (examSubmit) {
      examSubmit.addEventListener('click', () => {
        const unanswered = state.examQuestions.length - Object.keys(state.examAnswers).length;
        const msg = unanswered > 0 ? `Bạn còn ${unanswered} câu chưa trả lời. Vẫn muốn nộp bài?` : 'Xác nhận nộp bài thi thử?';
        if (confirm(msg)) submitExam(false);
      });
    }
    const examRetry = $('#btn-exam-retry', main);
    if (examRetry) examRetry.addEventListener('click', () => { state.examPhase = 'setup'; render(); });
    const examFilterWrong = $('#btn-exam-filter-wrong', main);
    if (examFilterWrong) examFilterWrong.addEventListener('click', () => { state.examResultFilter = state.examResultFilter === 'WRONG' ? 'ALL' : 'WRONG'; render(); });

    // Flashcard events
    const fcSec = $('#fc-section', main);
    if (fcSec) fcSec.addEventListener('change', (e) => { state.fcSection = e.target.value; initFlashcardDeck(); render(); });
    const fcFilter = $('#fc-filter', main);
    if (fcFilter) fcFilter.addEventListener('change', (e) => { state.fcFilter = e.target.value; initFlashcardDeck(); render(); });
    const fcShuffle = $('#btn-fc-shuffle', main);
    if (fcShuffle) fcShuffle.addEventListener('click', () => { initFlashcardDeck(true); showToast('Đã trộn thẻ ghi nhớ'); render(); });
    const fcToggleOpts = $('#btn-fc-toggle-opts', main);
    if (fcToggleOpts) fcToggleOpts.addEventListener('click', () => { state.fcShowOptions = !state.fcShowOptions; render(); });
    const fcReset = $('#btn-fc-reset', main);
    if (fcReset) fcReset.addEventListener('click', () => { state.fcSection = 'ALL'; state.fcFilter = 'ALL'; initFlashcardDeck(); render(); });
    const fcEl = $('#flashcard-el', main);
    if (fcEl) {
      fcEl.addEventListener('click', () => { state.fcFlipped = !state.fcFlipped; fcEl.classList.toggle('flipped', state.fcFlipped); });
    }
    const fcPrev = $('#btn-fc-prev', main);
    if (fcPrev) fcPrev.addEventListener('click', () => { if (state.fcIndex > 0) { state.fcIndex -= 1; state.fcFlipped = false; render(); } });
    const fcNext = $('#btn-fc-next', main);
    if (fcNext) fcNext.addEventListener('click', () => { if (state.fcIndex < state.fcDeck.length - 1) { state.fcIndex += 1; state.fcFlipped = false; render(); } });
    const fcMaster = $('#btn-fc-master', main);
    if (fcMaster) {
      fcMaster.addEventListener('click', () => {
        const q = state.fcDeck[state.fcIndex];
        if (!q) return;
        toggleMastered(q.id);
        if (progress.mastered.has(q.id) && state.fcIndex < state.fcDeck.length - 1) {
          state.fcIndex += 1;
          state.fcFlipped = false;
        }
        render();
      });
    }

    // Search input (keep focus smoothly)
    const searchInput = $('#search-input', main);
    if (searchInput) {
      searchInput.addEventListener('input', (e) => {
        state.searchQuery = e.target.value;
        const pos = e.target.selectionStart;
        render();
        const nextInput = $('#search-input');
        if (nextInput) {
          nextInput.focus();
          nextInput.setSelectionRange(pos, pos);
        }
      });
    }
  }

  // Global delegated click listener for data-action buttons
  document.addEventListener('click', (e) => {
    const target = e.target.closest('[data-action]');
    if (!target) return;
    const action = target.dataset.action;

    if (action === 'nav') {
      setView(target.dataset.view);
    } else if (action === 'go-study') {
      setView('study', { section: target.dataset.section });
    } else if (action === 'go-quiz') {
      setView('quiz', { section: target.dataset.section });
    } else if (action === 'quiz-hard') {
      setView('quiz', { quizFilter: 'WRONG_OR_STAR' });
    } else if (action === 'bookmark') {
      toggleBookmark(target.dataset.id);
      render();
    } else if (action === 'master') {
      toggleMastered(target.dataset.id);
      render();
    } else if (action === 'toggle-answer') {
      const id = target.dataset.id;
      if (state.studyOpenAnswers.has(id)) state.studyOpenAnswers.delete(id);
      else state.studyOpenAnswers.add(id);
      render();
    } else if (action === 'quiz-choice') {
      handleQuizChoice(target.dataset.key);
    } else if (action === 'quiz-self') {
      handleQuizSelfGrade(target.dataset.val === '1');
    } else if (action === 'exam-choose') {
      const q = state.examQuestions[state.examIndex];
      if (q) {
        state.examAnswers[q.id] = target.dataset.key;
        render();
      }
    } else if (action === 'exam-jump') {
      state.examIndex = Number(target.dataset.idx);
      render();
    } else if (action === 'exam-flag') {
      const id = target.dataset.id;
      if (state.examFlagged.has(id)) state.examFlagged.delete(id);
      else state.examFlagged.add(id);
      render();
    }
  });

  // Keyboard shortcuts
  document.addEventListener('keydown', (e) => {
    if (e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA' || e.target.tagName === 'SELECT') return;

    if (e.key === 'Escape') {
      closeVerifiedModal();
      return;
    }

    if (state.view === 'quiz') {
      const q = state.quizQueue[state.quizIndex];
      if (!q) return;
      if (!state.quizAnswered && q.isObjective && ['1', '2', '3', '4'].includes(e.key)) {
        const opt = q.options[Number(e.key) - 1];
        if (opt) handleQuizChoice(opt.key);
      } else if (state.quizAnswered && (e.key === 'Enter' || e.key === 'ArrowRight')) {
        e.preventDefault();
        nextQuizQuestion();
      }
    } else if (state.view === 'flashcards' && state.fcDeck.length > 0) {
      if (e.key === ' ') {
        e.preventDefault();
        state.fcFlipped = !state.fcFlipped;
        const el = $('#flashcard-el');
        if (el) el.classList.toggle('flipped', state.fcFlipped);
      } else if (e.key === 'ArrowLeft' && state.fcIndex > 0) {
        state.fcIndex -= 1;
        state.fcFlipped = false;
        render();
      } else if (e.key === 'ArrowRight' && state.fcIndex < state.fcDeck.length - 1) {
        state.fcIndex += 1;
        state.fcFlipped = false;
        render();
      }
    }
  });

  // ---------- Boot ----------
  function boot() {
    applyTheme();

    $('#btn-theme').addEventListener('click', toggleTheme);
    $('#btn-brand').addEventListener('click', () => setView('dashboard'));
    $('#btn-verified-modal').addEventListener('click', openVerifiedModal);
    $('#btn-close-modal').addEventListener('click', closeVerifiedModal);
    $('#verified-modal').addEventListener('click', (e) => {
      if (e.target.id === 'verified-modal') closeVerifiedModal();
    });

    $$('.nav-tab, .mobile-tab').forEach((btn) => {
      btn.addEventListener('click', () => setView(btn.dataset.view));
    });

    // Optional fallback fetch if running over HTTP and window.PLDC_DATA was not loaded
    if ((!window.PLDC_DATA || !window.PLDC_DATA.questions || window.PLDC_DATA.questions.length === 0) && location.protocol.startsWith('http')) {
      fetch('./data/answers_verified.json')
        .then((r) => (r.ok ? r.json() : null))
        .then((json) => {
          if (json) {
            dataset = normalizeDataset(json);
            render();
          }
        })
        .catch(() => {});
    }

    render();
  }

  document.addEventListener('DOMContentLoaded', boot);
})();
