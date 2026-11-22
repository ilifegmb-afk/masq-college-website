import { CategoryCard } from '@/components/cards'
import { BlurFade, Section } from '@/components/ui'
import type { Category } from '@/types/home'

export function CategoriesSection({ categories }: { categories: Category[] }) {
  return (
    <Section>
      <ul className="grid grid-cols-2 gap-6 sm:grid-cols-3 lg:grid-cols-6">
        {categories.map((category, index) => (
          <li key={category.id}>
            <BlurFade delay={index * 0.06} className="h-full">
              <CategoryCard category={category} />
            </BlurFade>
          </li>
        ))}
      </ul>
    </Section>
  )
}
