const Utils = {
  normalizePhone(raw) {
    if (!raw) return '';
    const arDigits = '٠١٢٣٤٥٦٧٨٩';
    let cleaned = String(raw)
      .replace(/[٠-٩]/g, (d) => String(arDigits.indexOf(d)))
      .replace(/[^\d+]/g, '');
    if (cleaned.startsWith('+20')) cleaned = '0' + cleaned.slice(3);
    else if (cleaned.startsWith('0020')) cleaned = '0' + cleaned.slice(4);
    else if (cleaned.startsWith('20') && cleaned.length === 12) cleaned = '0' + cleaned.slice(2);
    return cleaned;
  },

  isValidPhone(phone) {
    return /^01[0125]\d{8}$/.test(this.normalizePhone(phone));
  },

  isValidVideoUrl(url) {
    if (!url) return false;
    try {
      const parsed = new URL(String(url).trim());
      return parsed.protocol === 'http:' || parsed.protocol === 'https:';
    } catch {
      return false;
    }
  },

  extractYouTubeId(url) {
    if (!url) return '';
    const patterns = [
      /(?:youtube\.com\/watch\?v=|youtube\.com\/embed\/|youtube\.com\/v\/|youtube\.com\/shorts\/)([A-Za-z0-9_-]{11})/,
      /youtu\.be\/([A-Za-z0-9_-]{11})/,
      /^([A-Za-z0-9_-]{11})$/
    ];
    for (const re of patterns) {
      const m = String(url).trim().match(re);
      if (m && m[1]) return m[1];
    }
    return '';
  },

  isLikelyDirectMedia(url) {
    if (!url) return false;
    const decoded = decodeURIComponent(String(url)).toLowerCase();
    return /\.(mp4|webm|ogg|ogv|mov|m4v|m3u8)(\?|#|$)/.test(decoded);
  },

  getVideoThumbnail(video) {
    const ytId = video.youtubeId || this.extractYouTubeId(video.videoUrl || '');
    if (ytId) return `https://img.youtube.com/vi/${ytId}/hqdefault.jpg`;
    return 'https://placehold.co/640x360/0f172a/ffffff?text=%D9%81%D9%8A%D8%AF%D9%8A%D9%88+%D8%AA%D8%B9%D9%84%D9%8A%D9%85%D9%8A';
  },

  cleanOptionText(raw) {
    return String(raw || '')
      .replace(/^\s*(?:[أ-يA-D]\s*[\)\.\-:]|\d+\s*[\)\.\-:]|[✔✓☑★\*]+)\s*/i, '')
      .replace(/\s*(?:\(صح\)|\[صح\]|✔|✓|☑)\s*$/i, '')
      .trim();
  },

  detectOptionCorrect(el, text) {
    if (!el) return false;
    if (
      el.dataset?.correct === 'true' ||
      ['true', '1'].includes(String(el.getAttribute('data-correct') || '').toLowerCase()) ||
      el.checked === true ||
      el.hasAttribute('checked')
    ) {
      return true;
    }
    const input = el.querySelector?.('input[type="radio"], input[type="checkbox"]');
    if (input && (input.checked || input.hasAttribute('checked') || input.dataset?.correct === 'true')) {
      return true;
    }
    return /(?:✔|✓|☑|\(صح\)|\[صح\])/i.test(String(text || ''));
  },

  extractQuestionsFromScripts(doc) {
    // Import only inert JSON data. Never execute JavaScript found in an uploaded file.
    const nodes = Array.from(doc.querySelectorAll('script[type="application/json"], script[type="application/ld+json"]'));
    for (const node of nodes) {
      try {
        const parsed = JSON.parse(node.textContent || 'null');
        const list = Array.isArray(parsed) ? parsed : (Array.isArray(parsed.questions) ? parsed.questions : []);
        const normalized = list.map((item) => {
          const q = String(item.q || item.question || item.text || '').trim();
          const raw = Array.isArray(item.options) ? item.options : (Array.isArray(item.choices) ? item.choices : []);
          if (!q || raw.length < 2) return null;
          const options = raw.slice(0, 4).map((v) => String(v ?? '').trim());
          while (options.length < 4) options.push(`اختيار ${options.length + 1}`);
          const correctIndex = Math.max(0, Math.min(3, Number.isInteger(Number(item.correctIndex)) ? Number(item.correctIndex) : 0));
          return { q, options, correctIndex, explanation: String(item.explanation || item.reason || '').trim(), imageUrl: this.safeImageSource(item.imageUrl || item.image || '') };
        }).filter(Boolean);
        if (normalized.length) return normalized;
      } catch { /* Ignore malformed JSON blocks. */ }
    }
    return [];
  },

  safeImageSource(value) {
    const src = String(value || '').trim();
    if (/^data:image\/(?:png|jpeg|jpg|gif|webp);base64,[a-z0-9+/=]+$/i.test(src)) return src;
    if (/^https:\/\//i.test(src)) return src;
    return '';
  },

  parseQuestionsFromHTML(htmlString) {
    const trimmed = String(htmlString || '').trim();
    if (!trimmed) return [];

    const parser = new DOMParser();
    const doc = parser.parseFromString(trimmed, 'text/html');

    const scriptQuestions = this.extractQuestionsFromScripts(doc);
    if (scriptQuestions.length > 0) return scriptQuestions;

    const extracted = [];
    const blockSelectors = ['[data-question]', '.question', '.question-card', '.question-box', '.quiz-question', '.mcq-item'];
    let blocks = Array.from(doc.querySelectorAll(blockSelectors.join(',')));
    blocks = blocks.filter((el) => !blocks.some((other) => other !== el && other.contains(el)));

    const buildQuestionFromBlock = (block) => {
      const qNode = block.querySelector('[data-question-text], .question-text, .q-title, .question-title, h1, h2, h3, h4, p, legend');
      let qText = qNode ? qNode.textContent.trim() : '';

      const expNode = block.querySelector('[data-explanation-text], .explanation, .question-explanation');
      const explanation = (
        block.dataset?.explanation ||
        block.getAttribute('data-explanation') ||
        expNode?.textContent ||
        ''
      ).trim();

      let optEls = Array.from(block.querySelectorAll('[data-option], .option, .choice, .answer-option, label, li'));
      optEls = optEls.filter((el) => !optEls.some((other) => other !== el && other.contains(el)));

      if (optEls.length < 2) {
        const radios = Array.from(block.querySelectorAll('input[type="radio"], input[type="checkbox"]'));
        if (radios.length >= 2) optEls = radios.map((r) => r.parentElement || r);
      }

      if (!qText) {
        const firstOpt = optEls[0];
        const rawLines = block.textContent.split('\n').map((l) => l.trim()).filter(Boolean);
        const optSet = new Set(optEls.map((o) => o.textContent.trim()));
        qText = rawLines.find((l) => !optSet.has(l) && (!firstOpt || !firstOpt.textContent.includes(l))) || '';
      }

      qText = qText.replace(/^\s*(?:س\s*\d*\s*[:\-–.]?|question\s*\d*\s*[:\-–.]?|\d+\s*[\)\.\-:])\s*/i, '').trim();
      if (!qText || optEls.length < 2) return null;

      let correctIndex = 0;
      const options = optEls.slice(0, 4).map((el, idx) => {
        const rawText = el.textContent.trim();
        if (this.detectOptionCorrect(el, rawText)) correctIndex = idx;
        return this.cleanOptionText(rawText);
      });

      while (options.length < 4) options.push(`اختيار ${options.length + 1}`);
      if (options.filter(Boolean).length < 2) return null;
      const imageNode = block.querySelector('img[data-question-image], img.question-image, img');
      const imageUrl = imageNode ? this.safeImageSource(imageNode.getAttribute('src')) : '';
      return { q: qText, options, correctIndex, explanation, imageUrl };
    };

    if (blocks.length > 0) {
      blocks.forEach((b) => {
        const item = buildQuestionFromBlock(b);
        if (item) extracted.push(item);
      });
    }

    if (extracted.length === 0) {
      const allRadios = Array.from(doc.querySelectorAll('input[type="radio"]'));
      if (allRadios.length >= 2) {
        const groups = new Map();
        allRadios.forEach((r, i) => {
          const key = r.name || `group_${i}`;
          if (!groups.has(key)) groups.set(key, []);
          groups.get(key).push(r);
        });

        groups.forEach((radios) => {
          if (radios.length < 2) return;
          const container = radios[0].closest('div, fieldset, section, article, li') || doc.body;
          const heading = container.querySelector('h1, h2, h3, h4, p, legend, .question, .q');
          let qText = heading ? heading.textContent.trim() : '';
          if (!qText) {
            const prev = radios[0].parentElement?.previousElementSibling;
            qText = prev ? prev.textContent.trim() : 'سؤال مستورد من HTML';
          }
          qText = qText.replace(/^\s*(?:س\s*\d*\s*[:\-–.]?|\d+\s*[\)\.\-:])\s*/i, '').trim();

          const explanation = (
            container.dataset?.explanation ||
            container.getAttribute('data-explanation') ||
            ''
          ).trim();

          let correctIndex = 0;
          const options = radios.slice(0, 4).map((r, idx) => {
            const lbl = r.id ? doc.querySelector(`label[for="${r.id}"]`) : null;
            const rawOpt = lbl?.textContent?.trim() || r.parentElement?.textContent?.trim() || r.value || `اختيار ${idx + 1}`;
            if (this.detectOptionCorrect(r, rawOpt) || (lbl && this.detectOptionCorrect(lbl, rawOpt))) {
              correctIndex = idx;
            }
            return this.cleanOptionText(rawOpt);
          });
          while (options.length < 4) options.push(`اختيار ${options.length + 1}`);
          const imageNode = container.querySelector('img[data-question-image], img.question-image, img');
          const imageUrl = imageNode ? this.safeImageSource(imageNode.getAttribute('src')) : '';
          extracted.push({ q: qText || 'سؤال مستورد من HTML', options, correctIndex, explanation, imageUrl });
        });
      }
    }

    return extracted;
  },

  formatRichText(value, prefix = '') {
    // Plain text only: preserve line breaks and escape markup from imported content.
    const safe = this.escape(String(value ?? '').replace(/\r\n?/g, '\n'));
    return `${this.escape(prefix)}${safe.replace(/\n/g, '<br>')}`;
  },

  getSubject(subjectId) {
    return SUBJECTS.find((s) => s.id === subjectId) || {
      id: subjectId,
      name: subjectId || 'مادة عامة',
      icon: 'fa-book',
      color: 'indigo'
    };
  },

  getSubjectBadgeHTML(subjectId) {
    const sub = this.getSubject(subjectId);
    return `<span class="inline-flex items-center gap-1.5 text-xs font-bold px-2.5 py-1 rounded-full bg-indigo-50 text-indigo-700 border border-indigo-100">
      <i class="fa-solid ${sub.icon} text-[11px]"></i>
      ${this.escape(sub.name)}
    </span>`;
  },

  escape(str) {
    return String(str ?? '')
      .replace(/&/g, '&amp;')
      .replace(/</g, '&lt;')
      .replace(/>/g, '&gt;')
      .replace(/"/g, '&quot;')
      .replace(/'/g, '&#39;');
  },

  toast(message, type = 'info') {
    const container = document.getElementById('toastContainer');
    if (!container) return;
    const colors = {
      success: 'bg-emerald-600 text-white',
      error: 'bg-rose-600 text-white',
      warning: 'bg-amber-600 text-white',
      info: 'bg-slate-800 text-white'
    };
    const el = document.createElement('div');
    el.className = `fade-in px-4 py-3 rounded-xl shadow-lg text-xs sm:text-sm font-bold ${colors[type] || colors.info}`;
    el.textContent = message;
    container.appendChild(el);
    setTimeout(() => {
      el.style.opacity = '0';
      el.style.transition = 'opacity 0.25s ease';
      setTimeout(() => el.remove(), 250);
    }, 3000);
  }
};
