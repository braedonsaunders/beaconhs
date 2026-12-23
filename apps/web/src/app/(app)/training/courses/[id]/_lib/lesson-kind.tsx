import {
  ClipboardCheck,
  GraduationCap,
  Link2,
  Paperclip,
  Presentation,
  Type,
  UserCheck,
  Video,
} from 'lucide-react'
import type { TrainingLessonKind } from '@/lib/training-mutation-validation'

/** Label and icon for each lesson kind, shared by the builder and the read-only course page. */
export const LESSON_KIND_META: Record<
  TrainingLessonKind,
  { label: string; icon: React.ReactNode }
> = {
  rich: { label: 'Text', icon: <Type size={13} /> },
  slides: { label: 'Slideshow', icon: <Presentation size={13} /> },
  video: { label: 'Video', icon: <Video size={13} /> },
  file: { label: 'File', icon: <Paperclip size={13} /> },
  embed: { label: 'Embed', icon: <Link2 size={13} /> },
  quiz: { label: 'Quiz', icon: <ClipboardCheck size={13} /> },
  session: { label: 'In-person', icon: <GraduationCap size={13} /> },
  practical: { label: 'Practical', icon: <UserCheck size={13} /> },
}
