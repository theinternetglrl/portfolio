export interface Project {
  id: string;
  name: string;
  title: string;
  category: string;
  description: string;
  group: 'featured' | 'other';
  status?: string;
  availability?: string;
  contribution?: string[];
  features?: string[];
  technologies?: string[];
  cover?: string;
  preview?: string;
  video?: string;
  screenshots?: string[];
  designs?: string[];
  website?: string;
  repository?: string;
  experience?: string;
}

function recordings(id: string) {
  const path = '/assets/projects/' + id;
  return {cover: path + '/cover.webp', preview: path + '/preview.mp4', video: path + '/demo.mp4'};
}

export const projects: Project[] = [
  {
    id: 'cinequest', name: 'CineQuest', title: 'CineQuest – AI-Powered Film Discovery Platform',
    category: 'Web Development & AI', group: 'featured', availability: 'Live demo not publicly available yet.',
    description: 'An AI-powered film discovery platform that provides personalized movie recommendations based on users’ moods, preferences, and natural-language inputs. The platform combines creative visual storytelling, AI integration, and responsive web design.',
    technologies: ['JavaScript', 'HTML', 'CSS', 'Node.js', 'Express.js', 'Gemini API', 'TMDB API'],
    features: ['Personalized and mood-based film recommendations', 'Natural-language input', 'AI-powered recommendations and external API integration', 'Interactive, responsive interface'],
    ...recordings('cinequest'),
  },
  {
    id: 'beyond-stories', name: 'Beyond Stories', title: 'Beyond Stories – Interactive Attendee Experience Platform',
    category: 'Interactive Web Development & User Experience', group: 'featured', status: 'In Development', experience: 'bashosh',
    description: 'An interactive, storytelling-driven registration platform that reimagines the traditional attendee experience through creative design, animated interactions, and technology. External service integrations, registration automation, data collection, and attendee management workflows are still under development.',
    features: ['Interactive character selection', 'Animated user journeys', 'Dynamic visual transitions', 'Pixel-art visual storytelling', 'Responsive interface', 'Arabic and English language support'],
    ...recordings('beyond-stories'),
  },
  {
    id: 'pixi-world', name: 'Pixi World', title: 'Pixi World – Interactive Educational Web Experience',
    category: 'Collaborative Educational Web Development', group: 'featured', experience: 'gdg', website: 'https://pixiworld.gdguj.org/?v=2',
    description: 'An interactive educational website developed as part of a Google Developer Groups on Campus – University of Jeddah community initiative. It introduces middle school students to software engineering through storytelling, playful interactions, and hands-on activities.',
    contribution: ['Designed and developed the requirements and character emotions experience.', 'Created interactive educational experiences using creative development and user-centered design.'],
    ...recordings('pixi-world'),
  },
  {
    id: 'gdg-games', name: 'GDG Games Platform', title: 'GDG Games Platform',
    category: 'Collaborative Community Project', group: 'other', experience: 'gdg', status: 'Live Demo Currently Unavailable',
    description: 'A collaborative interactive gaming web platform that I contributed to as part of Google Developer Groups on Campus – University of Jeddah.',
  },
];
export const personalDesigns: string[] = [];
