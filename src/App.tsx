import { Layout } from './components/layout/Layout'
import { Hero } from './components/sections/Hero'
import { Marquee } from './components/sections/Marquee'
import { Services } from './components/sections/Services'
import { About } from './components/sections/About'
import { Appointment } from './components/sections/Appointment'
import { Why } from './components/sections/Why'
import { Visit } from './components/sections/Visit'
import { FinalCta } from './components/sections/FinalCta'

export default function App() {
  return (
    <Layout>
      <Hero />
      <Marquee />
      <Services />
      <About />
      <Appointment />
      <Why />
      <Visit />
      <FinalCta />
    </Layout>
  )
}
