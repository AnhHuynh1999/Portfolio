import AnimitionLottie from '@/components/share/animation-lottie'
const design = () => import('assets/lottie/design.json')
const contact = () => import('assets/lottie/contact.json')
const cms = () => import('assets/lottie/cms.json')
import { Col, Row } from 'react-bootstrap'
import { Fragment } from 'react'
import { EDUCATIONS, APP_DATA, JOB, cvFor } from '@/helpers/data'
import { MdFileDownload } from 'react-icons/md'

// Work preferences shown on About while open to work (FR-004); empty values (owner input pending) are skipped.
const PREFS = [
  ['workLabel', 'work'],
  ['zoneLabel', 'zone'],
  ['hoursLabel', 'hours'],
  ['langsLabel', 'langs']
] as const
import { useTranslation } from 'react-i18next'
import { FaGraduationCap, FaQuoteLeft } from 'react-icons/fa'
import Socialmedia from '@/components/sections/socialMedia'

type TLanguage = 'vi' | 'en'

const About = () => {
  const { t, i18n } = useTranslation()
  const currentLanguage = (i18n.resolvedLanguage || 'vi') as TLanguage
  const cv = cvFor(currentLanguage)

  return (
    <div className='my-4'>
      {/* 1. Bio & Story Showcase */}
      <section className='mb-5 pb-md-4'>
        <div className='section-header'>
          <div className='section-badge'>{t('about.badge')}</div>
          <h1 className='section-title'>{t('about.title')}</h1>
        </div>

        <Row className='align-items-center gy-5'>
          <Col lg={7} xs={12}>
            <div className='glass-card p-4 p-md-5'>
              <h2 className='fw-bold mb-3' style={{ fontSize: '1.4rem' }}>
                <span className='gradient-text'>{APP_DATA.NAME}</span> &bull; {APP_DATA.ROLE}
              </h2>
              <p className='intro-lead-text mb-3'>{t('about.description1')}</p>
              <p>{t('about.description2')}</p>
              <p>{t('about.description3')}</p>

              {JOB.OPEN && (
                <>
                  <h3 className='h5 fw-bold mt-4 mb-3'>{t('job.prefsTitle')}</h3>
                  <dl className='row mb-0'>
                    {PREFS.filter(([, value]) => t(`job.${value}`)).map(([label, value]) => (
                      <Fragment key={value}>
                        <dt className='col-sm-4'>{t(`job.${label}`)}</dt>
                        <dd className='col-sm-8'>{t(`job.${value}`)}</dd>
                      </Fragment>
                    ))}
                  </dl>
                </>
              )}

              {cv && (
                <a href={cv.href} download className='btn-glow-primary mt-3'>
                  <MdFileDownload size={20} aria-hidden />
                  <span>{cv.lang === currentLanguage ? t('heroSection.cv') : t('job.cvOther')}</span>
                </a>
              )}

              <div
                className='my-4 p-3 rounded-4 position-relative'
                style={{ background: 'rgba(139, 92, 246, 0.08)', borderLeft: '4px solid var(--accent-purple)' }}
              >
                <FaQuoteLeft className='text-primary opacity-50 mb-2' size={20} />
                <p className='fst-italic fw-semibold mb-1 text-primary' style={{ fontSize: '0.95rem' }}>
                  {t('about.quote')}
                </p>
                <div className='small text-muted text-end'>&mdash; {APP_DATA.NAME}</div>
              </div>
            </div>
          </Col>

          <Col lg={5} xs={12} className='text-center'>
            <div className='glass-card p-4'>
              <AnimitionLottie load={cms} width='85%' />
            </div>
          </Col>
        </Row>
      </section>

      {/* 2. Education Timeline Section */}
      <section className='my-5 py-md-4'>
        <div className='section-header'>
          <div className='section-badge'>{t('education.badge')}</div>
          <h2 className='section-title'>{t('education.title')}</h2>
          <p className='section-subtitle'>{t('education.subtitle')}</p>
        </div>

        <Row className='align-items-center gy-5'>
          <Col lg={5} className='d-none d-lg-flex justify-content-center'>
            <div className='glass-card p-4 text-center w-100'>
              <AnimitionLottie load={design} width='85%' />
            </div>
          </Col>

          <Col lg={7} xs={12}>
            <div className='timeline-wrapper'>
              {EDUCATIONS.map((edu) => (
                <div key={edu.id} className='timeline-item'>
                  <div className='timeline-marker'>
                    <FaGraduationCap size={16} />
                  </div>

                  <div className='timeline-content'>
                    <div className='timeline-header'>
                      <h3 className='timeline-title'>{edu.title[currentLanguage]}</h3>
                      <span className='timeline-duration'>{edu.duration[currentLanguage]}</span>
                    </div>

                    <div className='timeline-company mb-2'>{edu.company[currentLanguage]}</div>

                    {edu.major && <p className='text-secondary mb-0 small'>{edu.major[currentLanguage]}</p>}
                  </div>
                </div>
              ))}
            </div>
          </Col>
        </Row>
      </section>

      {/* 3. Connect & Reach Out */}
      <section className='my-5 pt-4'>
        <div className='glass-card p-4 p-md-5'>
          <Row className='align-items-center gy-4'>
            <Col lg={7} xs={12}>
              <h2 className='h3 fw-bold mb-2'>{t('about.findmeon')}</h2>
              <p className='text-secondary mb-4'>{t('about.connect')}</p>
              <Socialmedia />
            </Col>

            <Col lg={5} xs={12} className='text-center'>
              <AnimitionLottie load={contact} width='65%' />
            </Col>
          </Row>
        </div>
      </section>
    </div>
  )
}

export default About
