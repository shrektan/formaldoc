import type { Language } from '../i18n/translations';
import { TEMPLATES } from '../lib/styles/templates';
import type { Template, TemplateName } from '../types/styles';

export const SITE_URL = 'https://formaldoc.app';
export const GITHUB_URL = 'https://github.com/shrektan/formaldoc';
export const NPM_URL = 'https://www.npmjs.com/package/formaldoc';
export const FEEDBACK_URL = 'mailto:support@formaldoc.app?subject=FormalDoc%20Feedback';

export interface SeoMeta {
  htmlLang: 'en' | 'zh-CN';
  ogLocale: 'en_US' | 'zh_CN';
  ogLocaleAlternate: 'zh_CN' | 'en_US';
  canonicalPath: '/' | '/en';
  ogImage: '/og-en.png' | '/og-cn.png';
  ogImageAlt: string;
  priceCurrency: 'USD' | 'CNY';
  title: string;
  description: string;
  keywords: string;
  ogTitle: string;
  ogDescription: string;
}

export interface SeoHighlight {
  title: string;
  description: string;
}

export interface SeoTemplateRow {
  id: TemplateName;
  name: string;
  specs: string;
  bestFor: string;
}

export interface SeoSyntaxItem {
  syntax: string;
  label: string;
  detail: string;
}

export interface SeoFaqItem {
  question: string;
  answer: string;
}

export interface SeoGuideContent {
  eyebrow: string;
  introHeading: string;
  introLead: string;
  highlights: SeoHighlight[];
  templatesHeading: string;
  templatesLead: string;
  templateColumns: {
    template: string;
    specs: string;
    bestFor: string;
  };
  templates: SeoTemplateRow[];
  syntaxHeading: string;
  syntaxLead: string;
  syntaxItems: SeoSyntaxItem[];
  faqHeading: string;
  faqs: SeoFaqItem[];
  automationHeading: string;
  automationLead: string;
  cliCommand: string;
  githubLabel: string;
  npmLabel: string;
  featureList: string[];
}

export const SEO_META: Record<Language, SeoMeta> = {
  cn: {
    htmlLang: 'zh-CN',
    ogLocale: 'zh_CN',
    ogLocaleAlternate: 'en_US',
    canonicalPath: '/',
    ogImage: '/og-cn.png',
    ogImageAlt:
      'FormalDoc — Markdown 与 AI 内容一键转规范 Word (.docx)，支持原生可编辑公式与 GB/T 9704 公文排版',
    priceCurrency: 'CNY',
    title: 'FormalDoc — Markdown/AI 转 Word：原生可编辑公式与 GB/T 9704 公文排版',
    description:
      '免费在线将 Markdown 及 DeepSeek、ChatGPT、豆包、千问、Kimi、Claude 回复一键转为规范 Word(.docx)。支持 LaTeX 原生可编辑公式(OMML)、GB/T 9704 国标公文、学术论文与商务模板，纯浏览器本地处理不上传。',
    keywords:
      'Markdown转Word,AI转Word,DeepSeek转Word,ChatGPT转Word,豆包转Word,Kimi转Word,千问转Word,LaTeX公式转Word,原生Word公式,公文格式,GB/T 9704,Markdown转docx',
    ogTitle: 'FormalDoc — Markdown/AI 转 Word：原生可编辑公式与 GB/T 9704 公文',
    ogDescription:
      '一键将 Markdown、DeepSeek、ChatGPT、豆包等回复转为规范 .docx。LaTeX 自动转原生可编辑 Word 公式，内置 GB/T 9704 公文与学术模板，纯本地处理。',
  },
  en: {
    htmlLang: 'en',
    ogLocale: 'en_US',
    ogLocaleAlternate: 'zh_CN',
    canonicalPath: '/en',
    ogImage: '/og-en.png',
    ogImageAlt:
      'FormalDoc — Convert Markdown and AI output into formatted Word (.docx) with native editable equations',
    priceCurrency: 'USD',
    title: 'FormalDoc — Markdown & AI to Word (.docx) with Editable Equations',
    description:
      'Convert Markdown, ChatGPT, Claude, DeepSeek & Gemini output into formatted Word (.docx) with native editable LaTeX equations (OMML), formal styles & tables. Free, local-first, no login.',
    keywords:
      'markdown to word,markdown to docx,AI to Word,ChatGPT to Word,Claude to Word,DeepSeek to Word,LaTeX to Word equations,OMML equations,editable Word equations,formal docx templates,GB/T 9704',
    ogTitle: 'FormalDoc — Markdown & AI to Word (.docx) with Editable Equations',
    ogDescription:
      'Turn Markdown and AI chat output into styled Word (.docx) documents with native editable OMML math equations, formal templates, and tables. 100% browser-local.',
  },
};

