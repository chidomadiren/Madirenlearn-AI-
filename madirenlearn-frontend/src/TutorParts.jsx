import { RichText } from './RichText';

export const TUTOR_SUBJECTS = [
  'General',
  'Mathematics',
  'English',
  'Shona',
  'Combined Science',
  'Accounts',
  'Zimbabwean History',
  'Geography',
  'Commerce',
  'FRS',
  'Heritage Studies',
  'Agriculture',
];

const LANGUAGES = [
  { value: 'auto', label: 'Auto' },
  { value: 'english', label: 'English' },
  { value: 'shona', label: 'Shona' },
];

export function LanguageSwitcher({ value, onChange }) {
  return (
    <div className="mu-lang" role="group" aria-label="Tutor language">
      <span className="mu-lang-label">Language</span>
      {LANGUAGES.map((option) => (
        <button
          key={option.value}
          type="button"
          className={`mu-lang-btn ${value === option.value ? 'is-active' : ''}`}
          aria-pressed={value === option.value}
          onClick={() => onChange(option.value)}
        >
          {option.label}
        </button>
      ))}
    </div>
  );
}

export function TutorMessage({ text, role }) {
  if (role === 'user') return <p className="mu-plain">{text}</p>;
  return <RichText text={text} />;
}