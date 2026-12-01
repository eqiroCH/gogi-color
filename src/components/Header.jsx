// Kopfzeile: Skip-Link, Logo, Navigation mit Leistungs-Menü, CTA, mobiles Menü.
// Props: path – aktuelle Route (für aria-current)
import { useCallback, useEffect, useRef, useState } from 'react'
import Logo from './Logo'
import { IconArrowRight, IconChevronDown, IconInstagram, IconMail, IconPhone } from './Icons'
import { OFFER_HREF, ariaCurrent, primaryLinks, serviceLinks, servicePagePaths } from './nav'
import { site, telHref } from '../site'
import './Header.css'

const DESKTOP_QUERY = '(min-width: 64em)'

// Seite hinter dem mobilen Menü sperren (Scroll + inert)
function setPageLocked(locked) {
  document.documentElement.classList.toggle('is-menu-open', locked)
  document.querySelectorAll('main, footer, .mobile-bar').forEach((el) => {
    el.inert = locked
  })
}

// Vorschaubild einer Leistung. Bilder erst nach dem ersten Öffnen laden,
// damit nicht jede Seite sechs Fotos für ein geschlossenes Menü holt.
function Thumb({ src, show, className }) {
  return (
    <span className={className} aria-hidden="true">
      {show && <img src={src} alt="" width="160" height="120" decoding="async" />}
    </span>
  )
}