const TEMPLATE_ORDER: Record<Language, TemplateName[]> = {
  cn: [
    'cn-gov',
    'cn-general',
    'cn-academic',
    'cn-report',
    'en-standard',
    'en-business',
    'en-academic',
    'en-legal',
  ],
  en: [
    'en-standard',
    'en-business',
    'en-academic',
    'en-legal',
    'cn-gov',
    'cn-general',
    'cn-academic',
    'cn-report',
  ],
};

const TEMPLATE_BEST_FOR: Record<Language, Record<TemplateName, string>> = {
  cn: {
    'cn-gov': 'GB/T 9704-2012 党政机关公文、通知、请示、汇报材料',
    'cn-general': '日常说明文档、技术笔记、中英文混排资料',
    'cn-academic': '学位论文、期刊投稿、含大量公式与脚注的科研初稿',
    'cn-report': '工作总结、项目复盘、分析报告与正式汇报',
    'en-standard': '标准英文文档、外语作业与通用报告',
    'en-business': '现代英文商业方案、邮件附件与客户交付物',
    'en-academic': 'APA 风格英文论文、课程论文与文献综述',
    'en-legal': '英文合同、协议条款与法律文书',
  },
  en: {
    'en-standard': 'General English reports, handouts, and clean everyday documents',
    'en-business': 'Modern corporate proposals, memos, and client deliverables',
    'en-academic': 'APA-style essays, research drafts, and university coursework',
    'en-legal': 'Contracts, agreements, briefs, and formal legal filings',
    'cn-gov': 'GB/T 9704-2012 Chinese official notices, memos, and reports',
    'cn-general': 'Everyday Chinese technical notes and bilingual docs',
    'cn-academic': 'Chinese theses, journal manuscripts, and technical papers',
    'cn-report': 'Chinese business reviews, project plans, and work summaries',
  },
};

const CN_ENGLISH_TEMPLATE_NAMES: Partial<Record<TemplateName, string>> = {
  'en-standard': '英文标准',
  'en-business': '英文商务',
  'en-academic': '英文学术',
  'en-legal': '英文法律',
};

const EN_CHINESE_TEMPLATE_NAMES: Partial<Record<TemplateName, string>> = {
  'cn-gov': 'CN Government',
  'cn-general': 'CN General',
  'cn-academic': 'CN Academic',
  'cn-report': 'CN Report',
};

const CN_LINE_SPACING_LABELS: Record<string, string> = {
  '1.5': '1.5倍行距',
  '1.15': '1.15倍行距',
  Double: '双倍行距',
};

const EN_FONT_LABELS: Record<string, string> = {
  仿宋: 'FangSong',
  宋体: 'SimSun',
};

const EN_SPACING_LABELS: Record<string, string> = {
  固定28磅: 'Fixed 28pt spacing',
  '1.5倍': '1.5 spacing',
  '1.5': '1.5 spacing',
  '1.15': '1.15 spacing',
  Double: 'Double-spaced',
};

const EN_INDENT_LABELS: Record<string, string> = {
  首行缩进: 'First-line indent',
  无缩进: 'No indent',
  'First line': 'First-line indent',
  'No indent': 'No indent',
};

