import { useLanguage } from '../../hooks/useTranslation';
import { GITHUB_URL, NPM_URL, SEO_GUIDE } from '../../seo/content';
import './SeoGuide.css';

export function SeoGuide() {
  const { language } = useLanguage();
  const guide = SEO_GUIDE[language];

  return (
    <section className="seo-guide" aria-labelledby="seo-intro-heading">
      <div className="seo-block">
        <p className="seo-eyebrow">{guide.eyebrow}</p>
        <h2 id="seo-intro-heading">{guide.introHeading}</h2>
        <p className="seo-lead">{guide.introLead}</p>
        <div className="seo-highlights">
          {guide.highlights.map((item) => (
            <article className="seo-card" key={item.title}>
              <h3>{item.title}</h3>
              <p>{item.description}</p>
            </article>
          ))}
        </div>
      </div>

      <section className="seo-block" aria-labelledby="seo-templates-heading">
        <h2 id="seo-templates-heading">{guide.templatesHeading}</h2>
        <p className="seo-lead">{guide.templatesLead}</p>
        <div className="seo-table-wrap">
          <table className="seo-table">
            <thead>
              <tr>
                <th scope="col">{guide.templateColumns.template}</th>
                <th scope="col">{guide.templateColumns.specs}</th>
                <th scope="col">{guide.templateColumns.bestFor}</th>
              </tr>
            </thead>
            <tbody>
              {guide.templates.map((row) => (
                <tr key={row.id}>
                  <td>
                    <strong>{row.name}</strong>
                  </td>
                  <td>{row.specs}</td>
                  <td>{row.bestFor}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      </section>

      <section className="seo-block" aria-labelledby="seo-syntax-heading">
        <h2 id="seo-syntax-heading">{guide.syntaxHeading}</h2>
        <p className="seo-lead">{guide.syntaxLead}</p>
        <ul className="seo-syntax-grid">
          {guide.syntaxItems.map((item) => (
            <li className="seo-syntax-item" key={item.label}>
              <div className="seo-syntax-head">
                <code className="seo-syntax-code">{item.syntax}</code>
                <span className="seo-syntax-label">{item.label}</span>
              </div>
              <p>{item.detail}</p>
            </li>
          ))}
        </ul>
      </section>

      <section className="seo-block seo-faq" aria-labelledby="seo-faq-heading">
        <h2 id="seo-faq-heading">{guide.faqHeading}</h2>
        <div className="seo-faq-list">
          {guide.faqs.map((faq) => (
            <details className="seo-faq-item" key={faq.question}>
              <summary className="seo-faq-summary">{faq.question}</summary>
              <div className="seo-faq-answer">
                <p>{faq.answer}</p>
              </div>
            </details>
          ))}
        </div>
      </section>

      <section className="seo-block seo-automation" aria-labelledby="seo-automation-heading">
        <h2 id="seo-automation-heading">{guide.automationHeading}</h2>
        <p className="seo-lead">{guide.automationLead}</p>
        <pre className="seo-cli-box">
          <code>{guide.cliCommand}</code>
        </pre>
        <div className="seo-ext-links">
          <a href={GITHUB_URL} target="_blank" rel="noopener noreferrer">
            {guide.githubLabel}
          </a>
          <a href={NPM_URL} target="_blank" rel="noopener noreferrer">
            {guide.npmLabel}
          </a>
        </div>
      </section>
    </section>
  );
}
