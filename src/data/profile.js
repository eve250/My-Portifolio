// ─────────────────────────────────────────────────────────────
//  EDIT YOUR PORTFOLIO CONTENT HERE
//  Everything on the site (sidebar, pages, cards) reads from
//  this file — change the values below and the site updates.
// ─────────────────────────────────────────────────────────────

export const profile = {
  name: 'Zziwa Eve Kobusingye',
  initials: 'ZE',
  roles: ['Full-Stack Developer', 'JavaScript & Django'],

  // Drop your photo at public/avatar.jpg and it appears
  // automatically. If the file is missing, your initials show.
  avatar: '/avatar.jpg',

  available: true, // shows the "Available for freelance hire" pill

  age: 22,
  city: 'Kampala',
  residence: 'Uganda',

  languages: [
    { name: 'Luganda', level: 100 },
    { name: 'English', level: 100 },
  ],

  skills: [
    { name: 'HTML', level: 95 },
    { name: 'CSS & Tailwind', level: 92 },
    { name: 'JavaScript', level: 88 },
    { name: 'React', level: 86 },
    { name: 'Django', level: 82 },
    { name: 'Database Management', level: 78 },
  ],

  tools: ['Tailwind CSS', 'Vite', 'Git & GitHub', 'Figma', 'PostgreSQL','Trello'],

  // Replace the '#' links and the email with your real ones.
  socials: [
    { name: 'GitHub', icon: 'github', url: '#' },
    { name: 'LinkedIn', icon: 'linkedin', url: '#' },
    { name: 'Twitter', icon: 'twitter', url: '#' },
    { name: 'Email', icon: 'mail', url: 'mailto:evezziwa@gmail.com' },
    { name: 'WhatsApp', icon: 'whatsapp', url: 'https://wa.me/256709600953' },
  ],

  cvUrl: '#', // link to your CV file (e.g. '/cv.pdf' — put it in public/)
  email: 'evezziwa@gmail.com',
  phone: '+256 783 508 962',
  whatsapp: '0709600953', // local or international format; the site converts it for wa.me links

  hero: {
    eyebrow: 'Portfolio 2026',
    phrases: ['web interfaces.', 'full-stack apps.', 'responsive designs.', 'clean databases.'],
  },

  // Where the "Give a Review" button sends clients.
  // Swap this for a Google Form link if you prefer.
  reviewUrl:
    'mailto:evezziwa@gmail.com?subject=Review%20for%20Zziwa%20Eve%20Kobusingye&body=Hi%20Eve%2C%20here%20is%20my%20review%3A%0A%0A',

  services: [
    {
      title: 'Full-Stack Development',
      icon: 'layers',
      color: '#DE6449',
      text: 'Complete web applications with React on the front end and Django on the back end.',
    },
    {
      title: 'Front-end Development',
      icon: 'code',
      color: '#7C3550',
      text: 'Fast, responsive and accessible interfaces built with HTML, CSS and Tailwind CSS.',
    },
    {
      title: 'Backend & APIs',
      icon: 'server',
      color: '#EE9663',
      text: 'REST APIs, authentication and business logic powered by Django and Python.',
    },
    {
      title: 'Database Management',
      icon: 'database',
      color: '#DE6449',
      text: 'Relational data modelling, queries and clean data structures that scale.',
    },
    {
      title: 'UI Implementation',
      icon: 'palette',
      color: '#7C3550',
      text: 'Turning designs into pixel-perfect layouts that work on every screen size.',
    },
    {
      title: 'Deployment & Maintenance',
      icon: 'globe',
      color: '#EE9663',
      text: 'Launching, monitoring and keeping your web project fast and up to date.',
    },
  ],

  // Fallback copy of the projects stored in the database.
  projects: [
    {
      title: 'Executive Intelligence Dashboard',
      category: 'Full-Stack Development',
      stack: 'React.Django',
      icon: 'code',
      from: '#DE6449',
      to: '#EE9663',
      description:
        'This is a system that integrates with other systems to provide aggregated data for the executives enabling them to make quick decisions and have access to information from different systems in one system',
      links: [{ label: 'EID', url: 'https://eid.greenhillacademy.ac.ug/' }],
    },
    {
      title: 'Authentication System',
      category: 'Backend',
      stack: 'React.Django',
      icon: 'code',
      from: '#DE6449',
      to: '#EE9663',
      description:
        'This is a system that enables users access different systems through one auth',
      links: [{ label: 'Auth System', url: 'https://auth.greenhillacademy.ac.ug' }],
    },
    {
      title: 'Inventory System',
      category: 'Full-Stack',
      stack: 'python-Django',
      icon: 'code',
      from: '#DE6449',
      to: '#EE9663',
      description: 'A system that nyondo hardware can use to manage their stock',
      links: [
        { label: 'Nyondo Inventory System', url: 'https://nyondo-system-4.onrender.com' },
      ],
    },
  ],

  // Sample history — replace with your real experience and education.
  experience: [
    {
      when: '2026 — Present',
      title: 'Freelance Full-Stack Developer',
      place: 'Remote',
      text: 'Designing and building web applications for clients with React, Django and Tailwind CSS.',
    },
    {
      when: '2026',
      title: 'Freelance Full-Stack Developer',
      place: 'GreenHill Academy, Uganda',
      text: 'Built an Executive Intelligence Dashboard that intergrated with all systems in the academy.',
    },
    {
      when: '2026',
      title: 'Freelance Full-Stack Developer',
      place: ' School projects',
      text: 'Built a Store Management system  and a video hosting system ',
    },
  ],

  education: [
    {
      when: '2026 — Present',
      title: "Apprenticeship ",
      place: 'Refactory Academy',
      text: 'Studying software development, databases and computer science fundamentals.',
    },
    {
      when: '2026',
      title: 'Certificate in software Engineering ',
      place: 'Refactory Academy',
      text: 'Full-stack web development with HTML, CSS, Django, python.',
    },
    {
      when: '2026',
      title: 'Certificate in  DatabaseMangement',
      place: 'NextSolutech Academy',
      text: 'Databasemanagement with MySQL and PostgresSQL',
    },
    {
      when: '2022-2023',
      title: 'High School',
      place: 'Mengo Senior School',
      text: 'Completed secondary education.',
    },
  ],

  brands: ['React', 'Django', 'Tailwind', 'JavaScript', 'Python', 'PostgreSQL'],
};
