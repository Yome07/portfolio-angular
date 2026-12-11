import { readFileSync, writeFileSync } from 'node:fs';

const resume = JSON.parse(readFileSync(new URL('../resume.json', import.meta.url), 'utf8'));
const template = readFileSync(new URL('../templates/resume.tex', import.meta.url), 'utf8');

const latexCharacters = {
  '\\': String.raw`\textbackslash{}`,
  '{': String.raw`\{`,
  '}': String.raw`\}`,
  '$': String.raw`\$`,
  '&': String.raw`\&`,
  '#': String.raw`\#`,
  '%': String.raw`\%`,
  '_': String.raw`\_`,
  '~': String.raw`\textasciitilde{}`,
  '^': String.raw`\textasciicircum{}`,
};

function escapeLatexText(text) {
  return text.replace(/\s+/gu, ' ').replace(/[\\{}$&#%_~^]/g, (character) => latexCharacters[character]);
}

function link(target, label) {
  const text = escapeLatexText(label);
  if (!target) return text;

  const url = new URL(target);
  if (!['https:', 'http:', 'mailto:'].includes(url.protocol)) return text;

  // Préserver les séparateurs de l’URL et protéger les caractères sensibles pour TeX.
  const destination = url.href
    .replace(/[\\{}^]/g, (character) => encodeURIComponent(character))
    .replace(/[%#]/g, (character) => '\\' + character);
  return String.raw`\href{${destination}}{${text}}`;
}

const dateFormatter = new Intl.DateTimeFormat('fr-FR', {
  month: 'long',
  year: 'numeric',
  timeZone: 'UTC',
});

function formatDate(date) {
  if (!date) return 'Aujourd’hui';
  if (/^\d{4}$/.test(date)) return date;
  return dateFormatter.format(new Date(date));
}

function section(title, rows) {
  if (rows.length === 0) return '';
  return [String.raw`\section{${title}}`, ...rows].join('\n');
}

const { basics, work, education, projects, skills, languages } = resume;
const profiles = { linkedin: 'LinkedIn', github: 'GitHub' };
const { address, postalCode, city } = basics.location ?? {};
const postalAddress = [address, [postalCode, city].filter(Boolean).join(' ')]
  .filter(Boolean).join(', ');
const contacts = [
  basics.phone ? escapeLatexText(basics.phone) : '',
  basics.email ? link(`mailto:${basics.email}`, basics.email) : '',
  basics.url ? link(basics.url, new URL(basics.url).hostname) : '',
  ...(basics.profiles ?? []).map(({ network, url }) => link(url, profiles[network] ?? network)),
].filter(Boolean).join(String.raw` \quad `);

const experiences = work.map(({ position, name, location, startDate, endDate, highlights }) => {
  const details = [name, location, `${formatDate(startDate)} – ${formatDate(endDate)}`]
    .filter(Boolean).join(' · ');
  const heading = String.raw`\resumeSubheading{${escapeLatexText(position)}}{${escapeLatexText(details)}}`;
  if (!highlights.length) return heading;

  return [
    heading,
    String.raw`\begin{itemize}`,
    ...highlights.map((highlight) => String.raw`  \item ${escapeLatexText(highlight)}`),
    String.raw`\end{itemize}`,
  ].join('\n');
});

const body = [
  section('Profil', basics.summary ? [escapeLatexText(basics.summary)] : []),
  section('Expérience professionnelle pertinente', experiences),
  section('Formation', education.map(({ studyType, institution, endDate }) => {
    const details = [institution, endDate].filter(Boolean).join(' · ');
    return String.raw`\resumeSubheading{${escapeLatexText(studyType)}}{${escapeLatexText(details)}}`;
  })),
  section('Compétences', skills.map(({ name, keywords }) =>
    String.raw`\textbf{${escapeLatexText(name)}} — ${escapeLatexText(keywords.join(', '))}\par`
  )),
  section('Projets', projects.map(({ name, description, url }) =>
    String.raw`\par\addvspace{0.45em}\textbf{${link(url, name)}}\par\nopagebreak
${escapeLatexText(description)}\par`
  )),
  section('Langues', languages.length ? [
    escapeLatexText(languages.map(({ language, fluency }) => `${language} (${fluency})`).join(' · ')),
  ] : []),
].filter(Boolean).join('\n\n');

const fields = {
  NAME: escapeLatexText(basics.name),
  TITLE: escapeLatexText(basics.label),
  ADDRESS: escapeLatexText(postalAddress),
  CONTACTS: contacts,
  BODY: body.replace(/^(?=\S| {2}\S)/gm, '  '),
};

const tex = template.replace(/\{\{(NAME|TITLE|ADDRESS|CONTACTS|BODY)\}\}/g, (_, field) => fields[field]);
writeFileSync(new URL('../cv.tex', import.meta.url), tex);
console.log('cv.tex généré');
