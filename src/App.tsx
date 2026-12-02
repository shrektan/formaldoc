import { useState, useCallback, useMemo, type MouseEvent, type ReactNode } from 'react';
import { Analytics } from '@vercel/analytics/react';
import { StyleDrawer } from './components/StyleSettings';
import { TemplateStrip } from './components/TemplateStrip';
import { MarkdownEditor, type PasteSelection } from './components/Editor/MarkdownEditor';
import { LoadingOverlay } from './components/LoadingOverlay';
import { TextProcessingMenu } from './components/TextProcessingMenu';
import { SeoGuide } from './components/SeoGuide';
import { StyleProvider } from './contexts/StyleContext';
import { LanguageProvider } from './contexts/LanguageContext';
import { useStyles } from './contexts/useStyles';
import { useLanguage } from './hooks/useTranslation';
import { useDocxGenerator, extractTitle, sanitizeFilename } from './hooks/useDocxGenerator';
import { htmlToMarkdown } from './lib/html-to-markdown';
import { unescapeLatex } from './lib/math/latex-to-docx';
import { FEEDBACK_URL, GITHUB_URL, NPM_URL, SEO_META } from './seo/content';
import { GitHubIcon } from './seo/StaticPageShell';
import { examples } from './i18n';
import type { Language } from './i18n';
import type { TemplateName } from './types/styles';
import './styles/app.css';

type PasteMode = 'auto' | 'plain';

const PASTE_MODE_STORAGE_KEY = 'formaldoc.pasteMode';

const isPlainLeftClick = (event: MouseEvent<HTMLAnchorElement>): boolean =>
  !event.metaKey && !event.ctrlKey && !event.shiftKey && !event.altKey && event.button === 0;

function resolveLanguageFromPath(): Language {
  const path = window.location.pathname.replace(/\/+$/, '');
  return path === '/en' ? 'en' : 'cn';
}

const isPasteMode = (value: string): value is PasteMode => value === 'auto' || value === 'plain';

const loadPasteMode = (): PasteMode => {
  if (typeof window === 'undefined') return 'auto';
  try {
    const stored = window.localStorage.getItem(PASTE_MODE_STORAGE_KEY);
    if (stored && isPasteMode(stored)) {
      return stored;
    }
  } catch {
    // Ignore storage errors and fall back to default.
  }
  return 'auto';
};

const savePasteMode = (mode: PasteMode) => {
  if (typeof window === 'undefined') return;
  try {
    window.localStorage.setItem(PASTE_MODE_STORAGE_KEY, mode);
  } catch {
    // Ignore storage errors.
  }
};

function LanguageLink({
  targetLanguage,
  className,
  ariaCurrent,
  children,
}: {
  targetLanguage: Language;
  className: string;
  ariaCurrent?: 'page';
  children: ReactNode;
}) {
  const { language, setLanguage } = useLanguage();
  const meta = SEO_META[targetLanguage];

  return (
    <a
      href={meta.canonicalPath}
      hrefLang={meta.htmlLang}
      className={className}
      aria-current={ariaCurrent}
      onClick={(event) => {
        if (!isPlainLeftClick(event)) return;
        event.preventDefault();
        if (language !== targetLanguage) {
          setLanguage(targetLanguage);
        }
      }}
    >
      {children}
    </a>
  );
}

function LanguageSwitch() {
  const { language } = useLanguage();

  return (
    <nav className="language-switch" aria-label={language === 'cn' ? '语言切换' : 'Language'}>
      <LanguageLink
        targetLanguage="cn"
        className={`lang-btn ${language === 'cn' ? 'active' : ''}`}
        ariaCurrent={language === 'cn' ? 'page' : undefined}
      >
        中文
      </LanguageLink>
      <LanguageLink
        targetLanguage="en"
        className={`lang-btn ${language === 'en' ? 'active' : ''}`}
        ariaCurrent={language === 'en' ? 'page' : undefined}
      >
        EN
      </LanguageLink>
    </nav>
  );
}

