import {
  SiApachemaven,
  SiBootstrap,
  SiCss,
  SiGit,
  SiGithub,
  SiHtml5,
  SiJavascript,
  SiLua,
  SiMysql,
  SiNodedotjs,
  SiPhp,
  SiPostman,
  SiReact,
  SiRoblox,
  SiRobloxstudio,
  SiSpringboot,
  SiTailwindcss,
  SiVuedotjs,
} from 'react-icons/si';
import { FaCode, FaDatabase, FaGamepad, FaJava, FaLaptopCode } from 'react-icons/fa';
import { VscVscode } from 'react-icons/vsc';
import { FiCpu, FiGlobe, FiHardDrive, FiLayers, FiUsers } from 'react-icons/fi';

const TECH_REGISTRY = {
  'react.js': { Icon: SiReact, color: '#61DAFB', bg: 'rgba(97, 218, 251, 0.14)' },
  react: { Icon: SiReact, color: '#61DAFB', bg: 'rgba(97, 218, 251, 0.14)' },
  'vue 3': { Icon: SiVuedotjs, color: '#42B883', bg: 'rgba(66, 184, 131, 0.15)' },
  'vue.js': { Icon: SiVuedotjs, color: '#42B883', bg: 'rgba(66, 184, 131, 0.15)' },
  vue: { Icon: SiVuedotjs, color: '#42B883', bg: 'rgba(66, 184, 131, 0.15)' },
  javascript: { Icon: SiJavascript, color: '#F7DF1E', bg: 'rgba(247, 223, 30, 0.14)' },
  js: { Icon: SiJavascript, color: '#F7DF1E', bg: 'rgba(247, 223, 30, 0.14)' },
  html5: { Icon: SiHtml5, color: '#E34F26', bg: 'rgba(227, 79, 38, 0.15)' },
  html: { Icon: SiHtml5, color: '#E34F26', bg: 'rgba(227, 79, 38, 0.15)' },
  'html5 & css3': { Icon: SiHtml5, color: '#E34F26', bg: 'rgba(227, 79, 38, 0.15)' },
  'html-css': { Icon: SiHtml5, color: '#E34F26', bg: 'rgba(227, 79, 38, 0.15)' },
  css3: { Icon: SiCss, color: '#38BDF8', bg: 'rgba(56, 189, 248, 0.15)' },
  css: { Icon: SiCss, color: '#38BDF8', bg: 'rgba(56, 189, 248, 0.15)' },
  'tailwind css': { Icon: SiTailwindcss, color: '#38BDF8', bg: 'rgba(56, 189, 248, 0.15)' },
  tailwind: { Icon: SiTailwindcss, color: '#38BDF8', bg: 'rgba(56, 189, 248, 0.15)' },
  'bootstrap 5': { Icon: SiBootstrap, color: '#A78BFA', bg: 'rgba(167, 139, 250, 0.16)' },
  bootstrap: { Icon: SiBootstrap, color: '#A78BFA', bg: 'rgba(167, 139, 250, 0.16)' },
  php: { Icon: SiPhp, color: '#8B93D8', bg: 'rgba(139, 147, 216, 0.16)' },
  java: { Icon: FaJava, color: '#F89820', bg: 'rgba(248, 152, 32, 0.15)' },
  'java & swing': { Icon: FaJava, color: '#F89820', bg: 'rgba(248, 152, 32, 0.15)' },
  'java swing': { Icon: FaJava, color: '#F89820', bg: 'rgba(248, 152, 32, 0.15)' },
  jdbc: { Icon: FaDatabase, color: '#60A5FA', bg: 'rgba(96, 165, 250, 0.15)' },
  'spring boot': { Icon: SiSpringboot, color: '#6DB33F', bg: 'rgba(109, 179, 63, 0.16)' },
  spring: { Icon: SiSpringboot, color: '#6DB33F', bg: 'rgba(109, 179, 63, 0.16)' },
  mysql: { Icon: SiMysql, color: '#38BDF8', bg: 'rgba(56, 189, 248, 0.15)' },
  lua: { Icon: SiLua, color: '#60A5FA', bg: 'rgba(96, 165, 250, 0.16)' },
  'roblox studio': { Icon: SiRobloxstudio, color: '#38BDF8', bg: 'rgba(56, 189, 248, 0.15)' },
  'roblox studio & lua': { Icon: SiRobloxstudio, color: '#38BDF8', bg: 'rgba(56, 189, 248, 0.15)' },
  roblox: { Icon: SiRoblox, color: '#E2E8F0', bg: 'rgba(226, 232, 240, 0.12)' },
  '3d game development': { Icon: FaGamepad, color: '#38BDF8', bg: 'rgba(56, 189, 248, 0.15)' },
  'game development': { Icon: FaGamepad, color: '#38BDF8', bg: 'rgba(56, 189, 248, 0.15)' },
  'visual studio code': { Icon: VscVscode, color: '#38BDF8', bg: 'rgba(56, 189, 248, 0.15)' },
  git: { Icon: SiGit, color: '#F05032', bg: 'rgba(240, 80, 50, 0.15)' },
  'git & github': { Icon: SiGit, color: '#F05032', bg: 'rgba(240, 80, 50, 0.15)' },
  github: { Icon: SiGithub, color: '#F8FAFC', bg: 'rgba(248, 250, 252, 0.12)' },
  postman: { Icon: SiPostman, color: '#FF6C37', bg: 'rgba(255, 108, 55, 0.15)' },
  maven: { Icon: SiApachemaven, color: '#F43F5E', bg: 'rgba(244, 63, 94, 0.15)' },
  'node.js': { Icon: SiNodedotjs, color: '#4ADE80', bg: 'rgba(74, 222, 128, 0.15)' },
  'movie api': { Icon: FiGlobe, color: '#38BDF8', bg: 'rgba(56, 189, 248, 0.15)' },
  localstorage: { Icon: FiHardDrive, color: '#60A5FA', bg: 'rgba(96, 165, 250, 0.15)' },
  'responsive web design': { Icon: FaLaptopCode, color: '#38BDF8', bg: 'rgba(56, 189, 248, 0.15)' },
  'api integration': { Icon: FiGlobe, color: '#60A5FA', bg: 'rgba(96, 165, 250, 0.15)' },
  'database management': { Icon: FaDatabase, color: '#38BDF8', bg: 'rgba(56, 189, 248, 0.15)' },
  'problem solving': { Icon: FiCpu, color: '#A78BFA', bg: 'rgba(167, 139, 250, 0.15)' },
  'team collaboration': { Icon: FiUsers, color: '#4ADE80', bg: 'rgba(74, 222, 128, 0.15)' },
};