function formatTemplateSpecs(template: Template, lang: Language): string {
  const { bodyFont, bodyEnglishFont, headingFont, lineSpacing, indent } = template.specs;
  const bodySize = template.styles.bodyText.size;
  const leftMarginInches = template.documentSettings.margins?.left
    ? +(template.documentSettings.margins.left / 1440).toFixed(2)
    : 1;

  if (lang === 'cn') {
    const fontText = bodyEnglishFont
      ? `${bodyFont} ${bodySize}pt + ${bodyEnglishFont}`
      : `${bodyFont} ${bodySize}pt`;
    const spacingText = CN_LINE_SPACING_LABELS[lineSpacing] ?? `${lineSpacing}行距`;
    const indentText =
      indent === 'First line' ? '首行缩进' : indent === 'No indent' ? '无缩进' : indent;
    const extras: string[] = [];
    if (template.category === 'english' && headingFont) {
      extras.push(`${headingFont} 标题`);
    }
    if (template.documentSettings.pageNumberFormat === 'dash') {
      extras.push('“- 1 -”页码');
    }
    if (leftMarginInches > 1) {
      extras.push(`左侧 ${leftMarginInches} 英寸装订距`);
    }
    return [fontText, spacingText, indentText, ...extras].join(' · ');
  }

  const displayBodyFont = EN_FONT_LABELS[bodyFont] ?? bodyFont;
  const fontText = bodyEnglishFont
    ? `${displayBodyFont} + ${bodyEnglishFont} ${bodySize}pt`
    : `${displayBodyFont} ${bodySize}pt`;
  const spacingText = EN_SPACING_LABELS[lineSpacing] ?? lineSpacing;
  const indentText = EN_INDENT_LABELS[indent] ?? indent;
  const extras: string[] = [];
  if (template.category === 'english' && headingFont !== bodyFont) {
    extras.push(`${headingFont} headings`);
  }
  if (template.documentSettings.pageNumberFormat === 'dash') {
    extras.push('Dash page numbers');
  }
  if (leftMarginInches > 1) {
    extras.push(`${leftMarginInches} in left margin`);
  }
  return [fontText, spacingText, indentText, ...extras].join(' · ');
}

function buildTemplateRows(lang: Language): SeoTemplateRow[] {
  return TEMPLATE_ORDER[lang].map((id) => {
    const template = TEMPLATES[id];
    const displayName =
      lang === 'cn'
        ? `${CN_ENGLISH_TEMPLATE_NAMES[id] ?? template.name} (${id})`
        : `${EN_CHINESE_TEMPLATE_NAMES[id] ?? template.nameEn} (${id})`;

    return {
      id,
      name: displayName,
      specs: formatTemplateSpecs(template, lang),
      bestFor: TEMPLATE_BEST_FOR[lang][id],
    };
  });
}

