interface Role { title: string; dates?: string; bullets: string[] }
interface Organization { id: string; name: string; roles: Role[]; assets?: {label: string; url: string}[] }
export const experience: Organization[] = [
  {
    id: 'gdg', name: 'Google Developer Groups on Campus – University of Jeddah', roles: [
      {title: 'Project Management Lead', dates: 'Nov 2026 – Present', bullets: ['Lead project planning, task delegation, and cross-functional coordination for technical and community initiatives.']},
      {title: 'Project Management Member', dates: 'Aug 2026 – Nov 2026', bullets: ['Contributed to the planning and coordination of technical workshops, corporate visits, and community initiatives.', 'Collaborated with multidisciplinary teams to support project execution and delivery.']},
      {title: 'Web Design & Development Committee Member', dates: 'Feb 2026 – Aug 2026', bullets: ['Contributed to the design and development of interactive, user-centered web experiences.', 'Recognized as the Second Best Member of the Web Design & Development Committee.']},
    ],
  },
  {
    id: 'bashosh', name: 'Bashosh – Beyond Stories', roles: [
      {title: 'Attendee Experience Lead', dates: '2026 – Present', bullets: ['Lead the design and development of the end-to-end attendee experience, bridging technology, user needs, and event operations.', 'Translate operational requirements into intuitive and engaging digital solutions.', 'Design attendee workflows across registration, check-in, and post-event engagement.']},
    ],
  },
  {
    id: 'tuwaiq', name: 'Tuwaiq Club – University of Jeddah', roles: [
      {title: 'Programming Track Member', bullets: ['Engage in collaborative programming activities, technical skill development, and knowledge sharing within the community.']},
    ],
  },
];
