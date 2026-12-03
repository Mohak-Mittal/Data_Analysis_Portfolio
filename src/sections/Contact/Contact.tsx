import { useState } from 'react';
import { LuArrowUpRight, LuCheck, LuCopy, LuGithub, LuLinkedin, LuMail } from 'react-icons/lu';
import { profile } from '../../config/profile';
import { ResumeButton } from '../../components/buttons/ResumeButton';
import { Reveal } from '../../animations/scroll/Reveal';
import { ContactForm } from './ContactForm';

export function Contact() {
  const [copied, setCopied] = useState(false);
  return (
    <section id="contact" tabIndex={-1} className="section contact">
      <div className="wrap">
        <Reveal>
          <p className="kicker"><span>07</span>Contact</p>
          <h2 className="contact-title">Let’s turn data<br />into <em>decisions</em>.</h2>
          <p className="lede">{profile.closing}</p>
        </Reveal>
        <ul className="contact-list">
          <li><a href={profile.links.linkedin} target="_blank" rel="noreferrer"><LuLinkedin aria-hidden /><span><b>LinkedIn</b><small>mohak-mittal92</small></span><LuArrowUpRight aria-hidden /></a></li>
          <li><a href={profile.links.github} target="_blank" rel="noreferrer"><LuGithub aria-hidden /><span><b>GitHub</b><small>Mohak-Mittal</small></span><LuArrowUpRight aria-hidden /></a></li>
          <li>
            {profile.email ? (
              <div className="contact-row">
                <LuMail aria-hidden /><a href={`mailto:${profile.email}`}><b>Email</b><small>{profile.email}</small></a>
                <button type="button" className="round" aria-label="Copy email address" onClick={() => navigator.clipboard?.writeText(profile.email).then(() => setCopied(true), () => setCopied(false))}>{copied ? <LuCheck aria-hidden /> : <LuCopy aria-hidden />}</button>
              </div>
            ) : (
              <div className="contact-row is-empty"><LuMail aria-hidden /><span><b>Email</b><small className="placeholder">Email address not added yet</small></span></div>
            )}
          </li>
        </ul>
        <div className="actions"><ResumeButton variant="primary" /></div>
        {profile.formEndpoint && <ContactForm endpoint={profile.formEndpoint} />}
      </div>
    </section>
  );
}
