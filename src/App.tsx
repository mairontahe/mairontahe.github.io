import { useCallback, useEffect, useState } from 'react';
import { Backdrop } from './components/backdrop/Backdrop';
import { CubeGuide } from './components/cube/CubeGuide';
import { EntryGate } from './components/gate/EntryGate';
import { hasEntered, rememberEntered, sessionStore } from './components/gate/gateMemory';
import { SectionNav } from './components/nav/SectionNav';
import { About } from './sections/about/About';
import { Certificates } from './sections/certificates/Certificates';
import { Contact } from './sections/contact/Contact';
import { Experience } from './sections/experience/Experience';
import { Footer } from './sections/footer/Footer';
import { Hero } from './sections/hero/Hero';
import { Stats } from './sections/stats/Stats';

export default function App() {
  const [entered, setEntered] = useState(() => hasEntered(sessionStore()));

  useEffect(() => {
    document.documentElement.dataset.gate = entered ? 'closed' : 'open';
  }, [entered]);

  const enter = useCallback(() => {
    rememberEntered(sessionStore());
    setEntered(true);
  }, []);

  return (
    <>
      {entered ? null : <EntryGate onEnter={enter} />}
      <Backdrop />
      <div inert={!entered}>
        <a className="skip-link" href="#about">
          Skip to content
        </a>
        <SectionNav />
        <CubeGuide />
        <main>
          <Hero ready={entered} />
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
