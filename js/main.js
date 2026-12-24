/* ==========================================================================
   Digital Portfolio – Interactive Scripts (Pure Vanilla JS)
   Modules: Theme Toggle, Mobile Menu, Back-to-Top, Lightbox, Scroll Reveal,
            Bài 1 Folder Tree, Bài 2 CRAAP Chart, Bài 3 Prompt Comparator,
            Bài 4 Kanban Board, Bài 6 AI Traffic Light Matrix.
   ========================================================================== */

(() => {
  'use strict';

  /* 1. Theme Toggle (Light / Dark persisted in localStorage) */
  const html = document.documentElement;
  const savedTheme = localStorage.getItem('portfolio-theme');
  if (savedTheme === 'dark' || savedTheme === 'light') {
    html.setAttribute('data-theme', savedTheme);
  } else if (window.matchMedia && window.matchMedia('(prefers-color-scheme: dark)').matches) {
    html.setAttribute('data-theme', 'dark');
  }

  function updateThemeIcon(btn) {
    if (!btn) return;
    const isDark = html.getAttribute('data-theme') === 'dark';
    btn.setAttribute('aria-label', isDark ? 'Chuyển sang chế độ sáng' : 'Chuyển sang chế độ tối');
    btn.setAttribute('title', isDark ? 'Chế độ sáng' : 'Chế độ tối');
    btn.innerHTML = isDark
      ? '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><circle cx="12" cy="12" r="4"/><path d="M12 2v2m0 16v2M4.93 4.93l1.41 1.41m11.32 11.32 1.41 1.41M2 12h2m16 0h2M6.34 17.66l-1.41 1.41M19.07 4.93l-1.41 1.41"/></svg>'
      : '<svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="2" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"/></svg>';
  }

  document.addEventListener('DOMContentLoaded', () => {
    const themeBtn = document.getElementById('theme-toggle');
    updateThemeIcon(themeBtn);
    if (themeBtn) {
      themeBtn.addEventListener('click', () => {
        const next = html.getAttribute('data-theme') === 'dark' ? 'light' : 'dark';
        html.setAttribute('data-theme', next);
        localStorage.setItem('portfolio-theme', next);
        updateThemeIcon(themeBtn);
      });
    }

    /* 2. Mobile Navigation Drawer */
    const menuBtn = document.getElementById('menu-toggle');
    const navLinks = document.getElementById('nav-links');
    if (menuBtn && navLinks) {
      menuBtn.addEventListener('click', () => {
        const open = navLinks.classList.toggle('open');
        menuBtn.setAttribute('aria-expanded', String(open));
      });
      navLinks.querySelectorAll('a').forEach((link) => {
        link.addEventListener('click', () => {
          navLinks.classList.remove('open');
          menuBtn.setAttribute('aria-expanded', 'false');
        });
      });
    }

    /* 3. Sticky Header Shadow & Back-to-Top Button */
    const header = document.querySelector('.site-header');
    const backBtn = document.getElementById('back-to-top');
    const onScroll = () => {
      const y = window.scrollY;
      if (header) header.classList.toggle('scrolled', y > 10);
      if (backBtn) backBtn.classList.toggle('visible', y > 280);
    };
    window.addEventListener('scroll', onScroll, { passive: true });
    onScroll();
    if (backBtn) {
      backBtn.addEventListener('click', () => {
        window.scrollTo({ top: 0, behavior: 'smooth' });
      });
    }

    /* 4. Lightbox for All Zoomable Images */
    const zoomables = document.querySelectorAll('img[data-lightbox]');
    if (zoomables.length > 0) {
      const overlay = document.createElement('div');
      overlay.className = 'lightbox';
      overlay.setAttribute('role', 'dialog');
      overlay.setAttribute('aria-modal', 'true');
      overlay.setAttribute('aria-label', 'Xem ảnh phóng to');
      overlay.innerHTML = `
        <button type="button" class="lightbox-close" aria-label="Đóng ảnh phóng to">&times;</button>
        <div class="lightbox-content">
          <img class="lightbox-img" src="" alt="">
          <p class="lightbox-caption"></p>
        </div>
      `;
      document.body.appendChild(overlay);

      const lbImg = overlay.querySelector('.lightbox-img');
      const lbCap = overlay.querySelector('.lightbox-caption');
      const lbClose = overlay.querySelector('.lightbox-close');
      let lastTrigger = null;

      const closeLightbox = () => {
        overlay.classList.remove('open');
        document.body.style.overflow = '';
        if (lastTrigger) lastTrigger.focus();
      };

      zoomables.forEach((img) => {
        img.setAttribute('tabindex', '0');
        const openLightbox = () => {
          lastTrigger = img;
          lbImg.src = img.currentSrc || img.src;
          lbImg.alt = img.alt;
          const fig = img.closest('figure');
          const figcap = fig ? fig.querySelector('figcaption') : null;
          lbCap.textContent = (figcap ? figcap.textContent : img.alt) || '';
          overlay.classList.add('open');
          document.body.style.overflow = 'hidden';
          lbClose.focus();
        };
        img.addEventListener('click', openLightbox);
        img.addEventListener('keydown', (e) => {
          if (e.key === 'Enter' || e.key === ' ') {
            e.preventDefault();
            openLightbox();
          }
        });
      });

      lbClose.addEventListener('click', closeLightbox);
      overlay.addEventListener('click', (e) => {
        if (e.target === overlay) closeLightbox();
      });
      document.addEventListener('keydown', (e) => {
        if (e.key === 'Escape' && overlay.classList.contains('open')) closeLightbox();
      });
    }

    /* 5. Subtle Scroll Reveal */
    const reveals = document.querySelectorAll('.reveal');
    const revealVisibleOrPassed = () => {
      reveals.forEach((el) => {
        if (el.getBoundingClientRect().top <= window.innerHeight * 0.96) {
          el.classList.add('in-view');
        }
      });
    };
    if ('IntersectionObserver' in window && reveals.length > 0) {
      const io = new IntersectionObserver(
        (entries) => {
          entries.forEach((entry) => {
            if (entry.isIntersecting) {
              entry.target.classList.add('in-view');
              io.unobserve(entry.target);
            }
          });
        },
        { threshold: 0.05 }
      );
      reveals.forEach((el) => io.observe(el));
      revealVisibleOrPassed();
      window.addEventListener('scroll', revealVisibleOrPassed, { passive: true });
    } else {
      reveals.forEach((el) => el.classList.add('in-view'));
    }

    /* 6. Copy-to-Clipboard Helpers */
    document.querySelectorAll('[data-copy-target]').forEach((btn) => {
      btn.addEventListener('click', async () => {
        const targetId = btn.getAttribute('data-copy-target');
        const el = document.getElementById(targetId);
        if (!el) return;
        const text = el.innerText.trim();
        const original = btn.textContent;
        try {
          await navigator.clipboard.writeText(text);
          btn.textContent = '✓ Đã sao chép';
          setTimeout(() => { btn.textContent = original; }, 1800);
        } catch {
          btn.textContent = 'Không thể tự sao chép';
          setTimeout(() => { btn.textContent = original; }, 1800);
        }
      });
    });

    /* ======================================================================
       MODULE 1: Interactive Folder Tree (Bài 1)
       ====================================================================== */
    const treeRoot = document.getElementById('interactive-folder-tree');
    if (treeRoot) {
      const titleEl = document.getElementById('tree-info-title');
      const descEl = document.getElementById('tree-info-desc');
      const exEl = document.getElementById('tree-info-example');

      treeRoot.querySelectorAll('.tree-row').forEach((btn) => {
        btn.addEventListener('click', () => {
          const item = btn.closest('.tree-item');
          const hasChildren = item && item.querySelector(':scope > ul');
          if (hasChildren) {
            const collapsed = item.classList.toggle('collapsed');
            btn.setAttribute('aria-expanded', String(!collapsed));
          }
          treeRoot.querySelectorAll('.tree-row.selected').forEach((r) => r.classList.remove('selected'));
          btn.classList.add('selected');
          if (titleEl) titleEl.textContent = btn.dataset.path || btn.textContent.trim();
          if (descEl) descEl.textContent = btn.dataset.desc || '';
          if (exEl) {
            exEl.innerHTML = btn.dataset.example
              ? `<strong>Ví dụ quy tắc áp dụng:</strong> <code>${btn.dataset.example}</code>`
              : '';
          }
        });
      });

      const expandAll = document.getElementById('tree-expand-all');
      const collapseAll = document.getElementById('tree-collapse-all');
      if (expandAll) {
        expandAll.addEventListener('click', () => {
          treeRoot.querySelectorAll('.tree-item.has-children').forEach((item) => {
            item.classList.remove('collapsed');
            const row = item.querySelector(':scope > .tree-row');
            if (row) row.setAttribute('aria-expanded', 'true');
          });
        });
      }
      if (collapseAll) {
        collapseAll.addEventListener('click', () => {
          treeRoot.querySelectorAll('.tree-item.has-children').forEach((item) => {
            if (!item.dataset.keepOpen) {
              item.classList.add('collapsed');
              const row = item.querySelector(':scope > .tree-row');
              if (row) row.setAttribute('aria-expanded', 'false');
            }
          });
        });
      }
    }

    /* ======================================================================
       MODULE 2: Interactive CRAAP Score Chart (Bài 2)
       ====================================================================== */
    const craapBox = document.getElementById('craap-interactive');
    if (craapBox) {
      const craapData = {
        total: {
          max: 25,
          label: 'Tổng điểm CRAAP (/25) — Ngưỡng đạt chuẩn trích dẫn: ≥ 18/25',
          sources: [
            { name: 'Nguồn 1: Báo cáo UNESCO (2023) – Guidance for generative AI in education and research', score: 25, pass: true, note: 'Đạt chuẩn (25/25) – Nguồn tổ chức quốc tế uy tín, minh bạch, nên trích dẫn.' },
            { name: 'Nguồn 2: Tạp chí Computers & Education: AI (2024) – Bài báo bình duyệt', score: 25, pass: true, note: 'Đạt chuẩn (25/25) – Bài báo khoa học peer-reviewed, phương pháp định lượng rõ ràng.' },
            { name: 'Nguồn 3: Blog cá nhân ẩn danh – “AI làm học sinh lười đi 100%”', score: 8, pass: false, note: 'Loại bỏ (8/25) – Thiếu tác giả, số liệu phóng đại, không có nguồn kiểm chứng.' }
          ]
        },
        c: {
          max: 5,
          label: 'Tiêu chí C – Currency (Tính cập nhật, /5)',
          sources: [
            { name: 'Nguồn 1: Báo cáo UNESCO (2023)', score: 5, pass: true, note: 'Xuất bản 2023, cập nhật trực tiếp bối cảnh AI tạo sinh.' },
            { name: 'Nguồn 2: Tạp chí Computers & Education: AI (2024)', score: 5, pass: true, note: 'Xuất bản 2024, phản ánh dữ liệu sinh viên mới nhất.' },
            { name: 'Nguồn 3: Blog cá nhân ẩn danh', score: 2, pass: false, note: 'Không ghi rõ ngày đăng tải hoặc lịch sử cập nhật.' }
          ]
        },
        r: {
          max: 5,
          label: 'Tiêu chí R – Relevance (Tính liên quan, /5)',
          sources: [
            { name: 'Nguồn 1: Báo cáo UNESCO (2023)', score: 5, pass: true, note: 'Trực tiếp định hướng ứng dụng GenAI trong giáo dục đại học.' },
            { name: 'Nguồn 2: Tạp chí Computers & Education: AI (2024)', score: 5, pass: true, note: 'Phân tích đúng trọng tâm năng lực tự học của sinh viên.' },
            { name: 'Nguồn 3: Blog cá nhân ẩn danh', score: 3, pass: false, note: 'Có đề cập chủ đề nhưng góc nhìn phiến diện, cảm tính.' }
          ]
        },
        a1: {
          max: 5,
          label: 'Tiêu chí A – Authority (Thẩm quyền, /5)',
          sources: [
            { name: 'Nguồn 1: Báo cáo UNESCO (2023)', score: 5, pass: true, note: 'Tổ chức Giáo dục, Khoa học và Văn hóa Liên Hợp Quốc (UNESCO).' },
            { name: 'Nguồn 2: Tạp chí Computers & Education: AI (2024)', score: 5, pass: true, note: 'Nhà nghiên cứu đại học, quy trình bình duyệt khoa học nghiêm ngặt.' },
            { name: 'Nguồn 3: Blog cá nhân ẩn danh', score: 1, pass: false, note: 'Không ghi tên tác giả, không có cơ quan học thuật bảo chứng.' }
          ]
        },
        a2: {
          max: 5,
          label: 'Tiêu chí A – Accuracy (Tính chính xác, /5)',
          sources: [
            { name: 'Nguồn 1: Báo cáo UNESCO (2023)', score: 5, pass: true, note: 'Lập luận chặt chẽ, hệ thống tài liệu tham khảo minh bạch.' },
            { name: 'Nguồn 2: Tạp chí Computers & Education: AI (2024)', score: 5, pass: true, note: 'Phương pháp nghiên cứu định lượng rõ, minh bạch số liệu.' },
            { name: 'Nguồn 3: Blog cá nhân ẩn danh', score: 1, pass: false, note: 'Con số “100%” phóng đại, không kèm bất kỳ dẫn chứng nào.' }
          ]
        },
        p: {
          max: 5,
          label: 'Tiêu chí P – Purpose (Mục đích, /5)',
          sources: [
            { name: 'Nguồn 1: Báo cáo UNESCO (2023)', score: 5, pass: true, note: 'Hỗ trợ chính sách giáo dục, khách quan, phi thương mại.' },
            { name: 'Nguồn 2: Tạp chí Computers & Education: AI (2024)', score: 5, pass: true, note: 'Đóng góp tri thức khoa học, nêu rõ cả lợi ích và hạn chế.' },
            { name: 'Nguồn 3: Blog cá nhân ẩn danh', score: 1, pass: false, note: 'Mục đích câu lượt xem (clickbait), thiên kiến cảm xúc.' }
          ]
        }
      };

      const subtitle = document.getElementById('craap-metric-label');
      const chartEl = document.getElementById('craap-bars');
      const renderCraap = (key) => {
        const d = craapData[key] || craapData.total;
        if (subtitle) subtitle.textContent = d.label;
        if (!chartEl) return;
        chartEl.innerHTML = d.sources
          .map((s) => {
            const pct = Math.round((s.score / d.max) * 100);
            const cls = s.pass ? 'pass' : 'fail';
            return `
              <div class="craap-row">
                <div class="craap-row-head">
                  <span class="craap-source">${s.name}</span>
                  <span class="craap-score ${cls}">${s.score} / ${d.max}</span>
                </div>
                <div class="craap-track" role="progressbar" aria-valuenow="${s.score}" aria-valuemin="0" aria-valuemax="${d.max}" aria-label="${s.name}">
                  <div class="craap-fill ${cls}" style="width: ${pct}%"></div>
                </div>
                <p class="craap-note">${s.note}</p>
              </div>
            `;
          })
          .join('');
      };

      craapBox.querySelectorAll('[data-craap-key]').forEach((btn) => {
        btn.addEventListener('click', () => {
          craapBox.querySelectorAll('[data-craap-key]').forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
          renderCraap(btn.dataset.craapKey);
        });
      });
      renderCraap('total');
    }

    /* ======================================================================
       MODULE 3: Side-by-Side Prompt Comparator (Bài 3)
       ====================================================================== */
    const promptBox = document.getElementById('prompt-comparator');
    if (promptBox) {
      const tabs = promptBox.querySelectorAll('[data-prompt-tab]');
      const panels = promptBox.querySelectorAll('[data-prompt-panel]');
      tabs.forEach((tab) => {
        tab.addEventListener('click', () => {
          const target = tab.dataset.promptTab;
          tabs.forEach((t) => {
            const active = t === tab;
            t.classList.toggle('active', active);
            t.setAttribute('aria-selected', String(active));
          });
          panels.forEach((p) => {
            p.hidden = p.dataset.promptPanel !== target;
          });
        });
      });
    }

    /* ======================================================================
       MODULE 4: Interactive Kanban Board (Bài 4)
       ====================================================================== */
    const kanbanBox = document.getElementById('kanban-interactive');
    if (kanbanBox) {
      const filterBtns = kanbanBox.querySelectorAll('[data-kanban-filter]');
      const cards = kanbanBox.querySelectorAll('.kanban-card');
      const dTitle = document.getElementById('kanban-detail-title');
      const dMeta = document.getElementById('kanban-detail-meta');
      const dDesc = document.getElementById('kanban-detail-desc');

      const updateCounts = () => {
        kanbanBox.querySelectorAll('.kanban-col').forEach((col) => {
          const visible = col.querySelectorAll('.kanban-card:not(.hidden-card)').length;
          const badge = col.querySelector('.kanban-count');
          if (badge) badge.textContent = String(visible);
        });
      };

      filterBtns.forEach((btn) => {
        btn.addEventListener('click', () => {
          const member = btn.dataset.kanbanFilter;
          filterBtns.forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
          cards.forEach((card) => {
            const match = member === 'all' || card.dataset.member === member;
            card.classList.toggle('hidden-card', !match);
          });
          updateCounts();
        });
      });

      cards.forEach((card) => {
        card.addEventListener('click', () => {
          cards.forEach((c) => c.classList.remove('selected'));
          card.classList.add('selected');
          if (dTitle) dTitle.textContent = card.dataset.title || '';
          if (dMeta) dMeta.textContent = `Phụ trách: ${card.dataset.owner} • Công cụ: ${card.dataset.tools} • Hạn chót: ${card.dataset.due}`;
          if (dDesc) dDesc.textContent = card.dataset.detail || '';
        });
      });
      updateCounts();
    }

    /* ======================================================================
       MODULE 5: AI Traffic Light Matrix (Bài 6)
       ====================================================================== */
    const trafficBox = document.getElementById('traffic-matrix');
    if (trafficBox) {
      const filters = trafficBox.querySelectorAll('[data-traffic-filter]');
      const cards = trafficBox.querySelectorAll('.traffic-card');
      filters.forEach((btn) => {
        btn.addEventListener('click', () => {
          const level = btn.dataset.trafficFilter;
          filters.forEach((b) => b.classList.remove('active'));
          btn.classList.add('active');
          cards.forEach((card) => {
            const show = level === 'all' || card.dataset.level === level;
            card.classList.toggle('is-hidden', !show);
          });
        });
      });
    }
  });
})();