function AppContent() {
  const [text, setText] = useState('');
  const [customFilename, setCustomFilename] = useState('');
  const [isSettingsOpen, setIsSettingsOpen] = useState(false);
  const [showHeadingHint, setShowHeadingHint] = useState(false);
  const [showEscapedLatexHint, setShowEscapedLatexHint] = useState(false);
  const [showPasteUndoHint, setShowPasteUndoHint] = useState(false);
  const [pasteUndoState, setPasteUndoState] = useState<{
    prePasteContent: string;
    selection: PasteSelection;
    plainText: string;
  } | null>(null);
  const [pasteMode, setPasteMode] = useState<PasteMode>(loadPasteMode);
  const [titleLevel, setTitleLevel] = useState(1);
  const { styles, currentTemplate, template, setTemplate } = useStyles();
  const { language, t } = useLanguage();
  const { generate, isGenerating, error } = useDocxGenerator();

  // Auto-detect filename from markdown title
  const detectedFilename = useMemo(() => {
    const title = extractTitle(text);
    return title ? sanitizeFilename(title) : '';
  }, [text]);

  const handleTemplateSelect = (templateId: TemplateName) => {
    setTemplate(templateId);
  };

  /**
   * Check if text contains markdown formatting.
   * We look for common markdown patterns, not just headings.
   */
  const markdownPatterns = [
    /^#{1,6}\s+.+$/m, // Headings: # ## ### etc
    /^\s*[-*+]\s+.+$/m, // Unordered list: - * +
    /^\s*\d+\.\s+.+$/m, // Ordered list: 1. 2. etc
    /\*\*.+?\*\*/m, // Bold: **text**
    /\*.+?\*/m, // Italic: *text*
    /\[.+?\]\(.+?\)/m, // Links: [text](url)
    /^\s*>\s+.+$/m, // Blockquote: > text
    /`[^`]+`/m, // Inline code: `code`
    /^```/m, // Code block: ```
    /^\|.+\|$/m, // Table: |col|col|
    /^\s*[-*_]{3,}\s*$/m, // Horizontal rule: --- or *** or ___
    /\$\$.+?\$\$/s, // Block math: $$...$$
    /\$.+?\$/m, // Inline math: $...$
  ];

  const containsMarkdown = (content: string): boolean => {
    const trimmed = content.trim();
    if (!trimmed) {
      return false;
    }
    return markdownPatterns.some((pattern) => pattern.test(trimmed));
  };

  const checkForMarkdown = (content: string) => {
    const trimmed = content.trim();
    if (trimmed.length < 50) {
      setShowHeadingHint(false);
      return;
    }

    const hasMarkdown = containsMarkdown(trimmed);
    setShowHeadingHint(!hasMarkdown);
  };

  /**
   * Detect if text contains escaped LaTeX (e.g., \\frac instead of \frac).
   * This commonly happens when copying from AI chatbots like Claude/ChatGPT.
   */
  const detectEscapedLatex = (content: string): boolean => {
    // Look for double-backslash patterns inside math environments ($...$ or $$...$$)
    // Common escaped commands: \\frac, \\left, \\right, \\sum, \\int, \\alpha, etc.
    const escapedPattern =
      /\$[^$]*\\\\(frac|left|right|sum|int|prod|lim|sqrt|alpha|beta|gamma|delta|times|cdot|leq|geq|neq)[^$]*\$/;
    return escapedPattern.test(content);
  };

  /**
   * Fix escaped LaTeX by converting double backslashes to single.
   */
  const handleFixEscapedLatex = () => {
    const fixed = unescapeLatex(text);
    setText(fixed);
    setShowEscapedLatexHint(false);
    // Re-check for markdown after fixing
    checkForMarkdown(fixed);
  };

  const handleGenerate = () => {
    // Use custom filename if set, otherwise use auto-detected
    const filename = customFilename.trim() || detectedFilename;
    generate(text, styles, currentTemplate.documentSettings, filename, titleLevel);
  };

  const handleLoadExample = () => {
    setText(examples[language]);
    setShowHeadingHint(false);
  };

  const handleClear = () => {
    setText('');
    setCustomFilename('');
    setShowHeadingHint(false);
    setShowEscapedLatexHint(false);
    setShowPasteUndoHint(false);
    setPasteUndoState(null);
  };

  const handleTextProcessingChange = (newText: string) => {
    setText(newText);
    checkForMarkdown(newText);
  };

  const hasRichHtml = (html: string): boolean =>
    /<(table|tr|th|td|ul|ol|li|h[1-6]|blockquote|pre|code|strong|em|b|i|br|hr|p)\b/i.test(html);

  // Handle paste from HTML (e.g., AI chatbots)
  const handlePaste = (
    html: string,
    plainText: string,
    selection: PasteSelection
  ): string | null => {
    setShowHeadingHint(false);
    setShowPasteUndoHint(false);
    setPasteUndoState(null);
    const plainHasMarkdown = containsMarkdown(plainText);
    if (pasteMode === 'plain' || !html || plainHasMarkdown) {
      checkForMarkdown(plainText);
      if (detectEscapedLatex(plainText)) {
        setShowEscapedLatexHint(true);
      }
      return plainText;
    }

    const markdown = htmlToMarkdown(html);

    const shouldShowPasteUndoHint = markdown.trim() !== plainText.trim() || hasRichHtml(html);

    // Show undo hint for rich HTML paste even if Markdown matches plain text
    if (shouldShowPasteUndoHint && plainText.trim().length > 0) {
      // Store full undo state: pre-paste content, selection, and plain text
      setPasteUndoState({
        prePasteContent: text,
        selection,
        plainText,
      });
      setShowPasteUndoHint(true);
      // Auto-dismiss after 8 seconds
      setTimeout(() => {
        setShowPasteUndoHint(false);
      }, 8000);
    }

    checkForMarkdown(markdown);
    // Detect escaped LaTeX in pasted content
    if (detectEscapedLatex(markdown)) {
      setShowEscapedLatexHint(true);
    }
    return markdown;
  };

  // Handle undo paste - replace converted markdown with plain text at original position
  const handleUndoPaste = () => {
    if (pasteUndoState !== null) {
      const { prePasteContent, selection, plainText } = pasteUndoState;
      // Reconstruct: pre-paste content with plain text inserted at original selection
      const restoredText =
        prePasteContent.substring(0, selection.start) +
        plainText +
        prePasteContent.substring(selection.end);
      setText(restoredText);
      setShowPasteUndoHint(false);
      setPasteUndoState(null);
      checkForMarkdown(restoredText);
    }
  };

  // Handle text changes from the editor
  const handleTextChange = (value: string) => {
    setText(value);
    // Dismiss paste undo hint on any edit
    setShowPasteUndoHint(false);
    setPasteUndoState(null);
    checkForMarkdown(value);
    // Detect escaped LaTeX (only show hint if not already dismissed for this content)
    if (detectEscapedLatex(value)) {
      setShowEscapedLatexHint(true);
    }
  };

  const altLanguage: Language = language === 'cn' ? 'en' : 'cn';

  return (
    <div className="app-simple">
      <div className="workspace-viewport">
        {/* Header */}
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
              <LanguageSwitch />
            </div>
          </div>
          <p className="tip">{t.header.tip}</p>
          {/* Template strip */}
          <TemplateStrip
            currentTemplate={template}
            onSelect={handleTemplateSelect}
            onOpenSettings={() => setIsSettingsOpen(true)}
          />
        </header>

        {/* Main content */}
        <main className="main-simple">
          {/* Textarea */}
          <div className="input-section">
            <div className="input-header">
              <div className="input-actions">
                <div className="input-actions-left">
                  <div className="paste-mode">
                    <label htmlFor="paste-mode">{t.input.pasteModeLabel}</label>
                    <select
                      id="paste-mode"
                      value={pasteMode}
                      onChange={(e) => {
                        const nextMode = e.target.value as PasteMode;
                        setPasteMode(nextMode);
                        savePasteMode(nextMode);
                      }}
                    >
                      <option value="auto">{t.input.pasteModeAuto}</option>
                      <option value="plain">{t.input.pasteModePlain}</option>
                    </select>
                  </div>
                  <TextProcessingMenu
                    text={text}
                    onTextChange={handleTextProcessingChange}
                    disabled={!text.trim()}
                  />
                </div>
                <div className="input-actions-right">
                  <button
                    className="action-btn"
                    onClick={() => setIsSettingsOpen(true)}
                    type="button"
                  >
                    {t.buttons.customize}
                  </button>
                  <button className="action-btn" onClick={handleLoadExample} type="button">
                    {t.buttons.example}
                  </button>
                  <button
                    className="action-btn action-btn-secondary"
                    onClick={handleClear}
                    type="button"
                    disabled={!text.trim()}
                  >
                    {t.buttons.clear}
                  </button>
                </div>
              </div>
            </div>
            <MarkdownEditor
              value={text}
              onChange={handleTextChange}
              onPaste={handlePaste}
              placeholder={t.input.placeholder}
            />
            {/* Heading hint for mobile users */}
            {showHeadingHint && (
              <div className="heading-hint">
                <span>{t.hints.noHeadings}</span>
                <button
                  type="button"
                  className="hint-close"
                  onClick={() => setShowHeadingHint(false)}
                  aria-label={t.hints.closeHint}
                >
                  ×
                </button>
              </div>
            )}

            {/* Escaped LaTeX hint */}
            {showEscapedLatexHint && (
              <div className="heading-hint">
                <span>{t.hints.escapedLatex}</span>
                <button type="button" className="fix-btn" onClick={handleFixEscapedLatex}>
                  {t.hints.fixEscapedLatex}
                </button>
                <button
                  type="button"
                  className="hint-close"
                  onClick={() => setShowEscapedLatexHint(false)}
                  aria-label={t.hints.closeHint}
                >
                  ×
                </button>
              </div>
            )}

            {/* Paste undo hint */}
            {showPasteUndoHint && (
              <div className="heading-hint">
                <span>{t.hints.pasteConverted}</span>
                <button type="button" className="fix-btn" onClick={handleUndoPaste}>
                  {t.hints.undoPaste}
                </button>
                <button
                  type="button"
                  className="hint-close"
                  onClick={() => {
                    setShowPasteUndoHint(false);
                    setPasteUndoState(null);
                  }}
                  aria-label={t.hints.closeHint}
                >
                  ×
                </button>
              </div>
            )}

            {/* Title level selector */}
            <div className="filename-row">
              <label htmlFor="title-level">{language === 'cn' ? '标题级别' : 'Title Level'}</label>
              <select
                id="title-level"
                className="title-level-select"
                value={titleLevel}
                onChange={(e) => setTitleLevel(Number(e.target.value))}
              >
                <option value={1}># H1</option>
                <option value={2}>## H2</option>
                <option value={3}>### H3</option>
                <option value={4}>#### H4</option>
                <option value={5}>##### H5</option>
              </select>
            </div>

            {/* Filename input */}
            <div className="filename-row">
              <label htmlFor="filename">{t.filename.label}</label>
              <div className="filename-input-wrapper">
                <input
                  type="text"
                  id="filename"
                  className="filename-input"
                  value={customFilename || detectedFilename}
                  onChange={(e) => setCustomFilename(e.target.value)}
                  placeholder={t.filename.placeholder}
                />
                <span className="filename-ext">.docx</span>
                {customFilename && (
                  <button
                    type="button"
                    className="filename-reset"
                    onClick={() => setCustomFilename('')}
                    title={t.filename.reset}
                  >
                    ×
                  </button>
                )}
              </div>
            </div>
          </div>

          {/* Error message */}
          {error && <div className="error-msg">{error}</div>}

          {/* Generate button */}
          <button
            className="generate-btn"
            onClick={handleGenerate}
            disabled={!text.trim() || isGenerating}
            type="button"
          >
            {isGenerating ? t.buttons.downloading : t.buttons.download}
          </button>
        </main>
      </div>

      {/* Below-the-fold guide & FAQ */}
      <SeoGuide />

      {/* Footer */}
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
        <LanguageLink targetLanguage={altLanguage} className="footer-link">
          {t.footer.switchLanguage}
        </LanguageLink>
        <p className="version">v{__APP_VERSION__}</p>
      </footer>

      {/* Settings drawer */}
      <StyleDrawer isOpen={isSettingsOpen} onClose={() => setIsSettingsOpen(false)} />

      {/* Loading overlay */}
      <LoadingOverlay isVisible={isGenerating} message={t.loading.generating} />
    </div>
  );
}