export default function Header({ path }) {
  const [menuOpen, setMenuOpen] = useState(false)
  const [servicesOpen, setServicesOpen] = useState(false)
  const [imagesReady, setImagesReady] = useState(false)
  const [scrolled, setScrolled] = useState(false)
  const menuButtonRef = useRef(null)
  const servicesButtonRef = useRef(null)
  const dropdownRef = useRef(null)
  const hoverTimer = useRef(null)

  const isServicePage = servicePagePaths.includes(path)

  const closeMenu = useCallback(() => {
    setPageLocked(false)
    setMenuOpen(false)
  }, [])

  const openServices = (open) => {
    clearTimeout(hoverTimer.current)
    if (open) setImagesReady(true)
    setServicesOpen(open)
  }

  // Schatten unter der Kopfzeile, sobald gescrollt wurde
  useEffect(() => {
    const onScroll = () => setScrolled(window.scrollY > 8)
    onScroll()
    window.addEventListener('scroll', onScroll, { passive: true })
    return () => window.removeEventListener('scroll', onScroll)
  }, [])

  // Mobiles Menü: Sperre, Escape, beim Wechsel auf Desktop-Breite schliessen
  useEffect(() => {
    if (!menuOpen) return undefined
    setPageLocked(true)
    const onKey = (event) => {
      if (event.key === 'Escape') {
        closeMenu()
        menuButtonRef.current?.focus()
      }
    }
    const mq = window.matchMedia(DESKTOP_QUERY)
    const onChange = (event) => event.matches && closeMenu()
    document.addEventListener('keydown', onKey)
    mq.addEventListener('change', onChange)
    return () => {
      setPageLocked(false)
      document.removeEventListener('keydown', onKey)
      mq.removeEventListener('change', onChange)
    }
  }, [menuOpen, closeMenu])

  // Leistungs-Menü (Desktop): Escape und Klick ausserhalb schliessen
  useEffect(() => {
    if (!servicesOpen) return undefined
    const onKey = (event) => {
      if (event.key === 'Escape') {
        setServicesOpen(false)
        servicesButtonRef.current?.focus()
      }
    }
    const onPointer = (event) => {
      if (!dropdownRef.current?.contains(event.target)) setServicesOpen(false)
    }
    document.addEventListener('keydown', onKey)
    document.addEventListener('pointerdown', onPointer)
    return () => {
      document.removeEventListener('keydown', onKey)
      document.removeEventListener('pointerdown', onPointer)
    }
  }, [servicesOpen])

  useEffect(() => () => clearTimeout(hoverTimer.current), [])

  // Fokus verlässt das Leistungs-Menü → schliessen
  const onDropdownBlur = (event) => {
    if (event.relatedTarget && !dropdownRef.current?.contains(event.relatedTarget)) setServicesOpen(false)
  }

  // Mit der Maus: beim Darüberfahren öffnen, beim Verlassen kurz verzögert schliessen
  const onDropdownEnter = (event) => {
    if (event.pointerType === 'mouse') openServices(true)
  }
  const onDropdownLeave = (event) => {
    if (event.pointerType !== 'mouse') return
    clearTimeout(hoverTimer.current)
    hoverTimer.current = setTimeout(() => setServicesOpen(false), 180)
  }

  const toggleMenu = () => {
    if (menuOpen) {
      closeMenu()
    } else {
      setImagesReady(true)
      setMenuOpen(true)
    }
  }

  return (
    <header className={`site-header${scrolled ? ' is-scrolled' : ''}${menuOpen ? ' is-menu-open' : ''}`}>
      <a className="skip-link" href="#inhalt">
        Zum Inhalt springen
      </a>

      <div className="container site-header__bar">
        <a href="/" className="site-header__logo" aria-label="Gogi Color – zur Startseite" aria-current={ariaCurrent(path, '/')}>
          <Logo />
        </a>

        <nav className="site-nav" aria-label="Hauptnavigation">
          <ul className="site-nav__list">
            <li
              className="site-nav__item site-nav__item--dropdown"
              ref={dropdownRef}
              onBlur={onDropdownBlur}
              onPointerEnter={onDropdownEnter}
              onPointerLeave={onDropdownLeave}
            >
              <button
                type="button"
                ref={servicesButtonRef}
                className={`site-nav__link site-nav__trigger${isServicePage ? ' is-active' : ''}`}
                aria-expanded={servicesOpen}
                aria-controls="nav-leistungen"
                onClick={() => openServices(!servicesOpen)}
              >
                Leistungen
                <IconChevronDown size={16} />
              </button>

              <div id="nav-leistungen" className={`dropdown${servicesOpen ? ' is-open' : ''}`}>
                <ul className="dropdown__list">
                  {serviceLinks.map((link) => (
                    <li key={link.href}>
                      <a href={link.href} className="dropdown__link" aria-current={ariaCurrent(path, link.href)}>
                        <Thumb src={link.image} show={imagesReady} className="dropdown__thumb" />
                        <span className="dropdown__body">
                          <span className="dropdown__title">{link.label}</span>
                          <span className="dropdown__text">{link.text}</span>
                        </span>
                      </a>
                    </li>
                  ))}
                </ul>
                <div className="dropdown__footer">
                  <span>Unverbindliche Besichtigung vor Ort</span>
                  <a href="/#leistungen" className="dropdown__all">
                    Alle Leistungen
                    <IconArrowRight size={16} />
                  </a>
                </div>
              </div>
            </li>

            {primaryLinks.map((link) => (
              <li key={link.href} className="site-nav__item">
                <a href={link.href} className="site-nav__link" aria-current={ariaCurrent(path, link.href)}>
                  {link.label}
                </a>
              </li>
            ))}
          </ul>
        </nav>

        <a href={OFFER_HREF} className="btn btn--primary btn--sm site-header__cta" aria-current={ariaCurrent(path, OFFER_HREF)}>
          Offerte anfragen
        </a>

        <button
          type="button"
          ref={menuButtonRef}
          className="menu-toggle"
          aria-expanded={menuOpen}
          aria-controls="mobile-menu"
          aria-label={menuOpen ? 'Menü schliessen' : 'Menü öffnen'}
          onClick={toggleMenu}
        >
          <span className="menu-toggle__label" aria-hidden="true">
            Menü
          </span>
          <span className="menu-toggle__icon" aria-hidden="true">
            <span />
            <span />
          </span>
        </button>
      </div>

      <div id="mobile-menu" className={`mobile-menu${menuOpen ? ' is-open' : ''}`}>
        <nav className="container mobile-menu__inner" aria-label="Menü">
          <section className="mobile-menu__block" style={{ '--i': 0 }}>
            <p className="mobile-menu__label">Leistungen</p>
            <ul className="mobile-menu__services">
              {serviceLinks.map((link) => (
                <li key={link.href}>
                  <a href={link.href} onClick={closeMenu} aria-current={ariaCurrent(path, link.href)}>
                    <Thumb src={link.image} show={imagesReady} className="mobile-menu__thumb" />
                    <span className="mobile-menu__service">{link.label}</span>
                    <IconArrowRight size={18} />
                  </a>
                </li>
              ))}
            </ul>
          </section>

          <section className="mobile-menu__block" style={{ '--i': 1 }}>
            <p className="mobile-menu__label">Mehr erfahren</p>
            <ul className="mobile-menu__links">
              {primaryLinks.map((link) => (
                <li key={link.href}>
                  <a href={link.href} onClick={closeMenu} aria-current={ariaCurrent(path, link.href)}>
                    {link.label}
                  </a>
                </li>
              ))}
              <li>
                <a href="/#faq" onClick={closeMenu}>
                  Häufige Fragen
                </a>
              </li>
            </ul>
          </section>

          <section className="mobile-menu__block mobile-menu__cta" style={{ '--i': 2 }}>
            <a href={OFFER_HREF} className="btn btn--primary btn--lg btn--block" onClick={closeMenu}>
              Offerte anfragen
              <IconArrowRight />
            </a>
            <ul className="mobile-menu__contact">
              {site.phone && (
                <li>
                  <a href={telHref(site.phone)}>
                    <IconPhone size={18} />
                    Anrufen
                  </a>
                </li>
              )}
              <li>
                <a href={`mailto:${site.email}`}>
                  <IconMail size={18} />
                  E-Mail
                </a>
              </li>
              {site.instagram && (
                <li>
                  <a href={site.instagram} target="_blank" rel="noopener noreferrer">
                    <IconInstagram size={18} />
                    Instagram
                  </a>
                </li>
              )}
            </ul>
          </section>
        </nav>
      </div>
    </header>
  )
}
