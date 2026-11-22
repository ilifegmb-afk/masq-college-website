import { FiPlay } from 'react-icons/fi'
import { BlurFade, Section, TextReveal } from '@/components/ui'
import { featureIcons } from '@/lib'
import type { AboutContent } from '@/types/home'

export function AboutSection({ content }: { content: AboutContent }) {
  return (
    <Section id="about">
      <div className="grid items-center gap-12 lg:grid-cols-2">
        {/* overflow-clip, not overflow-hidden: hidden would make the frame a scroll container, and scroll-zoom
            would then follow the frame (which never scrolls) instead of the page. */}
        <BlurFade className="relative overflow-clip rounded-2xl">
          {/* The photo settles from a slight zoom as it scrolls into view (scroll-zoom in index.css). */}
          <img src={content.imageUrl} alt="" loading="lazy" className="aspect-4/3 w-full object-cover scroll-zoom" />
          <a
            href={content.videoUrl}
            target="_blank"
            rel="noopener noreferrer"
            aria-label="Play campus video"
            className="absolute left-1/2 top-1/2 isolate flex h-20 w-20 -translate-x-1/2 -translate-y-1/2 items-center justify-center rounded-full bg-white text-2xl text-primary shadow-xl transition-transform hover:scale-110"
          >
            {/* A soft ring that keeps spreading out from the button, inviting a click. */}
            <span aria-hidden className="absolute inset-0 -z-10 rounded-full bg-white motion-safe:animate-pulse-ring" />
            <FiPlay aria-hidden className="ml-1" />
          </a>
        </BlurFade>

        <div>
          <h2 className="text-3xl sm:text-4xl">
            <TextReveal text={content.title} />
          </h2>
          <BlurFade delay={0.15}>
            <p className="mt-5">{content.description}</p>
          </BlurFade>

          <ul className="mt-8 space-y-4">
            {content.features.map((feature, index) => {
              const Icon = featureIcons[feature.icon]
              return (
                <li key={feature.id}>
                  <BlurFade delay={0.2 + index * 0.08} className="flex items-center gap-4">
                    <span className="flex h-12 w-12 items-center justify-center rounded-xl bg-primary/10 text-xl text-primary">
                      <Icon aria-hidden />
                    </span>
                    <span className="font-semibold text-heading">{feature.label}</span>
                  </BlurFade>
                </li>
              )
            })}
          </ul>
        </div>
      </div>
    </Section>
  )
}
