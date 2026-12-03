import { LuGithub, LuLinkedin } from 'react-icons/lu';
import { profile } from '../../config/profile';

export function Socials() {
  return (
    <ul className="socials">
      <li><a href={profile.links.github} target="_blank" rel="noreferrer"><LuGithub aria-hidden /> GitHub<span className="sr-only"> (opens in a new tab)</span></a></li>
      <li><a href={profile.links.linkedin} target="_blank" rel="noreferrer"><LuLinkedin aria-hidden /> LinkedIn<span className="sr-only"> (opens in a new tab)</span></a></li>
    </ul>
  );
}
