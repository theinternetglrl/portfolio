const json = (values: unknown) => JSON.stringify(values, null, 2);

export const skillFiles = {
  'README.md': '# About my technical work\n\nI’m a software engineering student and front-end developer interested in creating interactive, user-centered web experiences.',
  'languages.json': json(['Python', 'Java', 'C', 'JavaScript', 'TypeScript']),
  'web-development.json': json(['HTML', 'CSS', 'Express.js (Basic)', 'API Integration']),
  'tools.json': json(['Git', 'GitHub', 'Figma', 'Visual Studio Code']),
  'automation.json': json(['n8n']),
  'design.json': json(['UI/UX Design', 'Responsive Web Design', 'Interaction Design', 'Prototyping', 'Usability Testing']),
  'project-management.json': json(['Project Planning', 'Team Leadership', 'Task Management', 'Cross-functional Collaboration']),
  'currently-learning.ts': 'const currentlyExpanding = [\n  "React",\n  "Backend technologies",\n  "Full-stack development",\n];',
  'spoken-languages.json': json({Arabic: 'Native', English: 'Professional Working Proficiency'}),
};