export const SEO_GUIDE: Record<Language, SeoGuideContent> = {
  cn: {
    eyebrow: '功能亮点',
    introHeading: 'Markdown 与 AI 内容一键转规范 Word，保留原生可编辑公式',
    introLead:
      '把 DeepSeek、豆包、千问、Kimi、ChatGPT 或 Claude 的回复直接贴进 Word，常常出现标题层级全乱、表格变形、LaTeX 公式变成一串源码的问题。FormalDoc 在浏览器本地把 Markdown 或复制的富文本直接转成带 Word 命名样式的标准 .docx 文档。',
    highlights: [
      {
        title: '原生可编辑 Word 公式（LaTeX → OMML）',
        description:
          '行内公式（$E = mc^2$）与独立公式（$$...$$）经 MathML 转为 Word 原生 OMML 公式对象，在 Word 和 WPS 中可直接双击修改，不是模糊截图。',
      },
      {
        title: 'GB/T 9704 国标公文与 8 套专业模板',
        description:
          '内置政府公文（仿宋三号 + 固定 28 磅行距）、中文学术论文、企业报告、通用文档及 4 套英文模板，使用真正的 Word 命名样式，方便后续全文一键调格式。',
      },
      {
        title: '专为 AI 对话复制优化的智能粘贴',
        description:
          '直接粘贴 AI 对话的富文本或 Markdown，自动保留标题、嵌套列表、代码块、GFM 表格（支持单元格内 <br> 换行）和原生脚注，还支持一键修复转义公式与清理中文排版。',
      },
      {
        title: '纯浏览器本地生成 · 开源免费 · 支持 CLI',
        description:
          '无需登录、数据绝不上传服务器，加载后支持离线使用。项目按 Apache-2.0 开源，同时提供 npm 包、npx 命令行和 AI Skill 供自动化调用。',
      },
    ],
    templatesHeading: '内置 8 套中英文 Word 排版模板',
    templatesLead:
      '每套模板均配置好标题层级、中英文字体搭配、行距、首行缩进和页码样式，并可在「自定义」抽屉中按需微调。',
    templateColumns: {
      template: '模板名称',
      specs: '正文字体与行距规格',
      bestFor: '适用场景',
    },
    templates: buildTemplateRows('cn'),
    syntaxHeading: '支持的 Markdown、公式与文字处理能力',
    syntaxLead: '针对 AI 生成内容和正式文档交付场景打磨，减少导出后手工返工。',
    syntaxItems: [
      {
        syntax: '$...$ / $$...$$',
        label: '原生可编辑 LaTeX 公式',
        detail:
          '支持行内与居中独立公式、分式、根号、求和积分、希腊字母、矩阵及分段函数，输出 Word 原生 OMML 公式；还提供一键修复 AI 转义反斜杠（\\\\frac）。',
      },
      {
        syntax: '| 列1 | 列2 |',
        label: 'GFM 表格与单元格 <br> 换行',
        detail:
          '自动生成带表头样式和边框的 Word 表格，并把 AI 表格里常见的 <br> 标签转成真实的段内换行。',
      },
      {
        syntax: '[^1]',
        label: '原生 Word 脚注',
        detail:
          '将 Markdown 脚注语法直接映射为 Word 原生脚注引用与底部脚注区，方便学术写作与引用核对。',
      },
      {
        syntax: '# – #####',
        label: '灵活映射“文档标题级别”',
        detail:
          '很多 AI 回答直接从 ## 二级标题开始。可自由指定哪个级别作为 Word“标题”，其余层级自动顺延。',
      },
      {
        syntax: '- / 1. / > / ```',
        label: '多级列表、引用与代码块',
        detail: '保留多级有序/无序列表缩进、引用块、链接、删除线与代码块结构，不再粘成一团纯文本。',
      },
      {
        syntax: '文字处理菜单',
        label: '中文排版一键清理',
        detail:
          '支持英文直引号转中文弯引号（“”）、一键去除多余 **粗斜体** 标记、删除中文字符间多余空格。',
      },
    ],
    faqHeading: '常见问题',
    faqs: [
      {
        question: '转换后的数学公式在 Word 里可以继续编辑吗？',
        answer:
          '可以。FormalDoc 会把 LaTeX 公式经 KaTeX 解析为 MathML，再转为 Word 原生的 OMML 公式对象写入 .docx，而不是插入图片。导出后在 Microsoft Word 和 WPS 中都可以双击继续修改分式、积分、矩阵和上下标。',
      },
      {
        question: '是否支持 GB/T 9704 党政机关公文格式？',
        answer:
          '支持。选择「政府公文 (cn-gov)」模板即可一键套用 GB/T 9704-2012 常用规范：标题宋体 22pt 加粗居中，一级黑体、二级楷体、三四级仿宋加粗，正文三号仿宋（16pt）首行缩进、固定 28 磅行距，以及“- 1 -”样式页码。',
      },
      {
        question: '从 DeepSeek、豆包、Kimi、ChatGPT 复制过来格式老乱怎么办？',
        answer:
          '建议点击 AI 对话框自带的“复制”按钮，或直接框选复制后粘贴到输入框（默认“自动识别”模式会将富文本转回结构化 Markdown）。若需更稳定识别表格和公式，可对 AI 说“请用 Markdown 代码块输出”；遇到公式里出现多余双反斜杠时，点击提示栏的“修复转义”即可。',
      },
      {
        question: '我的文档会上传到服务器吗？涉密或内网材料能用吗？',
        answer:
          '不会上传。所有解析、公式转换和 .docx 打包都在你的浏览器本地完成，没有任何后端文档存储，也不需要注册登录，网页加载后断网也可继续使用。',
      },
      {
        question: '除了网页版，还能在命令行或代码里批量生成吗？',
        answer:
          '可以。FormalDoc 在 npm 开源发布，支持直接使用 npx formaldoc input.md -o output.docx -t cn-gov 命令行转换，也可作为 Node.js 模块或 AI Skill 集成到工作流中。',
      },
    ],
    automationHeading: '开源、npm 包与命令行用法',
    automationLead:
      '除了在线网页版，也可以在终端或 Node.js 脚本中使用完全相同的排版引擎（Apache-2.0 开源）：',
    cliCommand: 'npx formaldoc input.md -o output.docx -t cn-gov',
    githubLabel: 'GitHub 开源仓库',
    npmLabel: 'npm 包主页',
    featureList: [
      '支持将 Markdown 与 DeepSeek、ChatGPT、豆包、千问、Kimi、Claude 回复一键转为 .docx',
      'LaTeX 数学公式转换为 Word 原生可编辑 OMML 公式对象',
      '内置 GB/T 9704-2012 党政公文、学术论文、企业报告等 8 套中英文模板',
      '支持 GFM 表格、<br> 单元格换行、原生 Word 脚注与中文引号空格一键清理',
      '纯浏览器本地处理，无需登录，数据不上传，支持离线与 CLI 命令行使用',
    ],
  },
  en: {
    eyebrow: 'Why FormalDoc',
    introHeading: 'Markdown and AI drafts to real, editable Word (.docx) documents',
    introLead:
      'Copying from ChatGPT, Claude, DeepSeek, or Gemini directly into Word usually breaks headings, flattens tables, and turns math into plain LaTeX strings. FormalDoc converts Markdown or pasted AI rich text into properly styled .docx files right in your browser.',
    highlights: [
      {
        title: 'Native Editable Word Equations (OMML)',
        description:
          'Inline ($E = mc^2$) and block ($$...$$) LaTeX formulas are compiled via MathML into native Word OMML equations—editable inside Microsoft Word and WPS instead of static screenshots.',
      },
      {
        title: 'Named Word Styles & 8 Formal Templates',
        description:
          'Paragraphs, lists, blockquotes, tables, and headings map to real Word named styles (Title, Heading 1–4, Body Text), including GB/T 9704 Chinese official layout, APA academic, business, and legal presets.',
      },
      {
        title: 'Smart AI Paste & Structure Cleanup',
        description:
          'Paste rich text directly from AI chats to normalize headings, nested lists, GFM tables (including <br> line breaks), code blocks, footnotes, and double-escaped AI LaTeX backslashes.',
      },
      {
        title: '100% Browser-Local, Open Source & CLI',
        description:
          'Your text never leaves your device—no account, no upload, and works offline. Prefer scripts or terminals? Run the exact same engine via npm or npx formaldoc.',
      },
    ],
    templatesHeading: 'Built-in Word Templates',
    templatesLead:
      'Every preset configures heading hierarchy, body fonts, line spacing, first-line indentation, and page numbering, and can be fine-tuned in Customize Styles.',
    templateColumns: {
      template: 'Template',
      specs: 'Body Font & Spacing',
      bestFor: 'Best For',
    },
    templates: buildTemplateRows('en'),
    syntaxHeading: 'Supported Markdown, Math & Formatting Details',
    syntaxLead:
      'Designed around real AI output and technical writing—not stripped-down plain text export.',
    syntaxItems: [
      {
        syntax: '$...$ & $$...$$',
        label: 'Inline & Block LaTeX Math',
        detail:
          'Fractions, roots, sums, integrals, Greek letters, matrices, and cases convert to native Word OMML math. Includes one-click fix for escaped \\\\frac formulas copied from AI.',
      },
      {
        syntax: '| col | col |',
        label: 'GFM Tables with <br> Line Breaks',
        detail:
          'Markdown tables render with styled headers and borders, and inline <br> tags inside cells create real multi-line breaks in Word.',
      },
      {
        syntax: '[^1]',
        label: 'Native Word Footnotes',
        detail:
          'Markdown footnote references and definitions map to real Word footnotes rather than plain bracketed text.',
      },
      {
        syntax: '# – #####',
        label: 'Flexible Title Level Mapping',
        detail:
          'Choose whether H1 (#) or deeper headings (H2–H5) become the document Title, shifting lower levels automatically.',
      },
      {
        syntax: '- / 1. / > / ```',
        label: 'Nested Lists, Quotes & Code',
        detail:
          'Multi-level ordered/unordered lists, blockquotes, links, strike-through, and fenced code blocks preserve hierarchy cleanly.',
      },
      {
        syntax: 'Auto / Plain',
        label: 'Smart AI Paste & Text Cleanup',
        detail:
          'Automatically parses copied AI HTML into Markdown (with one-click revert to plain text), plus tools to convert Chinese quotes, strip bold/italic markers, or remove CJK spacing.',
      },
    ],
    faqHeading: 'Frequently Asked Questions',
    faqs: [
      {
        question: 'Are LaTeX formulas exported as images or real editable Word equations?',
        answer:
          'They are exported as real, native Word equations (OMML). FormalDoc converts LaTeX into MathML via KaTeX and transforms it into Office Math Markup Language inside the .docx file, so you can double-click and edit fractions, integrals, matrices, and Greek symbols directly in Microsoft Word or WPS.',
      },
      {
        question:
          'How do I paste from ChatGPT, Claude, DeepSeek, or Gemini without losing formatting?',
        answer:
          'Copy the AI answer using its Copy button (or highlight rich text directly) and paste it into FormalDoc. In Auto paste mode, rich HTML is normalized into clean Markdown including tables, headings, and lists. If an AI chat double-escapes backslashes inside math, click Fix escaping when prompted.',
      },
      {
        question: 'Does FormalDoc support Chinese GB/T 9704 official document formatting?',
        answer:
          'Yes. Select the CN Government (cn-gov) template. It uses GB/T 9704-2012 defaults: Song 22pt bold centered title, HeiTi/KaiTi/FangSong heading hierarchy, FangSong 16pt (Size 3) body text with first-line indentation, fixed 28pt line spacing, and "- 1 -" dash page numbers.',
      },
      {
        question: 'Is my document uploaded to a server or stored anywhere?',
        answer:
          'No. Everything runs locally in your browser using JavaScript—Markdown parsing, LaTeX-to-OMML conversion, and .docx packaging happen entirely on your device. No login is required, and it continues working offline once loaded.',
      },
      {
        question: 'Can I automate FormalDoc in scripts, CI, or AI coding agents?',
        answer:
          'Yes. FormalDoc is also published on npm as a Node.js library, CLI tool (npx formaldoc input.md -o output.docx -t en-standard), and reusable AI Skill under Apache-2.0.',
      },
    ],
    automationHeading: 'Open Source, npm Package & CLI',
    automationLead:
      'Use the exact same conversion engine from your terminal or Node.js scripts (Apache-2.0):',
    cliCommand: 'npx formaldoc input.md -o output.docx -t en-standard',
    githubLabel: 'GitHub Repository',
    npmLabel: 'npm Package',
    featureList: [
      'Convert Markdown and AI chat output (ChatGPT, Claude, DeepSeek, Gemini, Doubao, Qwen, Kimi) to .docx',
      'Native editable Microsoft Word equations (LaTeX to MathML to OMML)',
      '8 built-in Chinese and English Word style templates including GB/T 9704-2012',
      'GFM tables with inline <br> line breaks and native Word footnotes',
      '100% browser-local processing with offline support and no login',
    ],
  },
};

