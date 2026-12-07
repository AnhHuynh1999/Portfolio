import { Container, Nav, Navbar, NavDropdown } from 'react-bootstrap'
import viFlag from 'assets/svg/language/vi.svg'
import enFlag from 'assets/svg/language/en.svg'
import { Link, NavLink, useLocation } from 'react-router-dom'
import { MdNightlight, MdOutlineLightMode } from 'react-icons/md'
import { FaPaperPlane, FaSearch } from 'react-icons/fa'
import { useCurrentApp } from '../context/app.context'
import { useTranslation } from 'react-i18next'
import { toLang } from '@/helpers/seo'

type ThemeContextType = 'light' | 'dark'

const AppHeader = ({ onOpenPalette }: { onOpenPalette: () => void }) => {
  const { theme, setTheme } = useCurrentApp()
  const { t, i18n } = useTranslation()
  // Inside the router `pathname` has no /en prefix; plain links reload in the other language (FR-017).
  const { pathname, search, hash } = useLocation()

  // setTheme saves the choice and updates <html data-bs-theme>.
  const handleMode = (mode: ThemeContextType) => setTheme(mode)

  const renderFlag = (language: string) => {
    return (
      <span className='d-inline-flex align-items-center gap-2'>
        <img
          style={{ height: 18, width: 18, borderRadius: '50%', objectFit: 'cover' }}
          src={language === 'en' ? enFlag : viFlag}
          alt={language}
        />
        <span className='text-uppercase fw-semibold' style={{ fontSize: '0.8rem' }}>
          {language}
        </span>
      </span>
    )
  }

  return (
    <header className='navbar-floating-wrapper'>
      <Navbar expand='lg' className='navbar-glass-island'>
        <Container fluid className='px-0'>
          <Link className='navbar-brand-logo' to='/'>
            {/* "Terminal B" mark: the B follows the text color per theme; only the cursor is a gradient. */}
            <svg className='brand-mark' width='27' height='30' viewBox='0 0 148 164' aria-hidden='true'>
              <defs>
                <linearGradient id='brand-cursor' x1='0' x2='1'>
                  <stop offset='0' stopColor='#3b82f6' />
                  <stop offset='1' stopColor='#ec4899' />
                </linearGradient>
              </defs>
              <path d='M62 4H4v155h66l40-39-44-39 31-39zM4 81h62' fill='none' stroke='currentColor' strokeWidth='9' />
              <rect x='120' y='154' width='28' height='9' fill='url(#brand-cursor)' />
            </svg>
            <span className='navbar-brand-title'>
              {t('appHeader.brand')} <span className='brand-it'>IT</span>
            </span>
          </Link>

          <div className='d-flex align-items-center gap-2 ms-auto ms-lg-0 order-lg-last'>
            <button type='button' className='palette-open-btn' onClick={onOpenPalette} aria-label={t('palette.open')}>
              <FaSearch size={15} aria-hidden />
              <kbd className='d-none d-lg-inline'>Ctrl K</kbd>
            </button>
            <Navbar.Toggle aria-controls='main-navbar-nav' className='border-0 shadow-none' />
          </div>

          <Navbar.Collapse id='main-navbar-nav'>
            <Nav className='mx-auto gap-1 my-2 my-lg-0'>
              <NavLink className='nav-link-item' to='/'>
                {t('appHeader.home')}
              </NavLink>
              <NavLink className='nav-link-item' to='/project'>
                {t('appHeader.project')}
              </NavLink>
              <NavLink className='nav-link-item' to='/about'>
                {t('appHeader.about')}
              </NavLink>
            </Nav>

            <div className='d-flex align-items-center gap-3 ms-lg-2 mt-3 mt-lg-0'>
              {/* Theme Toggle */}
              <button
                className='theme-toggle-btn'
                onClick={() => handleMode(theme === 'light' ? 'dark' : 'light')}
                aria-label='Toggle theme'
                title={theme === 'light' ? 'Switch to Dark Mode' : 'Switch to Light Mode'}
              >
                {theme === 'light' ? (
                  <MdNightlight size={20} className='text-primary' />
                ) : (
                  <MdOutlineLightMode size={20} className='text-warning' />
                )}
              </button>

              {/* Language Switcher */}
              <NavDropdown
                className='language-dropdown'
                title={renderFlag(i18n.resolvedLanguage || 'vi')}
                id='language-nav-dropdown'
                renderMenuOnMount
              >
                <a
                  href={toLang(pathname, 'vi') + search + hash}
                  hrefLang='vi'
                  className={`dropdown-item ${i18n.resolvedLanguage === 'vi' ? 'lang-item-active' : ''}`}
                >
                  <img style={{ height: 18, width: 18, borderRadius: '50%' }} src={viFlag} alt='Tiếng Việt' />
                  <span>Tiếng Việt</span>
                </a>
                <a
                  href={toLang(pathname, 'en') + search + hash}
                  hrefLang='en'
                  className={`dropdown-item ${i18n.resolvedLanguage === 'en' ? 'lang-item-active' : ''}`}
                >
                  <img style={{ height: 18, width: 18, borderRadius: '50%' }} src={enFlag} alt='English' />
                  <span>English</span>
                </a>
              </NavDropdown>

              {/* Contact CTA: the form lives on Home, so link there from every page (same page = just a scroll). */}
              <a
                href={toLang('/', i18n.resolvedLanguage === 'en' ? 'en' : 'vi') + '#contact-section'}
                className='btn-glow-primary'
                style={{ padding: '0.45rem 1.15rem', fontSize: '0.85rem' }}
              >
                <FaPaperPlane size={13} />
                <span>{t('appHeader.contactMe')}</span>
              </a>
            </div>
          </Navbar.Collapse>
        </Container>
      </Navbar>
    </header>
  )
}

export default AppHeader
