import './hero.scss'
import Typewriter from 'typewriter-effect'
import { useTranslation } from 'react-i18next'
import { MdFileDownload, MdWorkOutline } from 'react-icons/md'
import Socialmedia from '@/components/sections/socialMedia'
import { APP_DATA, JOB, cvFor } from '@/helpers/data'
import { Link } from 'react-router-dom'
import { useReducedMotion } from '@/helpers/useClientValue'

interface IProps {
  scrollToExperienceSection?: () => void
}

const HeroLeft = (props: IProps) => {
  const { t, i18n } = useTranslation()
  const reducedMotion = useReducedMotion()
  const lang = i18n.resolvedLanguage === 'en' ? 'en' : 'vi'
  const cv = cvFor(lang)

  // Roles stay within the experience shown on the site: no seniority, no "Architect" (FR-007).
  const roles =
    lang === 'vi'
      ? ['Fullstack Developer', 'Frontend React & Next.js', 'Backend Node.js & NestJS']
      : ['Fullstack Developer', 'React & Next.js Frontend', 'Node.js & NestJS Backend']

  return (
    <div className='hero-left-wrapper'>
      {/* Availability Badge: role, remote and time zone on the first screen (FR-002) */}
      {JOB.OPEN && (
        <div className='status-badge-pulse'>
          <span className='pulse-dot'></span>
          <span>{t('job.badge')}</span>
        </div>
      )}

      {/* Main Greeting & Name */}
      <div className='hero-greeting'>
        <p className='hero-greeting-sub'>
          {t('heroSection.hi')}{' '}
          <span className='wave-emoji' role='img' aria-label='wave'>
            👋
          </span>
        </p>
        <h1 className='hero-name-title'>
          <span className='gradient-text'>{APP_DATA.FULL_NAME}</span>
        </h1>
      </div>

      {/* Dynamic Typewriter Role */}
      <div className='hero-typewriter-container'>
        {reducedMotion ? (
          <span className='hero-typewriter-text'>{roles[0]}</span>
        ) : (
          <Typewriter
            options={{
              strings: roles,
              autoStart: true,
              loop: true,
              deleteSpeed: 40,
              delay: 75,
              wrapperClassName: 'hero-typewriter-text'
            }}
          />
        )}
      </div>

      {/* Short Bio Description */}
      <p className='hero-bio-desc'>{t('heroSection.description')}</p>

      {/* Social Links */}
      <div className='my-4'>
        <Socialmedia />
      </div>

      {/* Call to Actions */}
      <div className='d-flex flex-wrap gap-3 mt-4'>
        {cv && (
          <a href={cv.href} download className='btn-glow-primary'>
            <MdFileDownload size={20} aria-hidden />
            <span>{cv.lang === lang ? t('heroSection.cv') : t('job.cvOther')}</span>
          </a>
        )}

        {props.scrollToExperienceSection ? (
          <button
            onClick={props.scrollToExperienceSection}
            className={cv ? 'btn-glass-secondary' : 'btn-glow-primary'}
            title='View Experience'
          >
            <MdWorkOutline size={18} />
            <span>{t('heroSection.exp')}</span>
          </button>
        ) : (
          <Link to='/project' className={cv ? 'btn-glass-secondary' : 'btn-glow-primary'} title='Explore Projects'>
            <MdWorkOutline size={18} />
            <span>{t('heroSection.projects')}</span>
          </Link>
        )}
      </div>
    </div>
  )
}

export default HeroLeft