export function buildJsonLd(lang: Language, version: string): Record<string, unknown> {
  const meta = SEO_META[lang];
  const guide = SEO_GUIDE[lang];
  const canonicalUrl = `${SITE_URL}${meta.canonicalPath}`;

  return {
    '@context': 'https://schema.org',
    '@graph': [
      {
        '@type': 'WebApplication',
        '@id': `${canonicalUrl}#app`,
        name: 'FormalDoc',
        url: canonicalUrl,
        description: meta.description,
        applicationCategory: 'UtilitiesApplication',
        operatingSystem: 'Any',
        browserRequirements: 'Requires JavaScript',
        softwareVersion: version,
        inLanguage: meta.htmlLang,
        isAccessibleForFree: true,
        license: 'https://opensource.org/licenses/Apache-2.0',
        codeRepository: GITHUB_URL,
        offers: {
          '@type': 'Offer',
          price: '0',
          priceCurrency: meta.priceCurrency,
        },
        featureList: guide.featureList,
      },
      {
        '@type': 'FAQPage',
        '@id': `${canonicalUrl}#faq`,
        inLanguage: meta.htmlLang,
        mainEntity: guide.faqs.map((faq) => ({
          '@type': 'Question',
          name: faq.question,
          acceptedAnswer: {
            '@type': 'Answer',
            text: faq.answer,
          },
        })),
      },
    ],
  };
}
