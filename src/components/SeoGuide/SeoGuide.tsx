import { useLanguage } from '../../hooks/useTranslation';
import { SeoGuideView } from './SeoGuideView';
import './SeoGuide.css';

export function SeoGuide() {
  const { language } = useLanguage();
  return <SeoGuideView language={language} />;
}
