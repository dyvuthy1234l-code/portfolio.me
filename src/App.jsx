import { useCallback, useEffect, useRef, useState } from 'react';
import About from './components/About';
import AuraOverdriveEngine from './components/AuraOverdriveEngine';
import CommandPalette from './components/CommandPalette';
import Contact from './components/Contact';
import CvModal from './components/CvModal';
import Experience from './components/Experience';
import Footer from './components/Footer';
import Hero from './components/Hero';
import Navbar from './components/Navbar';
import OrbitalMotionDirector from './components/OrbitalMotionDirector';
import Preloader from './components/Preloader';
import ProjectModal from './components/ProjectModal';
import Projects from './components/Projects';
import QuantumChipOverdriveCanvas from './components/QuantumChipOverdriveCanvas';
import Skills from './components/Skills';
import TechMarquee from './components/TechMarquee';
import ThreeSceneCanvas from './components/ThreeSceneCanvas';
import WebGL3DHud from './components/WebGL3DHud';
import { navLinks, projects } from './data/portfolioData';
import { useActiveSection } from './hooks/useActiveSection';

const SECTION_IDS = navLinks.map((item) => item.id);
const PLANET_SEQUENCE = ['earth', 'mars', 'saturn', 'jupiter', 'neptune'];

export default function App() {
  const [lang, setLang] = useState('en');
  const [shapeMode, setShapeMode] = useState('earth');
  const [auraMaxEnabled, setAuraMaxEnabled] = useState(false);
  const [selectedProject, setSelectedProject] = useState(null);
  const [cvModalOpen, setCvModalOpen] = useState(false);
  const [commandOpen, setCommandOpen] = useState(false);
  const laserBarRef = useRef(null);

  const anyModalOpen = Boolean(selectedProject || cvModalOpen || commandOpen);
  const activeSection = useActiveSection(SECTION_IDS);

  const handleOpenCv = useCallback(() => setCvModalOpen(true), []);
  const handleCloseCv = useCallback(() => setCvModalOpen(false), []);
  const handleOpenCommand = useCallback(() => setCommandOpen(true), []);
  const handleCloseCommand = useCallback(() => setCommandOpen(false), []);
  const handleSelectProject = useCallback((project) => setSelectedProject(project), []);
  const handleCloseProject = useCallback(() => setSelectedProject(null), []);
  const handleToggleAuraMax = useCallback(() => setAuraMaxEnabled((prev) => !prev), []);

  // Sync God-Tier Aura Overdrive CSS class on root document
  useEffect(() => {
    document.documentElement.classList.toggle('aura-max-active', auraMaxEnabled);
    return () => {
      document.documentElement.classList.remove('aura-max-active');
    };
  }, [auraMaxEnabled]);

  const handleCycleShape = useCallback(() => {
    window.dispatchEvent(new CustomEvent('solar3d:warp'));
    setShapeMode((prev) => {
      const idx = PLANET_SEQUENCE.indexOf(prev);
      return PLANET_SEQUENCE[(idx + 1) % PLANET_SEQUENCE.length];
    });
  }, []);

  // 60fps Top Scroll Progress Laser Beam (rAF-coalesced, cached scroll height, zero re-renders)
  useEffect(() => {
    let maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
    let rafId = 0;

    const paintLaser = () => {
      rafId = 0;
      if (!laserBarRef.current) return;
      const pct = Math.min(1, Math.max(0, window.scrollY / maxScroll));
      laserBarRef.current.style.transform = `scaleX(${pct.toFixed(4)})`;
    };

    const scheduleLaser = () => {
      if (!rafId) rafId = window.requestAnimationFrame(paintLaser);
    };

    const handleResize = () => {
      maxScroll = Math.max(1, document.documentElement.scrollHeight - window.innerHeight);
      scheduleLaser();
    };

    paintLaser();
    window.addEventListener('scroll', scheduleLaser, { passive: true });
    window.addEventListener('resize', handleResize, { passive: true });
    return () => {
      if (rafId) window.cancelAnimationFrame(rafId);
      window.removeEventListener('scroll', scheduleLaser);
      window.removeEventListener('resize', handleResize);
    };
  }, []);

  // Native compositor thread scrolling (zero JS wheel hijacking = zero scroll freeze!)

  // Global Ctrl+K / Cmd+K Command Palette shortcut
  useEffect(() => {
    const onKeyDown = (event) => {
      if ((event.ctrlKey || event.metaKey) && event.key.toLowerCase() === 'k') {
        event.preventDefault();
        setCommandOpen((prev) => !prev);
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, []);

  return (
    <>
      <a href="#main-content" className="skip-link">
        Skip to main content
      </a>

      <div ref={laserBarRef} className="scroll-progress-laser" aria-hidden="true" />
      <OrbitalMotionDirector enabled />

      {/* GPU-accelerated Three.js 3D Solar System WebGL Scene */}
      <ThreeSceneCanvas shapeMode={shapeMode} paused={anyModalOpen} />
      <AuraOverdriveEngine enabled={auraMaxEnabled} paused={anyModalOpen} />
      <QuantumChipOverdriveCanvas paused={anyModalOpen} lang={lang} />
      <div className="ambient-tech-grid" aria-hidden="true" />

      <Preloader />

      <Navbar
        activeSection={activeSection}
        lang={lang}
        onToggleLang={setLang}
        onOpenCommand={handleOpenCommand}
      />

      <main id="main-content" className="app-main">
        <Hero
          lang={lang}
          onOpenCv={handleOpenCv}
          shapeMode={shapeMode}
          onCycleShape={handleCycleShape}
          cinemaMotionEnabled
        />

        <TechMarquee />

        <About lang={lang} cinemaMotionEnabled />

        <Skills lang={lang} cinemaMotionEnabled />

        <Projects
          lang={lang}
          cinemaMotionEnabled
          isModalOpen={Boolean(selectedProject)}
          onSelectProject={handleSelectProject}
        />

        <Experience
          lang={lang}
          cinemaMotionEnabled
          onOpenCv={handleOpenCv}
        />

        <Contact lang={lang} />
      </main>

      <Footer
        lang={lang}
        onOpenCommand={handleOpenCommand}
      />

      <WebGL3DHud
        shapeMode={shapeMode}
        onCycleShape={handleCycleShape}
        auraMaxEnabled={auraMaxEnabled}
        onToggleAuraMax={handleToggleAuraMax}
      />

      <CommandPalette
        isOpen={commandOpen}
        onClose={handleCloseCommand}
        onSelectProject={handleSelectProject}
        onOpenCv={handleOpenCv}
        onCycleShape={handleCycleShape}
      />

      <ProjectModal
        project={selectedProject}
        projects={projects}
        onSelectProject={handleSelectProject}
        onClose={handleCloseProject}
      />

      <CvModal
        isOpen={cvModalOpen}
        onClose={handleCloseCv}
      />
    </>
  );
}
