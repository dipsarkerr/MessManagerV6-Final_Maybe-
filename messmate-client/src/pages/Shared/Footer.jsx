// pages/Shared/Footer.jsx - footer of the public pages (4 columns)
import { FiMail, FiMapPin, FiPhone } from "react-icons/fi";
import { Link } from "react-router-dom";
import Logo from "../../components/Logo";

const linkClass = "mb-3 block hover:text-primary";
const titleClass = "mb-4 text-sm text-base-content";
const contactClass = "mb-3 flex items-center gap-2.5";

const Footer = () => (
  <footer className="border-t border-line bg-white/60 text-muted">
    <div className="mx-auto max-w-7xl px-5 py-12 md:px-10 md:py-14">
      <div className="grid gap-10 sm:grid-cols-2 lg:grid-cols-[1.5fr_0.8fr_0.8fr_1.1fr]">
        <div className="max-w-sm">
          <div className="mb-4 text-base-content"><Logo /></div>
          <p className="mb-4">Meals, meal costs, deposits, and monthly accounts, together in one clear place for your mess.</p>
          <p className="text-xs font-medium text-primary">Made for shared living in Bangladesh.</p>
        </div>
        <div>
          <h3 className={titleClass}>Explore</h3>
          <Link to="/#features" className={linkClass}>Features</Link>
          <Link to="/#how-it-works" className={linkClass}>How it works</Link>
          <Link to="/#faq" className={linkClass}>FAQ</Link>
        </div>
        <div>
          <h3 className={titleClass}>Your account</h3>
          <Link to="/login" className={linkClass}>Sign in</Link>
          <Link to="/register" className={linkClass}>Create an account</Link>
        </div>
        <div>
          <h3 className={titleClass}>Contact</h3>
          <p className={contactClass}><FiMail className="text-primary" /> hello@messmate.example</p>
          <p className={contactClass}><FiPhone className="text-primary" /> +880 1XXX-XXXXXX</p>
          <p className={contactClass}><FiMapPin className="text-primary" /> Dhaka, Bangladesh</p>
        </div>
      </div>
      <div className="mt-10 flex flex-col justify-between gap-2 border-t border-line pt-5 text-xs sm:flex-row">
        <p>&copy; {new Date().getFullYear()} MessMate. All rights reserved.</p>
        <p>Contact details are sample placeholders.</p>
      </div>
    </div>
  </footer>
);

export default Footer;
