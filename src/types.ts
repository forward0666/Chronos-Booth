export type Era = {
  id: string;
  name: string;
  description: string;
  backgroundUrl: string;
  prompt: string;
  color: string;
};

export const ERAS: Era[] = [
  {
    id: 'ancient-egypt',
    name: 'Ancient Egypt',
    description: 'The era of Pharaohs and Pyramids.',
    backgroundUrl: 'https://picsum.photos/seed/egypt-pyramids/1200/800',
    prompt: 'Imagine this person as a high-ranking official or royalty in Ancient Egypt. Describe their linen garments, gold jewelry, and role in the court of the Nile.',
    color: '#EAB308' // Yellow-500
  },
  {
    id: 'medieval',
    name: 'Medieval Europe',
    description: 'Knights, castles, and chivalry.',
    backgroundUrl: 'https://picsum.photos/seed/medieval-castle/1200/800',
    prompt: 'Imagine this person as a knight or a noble in a Medieval European court. Describe their armor or velvet robes, their coat of arms, and their legendary deeds.',
    color: '#EF4444' // Red-500
  },
  {
    id: 'renaissance',
    name: 'Renaissance',
    description: 'The rebirth of art and science.',
    backgroundUrl: 'https://picsum.photos/seed/renaissance-art/1200/800',
    prompt: 'Imagine this person as a Renaissance polymath or a patron of the arts in Florence. Describe their elaborate silk attire and their contribution to the cultural awakening.',
    color: '#8B5CF6' // Violet-500
  },
  {
    id: 'victorian',
    name: 'Victorian Era',
    description: 'Industrial revolution and high society.',
    backgroundUrl: 'https://picsum.photos/seed/victorian-london/1200/800',
    prompt: 'Imagine this person as a Victorian explorer or a member of London high society. Describe their tailored suit or corset dress, and their latest invention or discovery.',
    color: '#10B981' // Emerald-500
  },
  {
    id: 'roaring-20s',
    name: 'Roaring 20s',
    description: 'Jazz, flappers, and art deco.',
    backgroundUrl: 'https://picsum.photos/seed/jazz-age/1200/800',
    prompt: 'Imagine this person as a jazz musician or a socialite in the 1920s. Describe their tuxedo or flapper dress, and the atmosphere of the speakeasy they frequent.',
    color: '#F97316' // Orange-500
  },
  {
    id: 'cyberpunk-future',
    name: 'Cyberpunk Future',
    description: 'Neon lights and high-tech.',
    backgroundUrl: 'https://picsum.photos/seed/cyberpunk-city/1200/800',
    prompt: 'Imagine this person as a tech-savvy rebel or a corporate elite in a neon-drenched future. Describe their cybernetic enhancements and their role in the digital underworld.',
    color: '#06B6D4' // Cyan-500
  }
];
