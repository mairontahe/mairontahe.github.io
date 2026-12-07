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
  return (
    <>
      <Backdrop />
      <a className="skip-link" href="#about">
        Skip to content
      </a>
      <SectionNav />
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
    </>
  );
}
