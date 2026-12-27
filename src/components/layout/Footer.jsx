import { ArrowUpRight, Mail, Phone } from 'lucide-react'
import { useLibrary } from '../../context/Library.jsx'
import '../../styles/footer.css'

const contact = {
  name: 'Zahir Sadiqov',
  phone: '+994 51 585 85 17',
  email: 'zahirsadiqov075@gmail.com',
  github: 'https://github.com/zahirsadiqov',
  linkedin: 'https://www.linkedin.com/in/zahir-sadiqov-601596292/',
}

export function Footer() {
  const { t } = useLibrary()
  return (
    <footer className="container site-footer">
      <div className="footer-credits">
        <span><img src="/kadr.svg" width="20" height="20" alt="" />© Kadr</span>
        <span>{t.source} · <a href="https://www.stremio.com/" target="_blank" rel="noreferrer">Cinemeta</a>
          {' · '}<a href="https://studio.blender.org/films/" target="_blank" rel="noreferrer">Blender Studio</a></span>
      </div>
      <address className="footer-contact">
        <div className="footer-author">
          <span>{t.developer}</span>
          <strong>{contact.name}</strong>
        </div>
        <div className="contact-links">
          <a href={'tel:' + contact.phone.replaceAll(' ', '')}>
            <Phone size={17} aria-hidden="true" />{contact.phone}
          </a>
          <a href={'mailto:' + contact.email}>
            <Mail size={18} aria-hidden="true" />{contact.email}
          </a>
        </div>
        <div className="social-links">
          <a href={contact.github} target="_blank" rel="noopener noreferrer">
            GitHub <ArrowUpRight size={16} aria-hidden="true" />
          </a>
          <a href={contact.linkedin} target="_blank" rel="noopener noreferrer">
            LinkedIn <ArrowUpRight size={16} aria-hidden="true" />
          </a>
        </div>
      </address>
    </footer>
  )
}
