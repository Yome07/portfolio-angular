import fs from 'node:fs';

const data = JSON.parse(fs.readFileSync('src/assets/data.json', 'utf8'));
const p = data.profile;
const social = (name) => data.social.find((s) => s.name === name)?.url;

const resume = {
  basics: {
    name: `${p.firstname} ${p.lastname}`,
    label: p.title,
    email: social('email')?.replace('mailto:', ''),
    phone: '06 75 02 67 32',
    url: 'https://andreux.fr',
    location: {
      address: '8 rue des Lilas',
      postalCode: '75019',
      city: 'Paris',
    },
    summary: p.bio.join(' '),
    profiles: data.social
      .filter((s) => s.name !== 'email')
      .map((s) => ({ network: s.name, url: s.url })),
  },
  work: data.experiences
    .filter((e) => e.cv === true)
    .map((e) => ({
      name: e.company,
      position: e.role,
      location: e.location,
      startDate: e.start,
      ...(e.end ? { endDate: e.end } : {}),
      highlights: e.cvHighlights ?? [],
      keywords: e.skills ?? [],
    })),
  education: data.trainings.map((t) => ({
    institution: t.institution,
    studyType: t.title,
    endDate: String(t.year),
  })),
  skills: data.skills.map((s) => ({ name: s.title, keywords: s.items })),
  languages: data.languages.map((l) => ({
    language: l.name,
    fluency: l.level,
  })),
  projects: data.project
    .filter((project) => project.cv === true)
    .map((x) => ({
      name: x.title,
      description: x.description,
      url: x.link,
      keywords: x.technologies,
    })),
};

fs.writeFileSync('resume.json', JSON.stringify(resume, null, 2));
console.log('resume.json généré');
