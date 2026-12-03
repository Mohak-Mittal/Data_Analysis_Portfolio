import { useState } from 'react';
import { LuDownload } from 'react-icons/lu';
import { Button } from './Button';
import { hasResume, resumeHref } from '../../utils/resume';

export function ResumeButton({ variant = 'ghost' }: { variant?: 'primary' | 'ghost' }) {
  const [note, setNote] = useState(false);
  if (hasResume) return <Button variant={variant} href={resumeHref} download><LuDownload aria-hidden /> Download Resume</Button>;
  return (
    <span className="resume">
      <Button variant={variant} onClick={() => setNote(!note)}><LuDownload aria-hidden /> Download Resume</Button>
      <span className="resume-note" role="status">{note ? 'The resume has not been added yet. Please check back, or reach out on LinkedIn.' : ''}</span>
    </span>
  );
}
