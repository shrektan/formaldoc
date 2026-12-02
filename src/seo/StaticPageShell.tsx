import { translations, type Language } from '../i18n/translations';
import { SeoGuideView } from '../components/SeoGuide/SeoGuideView';
import { FEEDBACK_URL, GITHUB_URL, NPM_URL, SEO_META } from './content';

export function GitHubIcon() {
  return (
    <svg viewBox="0 0 24 24" width="24" height="24" fill="currentColor" aria-hidden="true">
      <path d="M12 0C5.37 0 0 5.37 0 12c0 5.31 3.435 9.795 8.205 11.385.6.105.825-.255.825-.57 0-.285-.015-1.23-.015-2.235-3.015.555-3.795-.735-4.035-1.41-.135-.345-.72-1.41-1.23-1.695-.42-.225-1.02-.78-.015-.795.945-.015 1.62.87 1.845 1.23 1.08 1.815 2.805 1.305 3.495.99.105-.78.42-1.305.765-1.605-2.67-.3-5.46-1.335-5.46-5.925 0-1.305.465-2.385 1.23-3.225-.12-.3-.54-1.53.12-3.18 0 0 1.005-.315 3.3 1.23.96-.27 1.98-.405 3-.405s2.04.135 3 .405c2.295-1.56 3.3-1.23 3.3-1.23.66 1.65.24 2.88.12 3.18.765.84 1.23 1.905 1.23 3.225 0 4.605-2.805 5.625-5.475 5.925.435.375.81 1.095.81 2.22 0 1.605-.015 2.895-.015 3.3 0 .315.225.69.825.57A12.02 12.02 0 0024 12c0-6.63-5.37-12-12-12z" />
    </svg>
  );
}

export function StaticPageShell({ language, version }: { language: Language; version: string }) {
  const t = translations[language];
  const altLanguage: Language = language === 'cn' ? 'en' : 'cn';
  const altMeta = SEO_META[altLanguage];

  return (
    <div className="app-simple">
      <div className="workspace-viewport">
        <header className="header-simple">
          <div className="header-title">
            <div className="brand-lockup">
              <span className="logo-frame">
                <img src="/logo.png" alt="FormalDoc Logo" className="logo" width={29} height={29} />
              </span>
              <div className="brand-copy">
                <h1>{t.header.title}</h1>
                <p className="tagline">{t.header.tagline}</p>
              </div>
            </div>
            <div className="header-actions">
              <a
                href={GITHUB_URL}
                target="_blank"
                rel="noopener noreferrer"
                className="github-link"
                title="GitHub"
                aria-label="FormalDoc on GitHub"
              >
                <GitHubIcon />
              </a>
              <nav
                className="language-switch"
                aria-label={language === 'cn' ? '语言切换' : 'Language'}
              >
                <a
                  href={SEO_META.cn.canonicalPath}
                  hrefLang={SEO_META.cn.htmlLang}
                  className={`lang-btn ${language === 'cn' ? 'active' : ''}`}
                  aria-current={language === 'cn' ? 'page' : undefined}
                >
                  中文
                </a>
                <a
                  href={SEO_META.en.canonicalPath}
                  hrefLang={SEO_META.en.htmlLang}
                  className={`lang-btn ${language === 'en' ? 'active' : ''}`}
                  aria-current={language === 'en' ? 'page' : undefined}
                >
                  EN
                </a>
              </nav>
            </div>
          </div>
          <p className="tip">{t.header.tip}</p>
        </header>
        <main className="main-simple" />
      </div>

      <SeoGuideView language={language} />

      <footer className="footer-simple">
        <p>{t.footer.tagline}</p>
        <a
          className="footer-feedback"
          href={FEEDBACK_URL}
          target="_blank"
          rel="noopener noreferrer"
        >
          {t.footer.feedback}
        </a>
        <a className="footer-link" href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
          {t.footer.github}
        </a>
        <a className="footer-link" href={NPM_URL} target="_blank" rel="noopener noreferrer">
          {t.footer.npm}
        </a>
        <a className="footer-link" href={altMeta.canonicalPath} hrefLang={altMeta.htmlLang}>
          {t.footer.switchLanguage}
        </a>
        <p className="version">v{version}</p>
      </footer>
    </div>
  );
}