function AppWithLanguage({
  language,
  onLanguageChange,
}: {
  language: Language;
  onLanguageChange: (lang: Language) => void;
}) {
  const { currentTemplate, setTemplate } = useStyles();

  const handleLanguageChange = useCallback(
    (lang: Language) => {
      // Notify App to update state (triggers StyleProvider remount)
      onLanguageChange(lang);

      // Auto-switch template only if current template's category doesn't match language
      const currentCategory = currentTemplate.category;
      const targetCategory = lang === 'cn' ? 'chinese' : 'english';

      if (currentCategory !== targetCategory) {
        // Switch to default template for the new language
        const templateForLang = lang === 'cn' ? 'cn-general' : 'en-standard';
        setTemplate(templateForLang);
      }
    },
    [currentTemplate.category, setTemplate, onLanguageChange]
  );

  return (
    <LanguageProvider initialLanguage={language} onLanguageChange={handleLanguageChange}>
      <AppContent />
      <Analytics />
    </LanguageProvider>
  );
}

function App() {
  // Resolve initial language strictly from URL path to match static HTML & canonical URLs
  const [language, setLanguage] = useState<Language>(() => resolveLanguageFromPath());

  return (
    // Key forces StyleProvider to remount and reload settings when language changes
    <StyleProvider key={language} language={language}>
      <AppWithLanguage language={language} onLanguageChange={setLanguage} />
    </StyleProvider>
  );
}

export default App;
