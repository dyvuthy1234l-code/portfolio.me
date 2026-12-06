import { TechLogo } from './BrandEmblems';

const MARQUEE_STACK = [
  'React.js',
  'Vue 3',
  'JavaScript',
  'HTML5',
  'CSS3',
  'Tailwind CSS',
  'Bootstrap 5',
  'Java',
  'Spring Boot',
  'PHP',
  'MySQL',
  'Lua',
  'Roblox Studio',
  'Node.js',
  'Git',
  'GitHub',
  'Postman',
  'Maven',
  'Visual Studio Code',
];

export default function TechMarquee() {
  const doubled = [...MARQUEE_STACK, ...MARQUEE_STACK];

  return (
    <div className="tech-marquee-band" aria-label="Core Technology Stack Logos">
      <div className="tech-marquee-track">
        {doubled.map((tech, index) => (
          <div key={`${tech}-${index}`} className="tech-marquee-chip">
            <TechLogo name={tech} size={18} />
            <span>{tech}</span>
          </div>
        ))}
      </div>
    </div>
  );
}
