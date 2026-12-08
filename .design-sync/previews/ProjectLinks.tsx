import { ProjectLinks, PROJECTS } from 'bao-anh-it'

const bySlug = (slug: string) => PROJECTS.find((p) => p.slug === slug)!

// Shows only the links a project really has: live demo, source code, or a "private source" label.
export const DemoAndCode = () => (
  <div className='project-actions' style={{ maxWidth: 320 }}>
    <ProjectLinks project={bySlug('chia-tien')} />
  </div>
)

export const DemoOnly = () => (
  <div className='project-actions' style={{ maxWidth: 320 }}>
    <ProjectLinks project={bySlug('xcel-edtech')} />
  </div>
)

export const CodeOnly = () => (
  <div className='project-actions' style={{ maxWidth: 320 }}>
    <ProjectLinks project={bySlug('sso-jwt-demo')} />
  </div>
)

export const PrivateSource = () => (
  <div className='project-actions' style={{ maxWidth: 320 }}>
    <ProjectLinks project={{ ...bySlug('enterprise-cloud-hub'), privateSource: true }} />
  </div>
)
