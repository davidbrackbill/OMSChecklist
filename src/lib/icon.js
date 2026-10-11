export const SEMESTERS_VIEW = 'Semesters';

export const trackSlugs = {
  'Machine Learning': 'ml',
  'Computer Graphics': 'graphics',
  Robotics: 'robotics',
  'Computing Systems': 'systems',
  'Human Computer Interaction': 'hci',
  'Artificial Intelligence': 'ai',
  [SEMESTERS_VIEW]: 'semesters',
};

export const trackIcons = {
  'Machine Learning': '/ml.webp',
  'Computer Graphics': '/graphics.webp',
  Robotics: '/robotics.webp',
  'Computing Systems': '/computing-systems.webp',
  'Human Computer Interaction': '/hci.webp',
  'Artificial Intelligence': '/artificial-intelligence.webp',
  [SEMESTERS_VIEW]: '/calendar.svg',
};

const MASK_ICON_EXTENSION = '.svg';

export const isMaskIcon = (source) => source.endsWith(MASK_ICON_EXTENSION);