function getTechMeta(name) {
  const key = String(name || '').trim().toLowerCase();
  return (
    TECH_REGISTRY[key] || {
      Icon: FaCode,
      color: '#60A5FA',
      bg: 'rgba(59, 130, 246, 0.14)',
    }
  );
}

export function TechLogo({ name, size = 16, framed = false }) {
  const { Icon, color, bg } = getTechMeta(name);
  if (framed) {
    return (
      <span
        className="tech-logo-well"
        style={{
          '--brand-color': color,
          '--brand-bg': bg,
        }}
        aria-hidden="true"
      >
        <Icon size={size} style={{ color }} />
      </span>
    );
  }
  return <Icon size={size} style={{ color, flexShrink: 0 }} aria-hidden="true" />;
}

/* Personal Futuristic Geometric DV Monogram Crest */
export function VuthyLogoMark({ size = 28 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 40 40"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="brand-emblem-svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="dvHexGrad" x1="4" y1="4" x2="36" y2="36" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="55%" stopColor="#3B82F6" />
          <stop offset="100%" stopColor="#6366F1" />
        </linearGradient>
      </defs>
      <path
        d="M20 2.5L35 11.2V28.8L20 37.5L5 28.8V11.2L20 2.5Z"
        fill="rgba(15, 23, 42, 0.85)"
        stroke="url(#dvHexGrad)"
        strokeWidth="2"
      />
      <path
        d="M12.5 13.5L20 27.5L27.5 13.5"
        stroke="#F8FAFC"
        strokeWidth="2.8"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <circle cx="20" cy="12" r="2.2" fill="#38BDF8" />
    </svg>
  );
}

