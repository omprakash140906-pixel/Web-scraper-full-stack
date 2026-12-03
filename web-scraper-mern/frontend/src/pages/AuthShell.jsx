import { BrandMark } from '../components/Icons';

function AuthShell({ title, subtitle, children, footer }) {
  return (
    <div className="auth">
      <section className="auth-art">
        <div className="brand light">
          <BrandMark />
          <span>Pagewise</span>
        </div>

        <div className="auth-pitch">
          <h2>Read any web page like a document.</h2>
          <p>Titles, headings and links, saved to your account.</p>
        </div>

        <div className="sample" aria-hidden="true">
          <i style={{ width: '62%' }} />
          <i style={{ width: '88%' }} />
          <i style={{ width: '74%' }} />
          <i style={{ width: '40%' }} />
        </div>
      </section>

      <section className="auth-form">
        <div className="auth-box">
          <h1>{title}</h1>
          <p className="muted">{subtitle}</p>
          {children}
          <p className="auth-foot">{footer}</p>
        </div>
      </section>
    </div>
  );
}

export default AuthShell;
