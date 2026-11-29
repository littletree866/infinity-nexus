const StorageManager = {
    get: (key) => {
        try {
            return localStorage.getItem(key);
        } catch (e) {
            console.warn('Storage get error:', e);
            return null;
        }
    },
    set: (key, value) => {
        try {
            localStorage.setItem(key, value);
        } catch (e) {
            console.warn('Storage set error:', e);
        }
    },
    remove: (key) => {
        try {
            localStorage.removeItem(key);
        } catch (e) {
            console.warn('Storage remove error:', e);
        }
    }
};

const CURRENT_VERSION = '1.3.2b';
const LATEST_UPDATE_DATE = 'November 28, 2026';

function initTheme() {
    const savedTheme = StorageManager.get('theme') || 'dark';
    document.documentElement.setAttribute('data-theme', savedTheme);
    updateThemeIcon(savedTheme);
}

function updateThemeIcon(theme) {
    const icon = document.getElementById('themeIcon');
    if (icon) {
        icon.textContent = theme === 'dark' ? '☀️' : '🌙';
    }
}

function toggleTheme() {
    const current = document.documentElement.getAttribute('data-theme') || 'dark';
    const nextTheme = current === 'dark' ? 'light' : 'dark';
    document.documentElement.setAttribute('data-theme', nextTheme);
    StorageManager.set('theme', nextTheme);
    updateThemeIcon(nextTheme);
}

function showAnnouncement(isNewUser, previousVersion) {
    const overlay = document.getElementById('announcementOverlay');
    if (!overlay) return;

    let badgeText = isNewUser ? 'Welcome!' : 'Update Available';
    let title = isNewUser ? 'Welcome to Infinity Nexus!' : "What's New";
    let statusHtml = isNewUser
        ? '<strong>Welcome to Infinity Nexus!</strong>'
        : `<strong>${previousVersion ? 'Updated from v' + previousVersion + ' to v' + CURRENT_VERSION : 'Updated to v' + CURRENT_VERSION}</strong><br><small>Released: ${LATEST_UPDATE_DATE}</small>`;

    let contentHtml = isNewUser ? `
        <div class="announcement-user-status">
            <strong>Welcome to Infinity Nexus!</strong>
        </div>
        <div class="announcement-content">
            <h3>What's New in v${CURRENT_VERSION}</h3>
            <p><strong>Released:</strong> ${LATEST_UPDATE_DATE}</p>
            <p>This update brings major improvements to games!</p>
            <h3>Major Updates Include:</h3>
            <ul>
                <li>Organization of code structure</li>
                <li>New Game: Starfarer</li>
                <li>Pokédex Update</li>
                <li>Seperate CSS and JS files for better performance</li>
                <li>Bugfixes</li>
            </ul>
            <p style="margin-top: 16px; font-size: 0.95rem; color: var(--text-muted);">
                For detailed release notes, visit the <a href="info/updateinfo/news/index.html">News & Updates</a> page.
            </p>
        </div>
    ` : `
        <div class="announcement-user-status">
            ${statusHtml}
        </div>
        <div class="announcement-content">
            <h3>What's New</h3>
            <p>Check out this update with lots of improvements!</p>
            <h3>Key Improvements:</h3>
            <ul>
                <li>Organization of code structure</li>
                <li>New Game: Starfarer</li>
                <li>Pokédex Update</li>
                <li>Seperate CSS and JS files for better performance</li>
                <li>Bugfixes</li>
            </ul>
            <p style="margin-top: 16px; font-size: 0.95rem; color: var(--text-muted);">
                <a href="info/updateinfo/news/index.html" style="font-weight: 600;">View Full Changelog →</a>
            </p>
        </div>
    `;

    overlay.innerHTML = `
        <div class="announcement-modal" role="dialog" aria-modal="true" aria-labelledby="welcomeTitle">
            <div class="announcement-header">
                <h2 class="announcement-title" id="welcomeTitle">${title}</h2>
                <span class="announcement-badge">${badgeText}</span>
            </div>
            ${contentHtml}
            <div class="announcement-actions">
                <button class="announcement-close-btn" type="button">Get Started →</button>
            </div>
        </div>
    `;

    overlay.hidden = false;

    const closeBtn = overlay.querySelector('.announcement-close-btn');
    closeBtn?.addEventListener('click', () => {
        overlay.hidden = true;
        StorageManager.set('lastSeenVersion', CURRENT_VERSION);
    });

    overlay.addEventListener('click', (event) => {
        if (event.target === overlay) {
            overlay.hidden = true;
            StorageManager.set('lastSeenVersion', CURRENT_VERSION);
        }
    }, { once: true });
}

function checkAndShowAnnouncement() {
    const lastSeenVersion = StorageManager.get('lastSeenVersion');
    const userFirstVisit = StorageManager.get('userFirstVisit');

    if (!userFirstVisit) {
        StorageManager.set('userFirstVisit', new Date().toISOString());
        showAnnouncement(true, lastSeenVersion);
    } else if (lastSeenVersion !== CURRENT_VERSION) {
        showAnnouncement(false, lastSeenVersion);
    }

    StorageManager.set('lastSeenVersion', CURRENT_VERSION);
}

function initWelcomeModal() {
    requestAnimationFrame(() => {
        checkAndShowAnnouncement();
    });
}

document.addEventListener('DOMContentLoaded', function () {
    initTheme();
    initWelcomeModal();

    const yearEl = document.getElementById('copyright-year');
    if (yearEl) {
        yearEl.textContent = new Date().getFullYear();
    }

    const themeToggleBtn = document.getElementById('themeToggle');
    if (themeToggleBtn) {
        themeToggleBtn.addEventListener('click', toggleTheme);
    }
});
