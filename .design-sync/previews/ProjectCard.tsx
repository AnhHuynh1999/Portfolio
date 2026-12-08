import { ProjectCard, PROJECTS } from 'bao-anh-it'

const bySlug = (slug: string) => PROJECTS.find((p) => p.slug === slug)!

// ProjectCard renders its own Bootstrap column (col-12 col-md-6 col-lg-4): always place it in a `row`.
export const FeaturedGrid = () => (
  <div className='container py-3'>
    <div className='row'>
      {['xcel-edtech', 'chia-tien'].map((slug) => (
        <ProjectCard key={slug} {...bySlug(slug)} currentLanguage='vi' />
      ))}
    </div>
  </div>
)

// On the projects page tags become filter buttons; the active one is highlighted.
export const TagFilter = () => (
  <div className='container py-3'>
    <div className='row'>
      {['binh-chon', 'link-gon'].map((slug) => (
        <ProjectCard
          key={slug}
          {...bySlug(slug)}
          currentLanguage='vi'
          activeTag='TypeScript'
          onTagClick={() => {}}
          titleAs='h2'
        />
      ))}
    </div>
  </div>
)