/* Information Technology & Computer Science Major Tech Crest Emblem */
export function ItMajorLogo({ size = 44 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 56 56"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="brand-emblem-svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="itMajorGrad" x1="6" y1="6" x2="50" y2="50" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#38BDF8" />
          <stop offset="50%" stopColor="#3B82F6" />
          <stop offset="100%" stopColor="#818CF8" />
        </linearGradient>
      </defs>
      <rect
        x="4"
        y="4"
        width="48"
        height="48"
        rx="14"
        fill="rgba(14, 24, 48, 0.9)"
        stroke="url(#itMajorGrad)"
        strokeWidth="1.8"
      />
      {/* Microchip circuit pins */}
      <path
        d="M20 9V14M28 9V14M36 9V14M20 42V47M28 42V47M36 42V47M9 20H14M9 28H14M9 36H14M42 20H47M42 28H47M42 36H47"
        stroke="#38BDF8"
        strokeWidth="1.8"
        strokeLinecap="round"
        opacity="0.85"
      />
      {/* Core silicon die */}
      <rect
        x="15"
        y="15"
        width="26"
        height="26"
        rx="6"
        fill="rgba(59, 130, 246, 0.16)"
        stroke="#60A5FA"
        strokeWidth="1.5"
      />
      {/* Crisp IT Monogram */}
      <path
        d="M21.5 22.5V33.5M26.5 22.5H35.5M31 22.5V33.5"
        stroke="#F8FAFC"
        strokeWidth="2.6"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

/* Royal University of Phnom Penh (RUPP) Academic Shield Crest */
export function RuppCrestLogo({ size = 50 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 60 60"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="brand-emblem-svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="ruppShieldGrad" x1="8" y1="6" x2="52" y2="54" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#FBBF24" />
          <stop offset="50%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#3B82F6" />
        </linearGradient>
      </defs>
      <path
        d="M30 5L51 13V28.5C51 41.2 42 50.6 30 55C18 50.6 9 41.2 9 28.5V13L30 5Z"
        fill="rgba(10, 18, 38, 0.92)"
        stroke="url(#ruppShieldGrad)"
        strokeWidth="2"
      />
      <path
        d="M30 11L45 16.8V28C45 37.4 38.6 44.4 30 48C21.4 44.4 15 37.4 15 28V16.8L30 11Z"
        fill="rgba(59, 130, 246, 0.12)"
        stroke="rgba(148, 163, 184, 0.28)"
        strokeWidth="1"
      />
      {/* Open Book & Star Symbol */}
      <path
        d="M20.5 34.5C23.5 32.8 27 32.8 30 34.8C33 32.8 36.5 32.8 39.5 34.5V24.5C36.5 22.8 33 22.8 30 24.8C27 22.8 23.5 22.8 20.5 24.5V34.5Z"
        stroke="#E0F2FE"
        strokeWidth="1.8"
        strokeLinejoin="round"
      />
      <path d="M30 24.8V34.8" stroke="#38BDF8" strokeWidth="1.6" />
      <circle cx="30" cy="18.5" r="2.2" fill="#FBBF24" />
    </svg>
  );
}

/* ETEC Center Engineering Emblem */
export function EtecEmblemLogo({ size = 48 }) {
  return (
    <svg
      width={size}
      height={size}
      viewBox="0 0 56 56"
      fill="none"
      xmlns="http://www.w3.org/2000/svg"
      className="brand-emblem-svg"
      aria-hidden="true"
    >
      <defs>
        <linearGradient id="etecGrad" x1="6" y1="6" x2="50" y2="50" gradientUnits="userSpaceOnUse">
          <stop offset="0%" stopColor="#34D399" />
          <stop offset="50%" stopColor="#38BDF8" />
          <stop offset="100%" stopColor="#3B82F6" />
        </linearGradient>
      </defs>
      <rect
        x="4"
        y="4"
        width="48"
        height="48"
        rx="14"
        fill="rgba(9, 18, 36, 0.92)"
        stroke="url(#etecGrad)"
        strokeWidth="1.9"
      />
      <path
        d="M17 21L11.5 28L17 35M39 21L44.5 28L39 35"
        stroke="#38BDF8"
        strokeWidth="2.3"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
      <path
        d="M31.5 18.5L24.5 37.5"
        stroke="#34D399"
        strokeWidth="2.4"
        strokeLinecap="round"
      />
    </svg>
  );
}

/* Domain Category Emblem Icon */
export function DomainBadgeIcon({ category, size = 14 }) {
  const map = {
    Frontend: FiLayers,
    'Full-Stack': FaLaptopCode,
    Desktop: FaJava,
    'Game Dev': FaGamepad,
  };
  const Icon = map[category] || FaCode;
  return <Icon size={size} aria-hidden="true" />;
}
