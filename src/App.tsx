import { useState } from 'react';
import { Backdrop } from './components/backdrop/Backdrop';
import { CubeGuide } from './components/cube/CubeGuide';
import { SectionNav } from './components/nav/SectionNav';
import { About } from './sections/about/About';
import { Certificates } from './sections/certificates/Certificates';
import { Contact } from './sections/contact/Contact';
import { Experience } from './sections/experience/Experience';
import { Footer } from './sections/footer/Footer';
import { Hero } from './sections/hero/Hero';
import { Stats } from './sections/stats/Stats';

export default function App() {
  // The phone menu covers the page, so nothing behind it can be focused or read meanwhile.
  const [menuOpen, setMenuOpen] = useState(false);
  return (
    <>
      <Backdrop />
      <a className="skip-link" href="#about" inert={menuOpen}>
        Skip to content
      </a>
      <SectionNav menuOpen={menuOpen} onMenuChange={setMenuOpen} />
      <div inert={menuOpen}>
        <CubeGuide />
        <main>
          <Hero />
          <About />
          <Stats />
          <Experience />
          <Certificates />
          <Contact />
        </main>
        <Footer />
      </div>
    </>
  );
}
